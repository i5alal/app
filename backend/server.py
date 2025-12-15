from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class PromptRequest(BaseModel):
    user_input: str

class PromptResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    prompt: str

class ImageRequest(BaseModel):
    prompt: str

class ImageResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    image_url: str

class GenerationCreate(BaseModel):
    user_input: str
    prompt: str
    image_url: str

class Generation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_input: str
    prompt: str
    image_url: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GenerationListResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    generations: List[Generation]

# Initialize LLM Chat for prompt generation
api_key = os.environ.get('EMERGENT_LLM_KEY')

@api_router.post("/generate-prompt", response_model=PromptResponse)
async def generate_prompt(request: PromptRequest):
    """Generate professional prompt from user input"""
    try:
        chat = LlmChat(
            api_key=api_key,
            session_id=f"prompt-gen-{uuid.uuid4()}",
            system_message="أنت خبير في كتابة البرومبتات (Prompts) لتوليد الصور بالذكاء الاصطناعي. مهمتك هي تحويل الأوصاف البسيطة إلى برومبتات احترافية ومفصلة باللغة الإنجليزية تساعد على توليد صور عالية الجودة. اجعل البرومبت غنياً بالتفاصيل البصرية، الإضاءة، الألوان، والأسلوب الفني."
        ).with_model("openai", "gpt-5.1")
        
        user_message = UserMessage(
            text=f"حول هذا الوصف إلى برومبت احترافي باللغة الإنجليزية لتوليد صورة بالذكاء الاصطناعي:\n\n{request.user_input}\n\nاكتب فقط البرومبت بدون أي شرح إضافي."
        )
        
        response = await chat.send_message(user_message)
        
        return PromptResponse(prompt=response)
    except Exception as e:
        logging.error(f"Error generating prompt: {str(e)}")
        raise HTTPException(status_code=500, detail=f"فشل في توليد البرومبت: {str(e)}")

@api_router.post("/generate-image", response_model=ImageResponse)
async def generate_image(request: ImageRequest):
    """Generate image from prompt using OpenAI DALL-E"""
    try:
        async with httpx.AsyncClient(timeout=120.0) as http_client:
            response = await http_client.post(
                "https://api.openai.com/v1/images/generations",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-image-1",
                    "prompt": request.prompt,
                    "n": 1,
                    "size": "1024x1024",
                    "quality": "standard"
                }
            )
            
            if response.status_code != 200:
                error_detail = response.json() if response.text else {}
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"فشل في توليد الصورة: {error_detail}"
                )
            
            result = response.json()
            image_url = result["data"][0]["url"]
            
            return ImageResponse(image_url=image_url)
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="انتهت مهلة توليد الصورة")
    except Exception as e:
        logging.error(f"Error generating image: {str(e)}")
        raise HTTPException(status_code=500, detail=f"فشل في توليد الصورة: {str(e)}")

@api_router.post("/generations", response_model=Generation)
async def save_generation(generation: GenerationCreate):
    """Save a generation to database"""
    try:
        gen_obj = Generation(**generation.model_dump())
        doc = gen_obj.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        
        await db.generations.insert_one(doc)
        return gen_obj
    except Exception as e:
        logging.error(f"Error saving generation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"فشل في حفظ العملية: {str(e)}")

@api_router.get("/generations", response_model=GenerationListResponse)
async def get_generations():
    """Get all generations from database"""
    try:
        generations = await db.generations.find({}, {"_id": 0}).sort("timestamp", -1).to_list(100)
        
        for gen in generations:
            if isinstance(gen['timestamp'], str):
                gen['timestamp'] = datetime.fromisoformat(gen['timestamp'])
        
        return GenerationListResponse(generations=generations)
    except Exception as e:
        logging.error(f"Error fetching generations: {str(e)}")
        raise HTTPException(status_code=500, detail=f"فشل في جلب العمليات: {str(e)}")

@api_router.get("/generations/{generation_id}", response_model=Generation)
async def get_generation(generation_id: str):
    """Get a specific generation by ID"""
    try:
        generation = await db.generations.find_one({"id": generation_id}, {"_id": 0})
        
        if not generation:
            raise HTTPException(status_code=404, detail="العملية غير موجودة")
        
        if isinstance(generation['timestamp'], str):
            generation['timestamp'] = datetime.fromisoformat(generation['timestamp'])
        
        return Generation(**generation)
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching generation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"فشل في جلب العملية: {str(e)}")

@api_router.delete("/generations/{generation_id}")
async def delete_generation(generation_id: str):
    """Delete a generation"""
    try:
        result = await db.generations.delete_one({"id": generation_id})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="العملية غير موجودة")
        
        return {"message": "تم الحذف بنجاح"}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error deleting generation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"فشل في حذف العملية: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
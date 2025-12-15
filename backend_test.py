import requests
import sys
import json
from datetime import datetime
import time

class ArabicTextToImageAPITester:
    def __init__(self, base_url="https://prompt-genius-160.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_base = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.generated_id = None

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASSED" if success else "❌ FAILED"
        print(f"{status} - {name}")
        if details:
            print(f"   Details: {details}")

    def test_generate_prompt(self):
        """Test Arabic text to English prompt generation"""
        print(f"\n🔍 Testing Prompt Generation...")
        
        try:
            response = requests.post(
                f"{self.api_base}/generate-prompt",
                json={"user_input": "منظر طبيعي جميل لغروب الشمس فوق الجبال"},
                headers={'Content-Type': 'application/json'},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if 'prompt' in data and data['prompt']:
                    self.log_test("Generate Prompt API", True, f"Generated prompt: {data['prompt'][:50]}...")
                    return data['prompt']
                else:
                    self.log_test("Generate Prompt API", False, "No prompt in response")
                    return None
            else:
                self.log_test("Generate Prompt API", False, f"Status: {response.status_code}, Response: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("Generate Prompt API", False, f"Exception: {str(e)}")
            return None

    def test_generate_image(self, prompt):
        """Test image generation from prompt"""
        print(f"\n🔍 Testing Image Generation...")
        
        if not prompt:
            self.log_test("Generate Image API", False, "No prompt provided")
            return None
            
        try:
            # Image generation can take time, so increase timeout
            response = requests.post(
                f"{self.api_base}/generate-image",
                json={"prompt": prompt},
                headers={'Content-Type': 'application/json'},
                timeout=120
            )
            
            if response.status_code == 200:
                data = response.json()
                if 'image_url' in data and data['image_url']:
                    self.log_test("Generate Image API", True, f"Generated image URL: {data['image_url'][:50]}...")
                    return data['image_url']
                else:
                    self.log_test("Generate Image API", False, "No image_url in response")
                    return None
            else:
                self.log_test("Generate Image API", False, f"Status: {response.status_code}, Response: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("Generate Image API", False, f"Exception: {str(e)}")
            return None

    def test_save_generation(self, user_input, prompt, image_url):
        """Test saving generation to database"""
        print(f"\n🔍 Testing Save Generation...")
        
        if not all([user_input, prompt, image_url]):
            self.log_test("Save Generation API", False, "Missing required data")
            return None
            
        try:
            response = requests.post(
                f"{self.api_base}/generations",
                json={
                    "user_input": user_input,
                    "prompt": prompt,
                    "image_url": image_url
                },
                headers={'Content-Type': 'application/json'},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if 'id' in data:
                    self.generated_id = data['id']
                    self.log_test("Save Generation API", True, f"Saved with ID: {data['id']}")
                    return data['id']
                else:
                    self.log_test("Save Generation API", False, "No ID in response")
                    return None
            else:
                self.log_test("Save Generation API", False, f"Status: {response.status_code}, Response: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("Save Generation API", False, f"Exception: {str(e)}")
            return None

    def test_get_generations(self):
        """Test getting all generations"""
        print(f"\n🔍 Testing Get All Generations...")
        
        try:
            response = requests.get(
                f"{self.api_base}/generations",
                headers={'Content-Type': 'application/json'},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if 'generations' in data:
                    count = len(data['generations'])
                    self.log_test("Get All Generations API", True, f"Retrieved {count} generations")
                    return data['generations']
                else:
                    self.log_test("Get All Generations API", False, "No generations field in response")
                    return []
            else:
                self.log_test("Get All Generations API", False, f"Status: {response.status_code}, Response: {response.text}")
                return []
                
        except Exception as e:
            self.log_test("Get All Generations API", False, f"Exception: {str(e)}")
            return []

    def test_get_generation_by_id(self, generation_id):
        """Test getting specific generation by ID"""
        print(f"\n🔍 Testing Get Generation by ID...")
        
        if not generation_id:
            self.log_test("Get Generation by ID API", False, "No generation ID provided")
            return None
            
        try:
            response = requests.get(
                f"{self.api_base}/generations/{generation_id}",
                headers={'Content-Type': 'application/json'},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if 'id' in data and data['id'] == generation_id:
                    self.log_test("Get Generation by ID API", True, f"Retrieved generation: {generation_id}")
                    return data
                else:
                    self.log_test("Get Generation by ID API", False, "ID mismatch in response")
                    return None
            elif response.status_code == 404:
                self.log_test("Get Generation by ID API", False, "Generation not found (404)")
                return None
            else:
                self.log_test("Get Generation by ID API", False, f"Status: {response.status_code}, Response: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("Get Generation by ID API", False, f"Exception: {str(e)}")
            return None

    def test_delete_generation(self, generation_id):
        """Test deleting generation"""
        print(f"\n🔍 Testing Delete Generation...")
        
        if not generation_id:
            self.log_test("Delete Generation API", False, "No generation ID provided")
            return False
            
        try:
            response = requests.delete(
                f"{self.api_base}/generations/{generation_id}",
                headers={'Content-Type': 'application/json'},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if 'message' in data:
                    self.log_test("Delete Generation API", True, f"Deleted generation: {generation_id}")
                    return True
                else:
                    self.log_test("Delete Generation API", False, "No success message in response")
                    return False
            elif response.status_code == 404:
                self.log_test("Delete Generation API", False, "Generation not found (404)")
                return False
            else:
                self.log_test("Delete Generation API", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Delete Generation API", False, f"Exception: {str(e)}")
            return False

    def run_full_test_suite(self):
        """Run complete test suite"""
        print("🚀 Starting Arabic Text-to-Image API Test Suite")
        print(f"📍 Testing API at: {self.api_base}")
        print("=" * 60)
        
        # Test data
        test_user_input = "منظر طبيعي جميل لغروب الشمس فوق الجبال مع سماء ملونة"
        
        # Step 1: Generate prompt
        prompt = self.test_generate_prompt()
        
        # Step 2: Generate image (only if prompt generation succeeded)
        image_url = None
        if prompt:
            print("⏳ Image generation may take 30-60 seconds...")
            image_url = self.test_generate_image(prompt)
        
        # Step 3: Save generation (only if both previous steps succeeded)
        generation_id = None
        if prompt and image_url:
            generation_id = self.test_save_generation(test_user_input, prompt, image_url)
        
        # Step 4: Get all generations
        self.test_get_generations()
        
        # Step 5: Get specific generation (only if save succeeded)
        if generation_id:
            self.test_get_generation_by_id(generation_id)
        
        # Step 6: Delete generation (only if save succeeded)
        if generation_id:
            self.test_delete_generation(generation_id)
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        # Return results for further processing
        return {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "success_rate": (self.tests_passed/self.tests_run*100) if self.tests_run > 0 else 0,
            "test_results": self.test_results
        }

def main():
    """Main test execution"""
    tester = ArabicTextToImageAPITester()
    results = tester.run_full_test_suite()
    
    # Return appropriate exit code
    if results["success_rate"] >= 80:
        print("\n✅ Backend tests mostly successful!")
        return 0
    else:
        print("\n❌ Backend tests have significant failures!")
        return 1

if __name__ == "__main__":
    sys.exit(main())
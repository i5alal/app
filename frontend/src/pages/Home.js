import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Sparkles, Wand2, Image as ImageIcon, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Home() {
  const [userInput, setUserInput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleGeneratePrompt = async () => {
    if (!userInput.trim()) {
      toast.error('الرجاء إدخال وصف للصورة');
      return;
    }

    setIsGeneratingPrompt(true);
    try {
      const response = await axios.post(`${API}/generate-prompt`, {
        user_input: userInput
      });
      setPrompt(response.data.prompt);
      toast.success('تم توليد البرومبت بنجاح!');
    } catch (error) {
      console.error('Error generating prompt:', error);
      toast.error('فشل في توليد البرومبت');
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!prompt.trim()) {
      toast.error('الرجاء توليد البرومبت أولاً');
      return;
    }

    setIsGeneratingImage(true);
    setImageUrl('');
    try {
      const response = await axios.post(`${API}/generate-image`, {
        prompt: prompt
      });
      setImageUrl(response.data.image_url);
      toast.success('تم توليد الصورة بنجاح!');
    } catch (error) {
      console.error('Error generating image:', error);
      toast.error('فشل في توليد الصورة');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSave = async () => {
    if (!userInput || !prompt || !imageUrl) {
      toast.error('الرجاء إكمال جميع الخطوات قبل الحفظ');
      return;
    }

    setIsSaving(true);
    try {
      await axios.post(`${API}/generations`, {
        user_input: userInput,
        prompt: prompt,
        image_url: imageUrl
      });
      toast.success('تم حفظ العملية بنجاح!');
      
      // Reset form
      setTimeout(() => {
        setUserInput('');
        setPrompt('');
        setImageUrl('');
      }, 1000);
    } catch (error) {
      console.error('Error saving generation:', error);
      toast.error('فشل في حفظ العملية');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] py-8 px-4 md:px-12">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-12 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img 
            src="https://customer-assets.emergentagent.com/job_f37f7a54-f56e-42fd-b8bb-928bb0a9e0f5/artifacts/z7sbsytw_%D8%B4%D8%B9%D8%A7%D8%B1%20%D8%AB%D9%84%D8%A7%D8%AB%D9%8A%20%D8%A7%D9%84%D8%A3%D8%A8%D8%B9%D8%A7%D8%AF%20%D9%84.png" 
            alt="Logo" 
            className="h-12"
            data-testid="logo"
          />
        </div>
        <Link 
          to="/gallery" 
          className="flex items-center gap-2 text-amber-500 hover:text-amber-400 transition-colors font-bold"
          data-testid="gallery-link"
        >
          <span>المعرض</span>
          <ArrowLeft size={20} />
        </Link>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-16 animate-fade-in-up">
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight">
            حوّل أفكارك إلى <span className="bg-gradient-to-r from-amber-500 to-yellow-400 bg-clip-text text-transparent">صور فنية</span>
          </h1>
          <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            اكتب وصفاً بسيطاً، وسنحوله إلى برومبت احترافي ونولد لك صورة مذهلة بالذكاء الاصطناعي
          </p>
        </div>

        {/* Input Section */}
        <div className="glass-card rounded-3xl p-8 md:p-12 mb-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 flex items-center justify-center">
              <Sparkles className="text-black" size={20} />
            </div>
            <h2 className="text-2xl font-bold text-white">الخطوة الأولى: اكتب وصف الصورة</h2>
          </div>
          
          <textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="مثال: منظر طبيعي جميل لغروب الشمس فوق الجبال مع سماء ملونة..."
            className="w-full h-32 input-field resize-none text-lg mb-6"
            data-testid="user-input-textarea"
          />
          
          <button
            onClick={handleGeneratePrompt}
            disabled={isGeneratingPrompt || !userInput.trim()}
            className="btn-primary w-full md:w-auto flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="generate-prompt-button"
          >
            {isGeneratingPrompt ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>جاري التوليد...</span>
              </>
            ) : (
              <>
                <Wand2 size={20} />
                <span>توليد برومبت احترافي</span>
              </>
            )}
          </button>
        </div>

        {/* Prompt Display Section */}
        {prompt && (
          <div className="glass-card rounded-3xl p-8 md:p-12 mb-8 animate-fade-in-up">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 flex items-center justify-center">
                <Wand2 className="text-black" size={20} />
              </div>
              <h2 className="text-2xl font-bold text-white">الخطوة الثانية: البرومبت المولد</h2>
            </div>
            
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full h-32 input-field resize-none text-lg mb-6 font-english"
              dir="ltr"
              data-testid="generated-prompt-textarea"
            />
            
            <button
              onClick={handleGenerateImage}
              disabled={isGeneratingImage || !prompt.trim()}
              className="btn-primary w-full md:w-auto flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="generate-image-button"
            >
              {isGeneratingImage ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>جاري توليد الصورة...</span>
                </>
              ) : (
                <>
                  <ImageIcon size={20} />
                  <span>توليد الصورة</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Image Display Section */}
        {isGeneratingImage && (
          <div className="glass-card rounded-3xl p-12 flex flex-col items-center justify-center min-h-[400px] animate-fade-in-up">
            <div className="loading-spinner mb-6"></div>
            <p className="text-zinc-400 text-lg">جاري توليد الصورة، يرجى الانتظار...</p>
          </div>
        )}

        {imageUrl && !isGeneratingImage && (
          <div className="glass-card rounded-3xl p-8 md:p-12 animate-fade-in-up">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 flex items-center justify-center">
                <ImageIcon className="text-black" size={20} />
              </div>
              <h2 className="text-2xl font-bold text-white">الخطوة الثالثة: الصورة المولدة</h2>
            </div>
            
            <div className="mb-6 rounded-2xl overflow-hidden glow-gold">
              <img 
                src={imageUrl} 
                alt="Generated" 
                className="w-full h-auto"
                data-testid="generated-image"
              />
            </div>
            
            <div className="flex flex-col md:flex-row gap-4">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="btn-primary flex-1 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="save-button"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>جاري الحفظ...</span>
                  </>
                ) : (
                  <span>حفظ في المعرض</span>
                )}
              </button>
              
              <a
                href={imageUrl}
                download
                className="btn-primary flex-1 flex items-center justify-center gap-3 text-center"
                data-testid="download-button"
              >
                <span>تحميل الصورة</span>
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Home;
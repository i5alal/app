import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Download, Copy, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Details() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [generation, setGeneration] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchGeneration();
  }, [id]);

  const fetchGeneration = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API}/generations/${id}`);
      setGeneration(response.data);
    } catch (error) {
      console.error('Error fetching generation:', error);
      toast.error('فشل في جلب التفاصيل');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyPrompt = () => {
    if (generation?.prompt) {
      navigator.clipboard.writeText(generation.prompt);
      toast.success('تم نسخ البرومبت');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('هل أنت متأكد من حذف هذه الصورة؟')) {
      return;
    }

    try {
      await axios.delete(`${API}/generations/${id}`);
      toast.success('تم الحذف بنجاح');
      navigate('/gallery');
    } catch (error) {
      console.error('Error deleting generation:', error);
      toast.error('فشل في الحذف');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center">
          <Loader2 className="animate-spin text-amber-500 mb-4" size={48} />
          <p className="text-zinc-400 text-lg">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!generation) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="glass-card rounded-3xl p-12 text-center">
          <p className="text-zinc-400 text-xl mb-6">الصورة غير موجودة</p>
          <Link to="/gallery" className="btn-primary inline-block">
            العودة للمعرض
          </Link>
        </div>
      </div>
    );
  }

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
          <ArrowRight size={20} />
        </Link>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Section */}
          <div className="glass-card rounded-3xl p-8 animate-fade-in-up">
            <div className="rounded-2xl overflow-hidden glow-gold mb-6">
              <img 
                src={generation.image_url} 
                alt={generation.user_input}
                className="w-full h-auto"
                data-testid="detail-image"
              />
            </div>
            <div className="flex gap-4">
              <a
                href={generation.image_url}
                download
                className="btn-primary flex-1 flex items-center justify-center gap-3"
                data-testid="download-button"
              >
                <Download size={20} />
                <span>تحميل</span>
              </a>
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-500/10 border border-red-500/20 text-red-500 font-bold rounded-full px-8 py-3 hover:bg-red-500/20 transition-all duration-300 flex items-center justify-center gap-3"
                data-testid="delete-button"
              >
                <Trash2 size={20} />
                <span>حذف</span>
              </button>
            </div>
          </div>

          {/* Details Section */}
          <div className="space-y-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            {/* User Input */}
            <div className="glass-card rounded-3xl p-8">
              <h2 className="text-2xl font-bold text-white mb-4">الوصف الأصلي</h2>
              <p className="text-zinc-300 leading-relaxed" data-testid="user-input-text">{generation.user_input}</p>
            </div>

            {/* Generated Prompt */}
            <div className="glass-card rounded-3xl p-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">البرومبت المولد</h2>
                <button
                  onClick={handleCopyPrompt}
                  className="text-amber-500 hover:text-amber-400 transition-colors flex items-center gap-2"
                  data-testid="copy-prompt-button"
                >
                  <Copy size={20} />
                  <span className="text-sm font-bold">نسخ</span>
                </button>
              </div>
              <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800">
                <p className="text-zinc-300 leading-relaxed font-english" dir="ltr" data-testid="generated-prompt-text">
                  {generation.prompt}
                </p>
              </div>
            </div>

            {/* Timestamp */}
            <div className="glass-card rounded-3xl p-6">
              <p className="text-zinc-400 text-sm">
                تم التوليد في: {new Date(generation.timestamp).toLocaleString('ar-SA', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Details;
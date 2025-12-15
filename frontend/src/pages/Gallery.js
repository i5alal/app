import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Gallery() {
  const [generations, setGenerations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchGenerations();
  }, []);

  const fetchGenerations = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API}/generations`);
      setGenerations(response.data.generations);
    } catch (error) {
      console.error('Error fetching generations:', error);
      toast.error('فشل في جلب المعرض');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه الصورة؟')) {
      return;
    }

    try {
      await axios.delete(`${API}/generations/${id}`);
      setGenerations(generations.filter(gen => gen.id !== id));
      toast.success('تم الحذف بنجاح');
    } catch (error) {
      console.error('Error deleting generation:', error);
      toast.error('فشل في الحذف');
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
          to="/" 
          className="flex items-center gap-2 text-amber-500 hover:text-amber-400 transition-colors font-bold"
          data-testid="home-link"
        >
          <span>الرئيسية</span>
          <ArrowRight size={20} />
        </Link>
      </header>

      {/* Title */}
      <div className="max-w-7xl mx-auto mb-12 text-center">
        <h1 className="text-5xl md:text-6xl font-black text-white mb-4 tracking-tight">
          معرض <span className="bg-gradient-to-r from-amber-500 to-yellow-400 bg-clip-text text-transparent">الإبداعات</span>
        </h1>
        <p className="text-zinc-400 text-lg">جميع صورك المولدة في مكان واحد</p>
      </div>

      {/* Gallery Grid */}
      <main className="max-w-7xl mx-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="animate-spin text-amber-500 mb-4" size={48} />
            <p className="text-zinc-400 text-lg">جاري التحميل...</p>
          </div>
        ) : generations.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center">
            <p className="text-zinc-400 text-xl mb-6">لا توجد صور بعد</p>
            <Link to="/" className="btn-primary inline-block">
              ابدأ بتوليد الصور
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="gallery-grid">
            {generations.map((gen, index) => (
              <div 
                key={gen.id} 
                className="glass-card rounded-2xl overflow-hidden group animate-fade-in-up"
                style={{ animationDelay: `${index * 0.05}s` }}
                data-testid={`gallery-item-${gen.id}`}
              >
                <Link to={`/details/${gen.id}`}>
                  <div className="aspect-square overflow-hidden">
                    <img 
                      src={gen.image_url} 
                      alt={gen.user_input}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      data-testid={`gallery-image-${gen.id}`}
                    />
                  </div>
                </Link>
                <div className="p-4">
                  <p className="text-zinc-300 text-sm line-clamp-2 mb-3">{gen.user_input}</p>
                  <div className="flex items-center justify-between">
                    <Link 
                      to={`/details/${gen.id}`}
                      className="text-amber-500 hover:text-amber-400 text-sm font-bold transition-colors"
                      data-testid={`view-details-${gen.id}`}
                    >
                      عرض التفاصيل
                    </Link>
                    <button
                      onClick={() => handleDelete(gen.id)}
                      className="text-red-500 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-red-500/10"
                      data-testid={`delete-button-${gen.id}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Gallery;
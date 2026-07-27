import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  Play, 
  Plus, 
  Heart, 
  User, 
  Search, 
  X, 
  CheckCircle, 
  ShieldAlert, 
  Sparkles,
  Video
} from 'lucide-react';

export default function CoursePage() {
  const { user, token, isAuthenticated, login } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [demoLoginLoading, setDemoLoginLoading] = useState(false);
  
  // Filtering and Searching
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Player State
  const [activeVideo, setActiveVideo] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    videoUrl: '',
    category: 'Sales',
    author: ''
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Fetch courses from server
  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory) params.category = selectedCategory;
      if (searchQuery) params.search = searchQuery;

      const res = await api.get('/courses', { params });
      setCourses(res.data);
    } catch (err) {
      console.error('Error fetching courses:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCourses();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory]);

  // Convert standard YouTube watch links to embed links
  const getEmbedUrl = (url) => {
    if (!url) return '';
    if (url.includes('youtube.com/embed/')) return url;
    
    // Regular expression to match YouTube watch IDs
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}`;
    }
    
    return url; // fallback for direct MP4 videos or other providers
  };

  const handleDemoLogin = async () => {
    setDemoLoginLoading(true);
    setFormError('');
    try {
      const res = await login('owner@estate.com', 'owner123');
      if (!res.success) {
        setFormError(res.message);
      }
    } catch (err) {
      setFormError('Demo login failed.');
    } finally {
      setDemoLoginLoading(false);
    }
  };

  const handleLike = async (e, id) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      alert('Please log in to like course videos.');
      return;
    }
    try {
      const res = await api.put(`/courses/${id}/like`);
      // Update state locally
      setCourses(prev => prev.map(c => c._id === id ? res.data : c));
      if (activeVideo && activeVideo._id === id) {
        setActiveVideo(res.data);
      }
    } catch (err) {
      console.error('Error liking video:', err.message);
    }
  };

  const handleUploadCourse = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    const { title, description, videoUrl, category, author } = formData;

    if (!title || !description || !videoUrl) {
      setFormError('Title, description, and Video URL are required.');
      return;
    }

    try {
      const payload = {
        title,
        description,
        videoUrl: getEmbedUrl(videoUrl),
        category,
        author: author || (user ? user.name : 'Anonymous')
      };

      await api.post('/courses', payload);
      setFormSuccess(true);
      fetchCourses();
      setFormData({
        title: '',
        description: '',
        videoUrl: '',
        category: 'Sales',
        author: ''
      });
      setTimeout(() => {
        setIsModalOpen(false);
        setFormSuccess(false);
      }, 1500);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error uploading video course.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-blue-950/10 to-slate-950 border-b border-slate-900 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
              <BookOpen className="h-8 w-8 text-blue-500" />
              Course of Sale & Regulations
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
              Access real estate sales courses, transaction laws, and expert video tutorials. Upload and share property guide videos.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="self-start md:self-center flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold px-5 py-3 rounded-xl transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Video Course
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        
        {/* Filters */}
        <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-3.5 w-3.5 text-slate-500" />
            </span>
            <input 
              type="text" 
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-350 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            {['', 'Legal', 'Sales', 'Investment'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  selectedCategory === cat 
                    ? 'bg-blue-600/20 border-blue-500/55 text-blue-400' 
                    : 'bg-slate-900 border-transparent hover:border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat || 'All Categories'}
              </button>
            ))}
          </div>
        </div>

        {/* Video Explorer Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3 bg-slate-900/10 border border-slate-900 rounded-2xl">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-blue-500"></div>
            <p className="text-xs text-slate-500 font-bold">Scanning video catalog...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20 space-y-4 bg-slate-900/10 border border-slate-900 rounded-3xl">
            <Video className="h-12 w-12 text-slate-700 mx-auto" />
            <div>
              <h3 className="text-sm font-bold text-slate-300">No Course Videos Found</h3>
              <p className="text-xs text-slate-505 mt-1">Be the first to upload a video course on real estate!</p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
            >
              Upload Link
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {courses.map((course) => {
              const isPlaying = activeVideo && activeVideo._id === course._id;
              const isYouTube = course.videoUrl?.includes('youtube.com/embed/');

              return (
                <div 
                  key={course._id} 
                  className="bg-slate-900/40 border border-slate-850 hover:border-slate-700 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xl transition-all"
                >
                  {/* Video Player Header */}
                  <div className="relative aspect-video bg-black flex items-center justify-center group">
                    {isPlaying ? (
                      isYouTube ? (
                        <iframe 
                          src={course.videoUrl} 
                          title={course.title}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                          allowFullScreen
                        />
                      ) : (
                        <video 
                          src={course.videoUrl} 
                          controls 
                          autoPlay 
                          className="w-full h-full object-contain"
                        />
                      )
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center border-b border-slate-850">
                          <BookOpen className="h-8 w-8 text-slate-700 group-hover:text-blue-500 group-hover:scale-105 transition-all" />
                        </div>
                        <button 
                          onClick={() => setActiveVideo(course)}
                          className="absolute bg-blue-600 hover:bg-blue-700 hover:scale-105 text-white p-3 rounded-full shadow-lg transition-all z-10 cursor-pointer"
                        >
                          <Play className="h-5 w-5 fill-white" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Details Card body */}
                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <span className="text-[8px] font-black uppercase text-blue-500 tracking-widest bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                        {course.category}
                      </span>
                      <h3 className="text-sm font-bold text-slate-200 pt-2 line-clamp-1">
                        {course.title}
                      </h3>
                      <p className="text-[11px] text-slate-455 line-clamp-3 leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    <div className="flex justify-between items-center border-t border-slate-900/60 pt-3 mt-3 text-[10px] text-slate-500 font-bold">
                      <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> {course.author}</span>
                      <button 
                        onClick={(e) => handleLike(e, course._id)}
                        className="flex items-center gap-1 hover:text-rose-500 transition-colors cursor-pointer"
                      >
                        <Heart className={`h-3.5 w-3.5 ${course.likes > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
                        <span>{course.likes || 0} Likes</span>
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* UPLOAD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                <Video className="h-5 w-5 text-blue-500" /> Upload / Share Video Course
              </h3>
              <button 
                onClick={() => { setIsModalOpen(false); setFormError(''); }}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-all"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Auth Barrier */}
            {!isAuthenticated ? (
              <div className="p-6 text-center space-y-4">
                <div className="h-12 w-12 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-2xl flex items-center justify-center mx-auto">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-200">Authentication Required</h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    You must be logged in to share videos or course materials on this website. Use our quick demo login below.
                  </p>
                </div>

                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                    {formError}
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2">
                  <button 
                    onClick={handleDemoLogin}
                    disabled={demoLoginLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold px-6 py-2.5 rounded-xl cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1 shadow-md shadow-blue-500/10"
                  >
                    {demoLoginLoading ? 'Logging in...' : 'Quick Demo Login'}
                  </button>
                  <a 
                    href="/login"
                    className="border border-slate-800 hover:bg-slate-800 text-slate-355 text-xs font-bold px-6 py-2.5 rounded-xl text-center"
                  >
                    Sign In Manually
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUploadCourse} className="space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                    {formError}
                  </div>
                )}

                {formSuccess && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-450 flex items-center gap-1.5 justify-center">
                    <CheckCircle className="h-4 w-4" /> Video Course Uploaded successfully!
                  </div>
                )}

                <div className="space-y-3 text-left">
                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Course Video Title *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Masterclass on RERA registration process"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Video Description *</label>
                    <textarea 
                      rows={3}
                      required
                      placeholder="Summarize course content and learning goals..."
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-455 uppercase block">Video Link (YouTube / MP4 URL) *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. https://www.youtube.com/watch?v=gU9_K3wz64k"
                        value={formData.videoUrl}
                        onChange={(e) => setFormData(prev => ({ ...prev, videoUrl: e.target.value }))}
                        className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-455 uppercase block">Category *</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                      >
                        <option value="Sales">Sales & Marketing</option>
                        <option value="Legal">Legal & Regulatory</option>
                        <option value="Investment">Investment & Finance</option>
                        <option value="Negotiation">Negotiation & Closing</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Tutor / Author Name (optional)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Advocate Rajesh Kumar (defaults to your name)"
                      value={formData.author}
                      onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-4 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => { setIsModalOpen(false); setFormError(''); }}
                    className="px-5 py-2.5 border border-slate-850 hover:bg-slate-800 text-slate-355 text-xs rounded-xl font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-6 py-2.5 rounded-xl font-bold cursor-pointer"
                  >
                    Publish Course
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

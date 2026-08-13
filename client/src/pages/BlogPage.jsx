import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/common/Modal';
import { useAuth } from '../context/AuthContext';
import { 
  Heart, 
  User, 
  Calendar, 
  PlusCircle, 
  MessageSquare, 
  Search, 
  Share2, 
  BookOpen, 
  Sparkles, 
  ChevronRight,
  Send
} from 'lucide-react';

export default function BlogPage() {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Modal states
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [isReadModalOpen, setIsReadModalOpen] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);

  // Form states for new blog
  const [newBlogData, setNewBlogData] = useState({
    title: '',
    subtitle: '',
    category: 'RERA & Legal',
    content: '',
    authorName: user ? user.name : '',
    authorEmail: user ? user.email : '',
    coverImage: ''
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Sync author details when logged in user changes
  useEffect(() => {
    if (user) {
      setNewBlogData(prev => ({
        ...prev,
        authorName: user.name,
        authorEmail: user.email
      }));
    }
  }, [user]);

  // Fetch all blogs
  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/blogs');
      setBlogs(res.data);
    } catch (err) {
      console.error('Error fetching blogs:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Handle Liking a Blog
  const handleLikeBlog = async (e, blogId) => {
    e.stopPropagation(); // prevent opening read modal
    try {
      const res = await api.put(`/blogs/${blogId}/like`);
      // Update local state
      setBlogs(prevBlogs => prevBlogs.map(b => b._id === blogId ? res.data : b));
      if (selectedBlog && selectedBlog._id === blogId) {
        setSelectedBlog(res.data);
      }
    } catch (err) {
      console.error('Error liking blog:', err.message);
    }
  };

  // Handle Blog Creation Submit
  const handleCreateBlogSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    if (!newBlogData.title.trim() || !newBlogData.content.trim()) {
      setFormError('Title and content are required.');
      setSubmitting(false);
      return;
    }

    try {
      const payload = { ...newBlogData };
      if (!payload.authorName || !payload.authorName.trim()) {
        payload.authorName = user ? user.name : 'Anonymous Author';
      }
      if (!payload.coverImage || !payload.coverImage.trim()) {
        // Assign default cover based on category
        payload.coverImage = payload.category === 'RERA & Legal' 
          ? 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop&q=80'
          : payload.category === 'Land Buying'
          ? 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80';
      }

      await api.post('/blogs', payload);
      
      // Reset form and close modal
      setNewBlogData({
        title: '',
        subtitle: '',
        category: 'RERA & Legal',
        content: '',
        authorName: user ? user.name : '',
        authorEmail: user ? user.email : '',
        coverImage: ''
      });
      setIsWriteModalOpen(false);
      setSelectedCategory('All'); // Ensure newly published blog is immediately visible
      
      // Refresh list
      await fetchBlogs();
    } catch (err) {
      console.error('Error creating blog:', err.message);
      setFormError(err.response?.data?.message || err.message || 'Failed to create blog. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter logic
  const categories = ['All', 'RERA & Legal', 'Land Buying', 'Investment', 'General'];
  
  const filteredBlogs = blogs.filter(blog => {
    const matchesSearch = blog.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          blog.subtitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          blog.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          blog.authorName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || blog.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-10">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 bg-white dark:bg-slate-900 border dark:border-slate-800 p-6 md:p-8 rounded-3xl shadow-sm">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold text-blue-600 dark:text-blue-400">
              <Sparkles className="h-3 w-3" /> Property Knowledge Hub
            </span>
            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
              EstateFinder Property Blogs
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-2xl">
              Get the latest insights on property regulations, RERA guidelines in Uttarakhand, market trends, and legal guides written by real estate experts.
            </p>
          </div>
          <button 
            onClick={() => setIsWriteModalOpen(true)}
            className="self-start md:self-center bg-blue-600 hover:bg-blue-700 text-white rounded-2xl px-5 py-3 text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-blue-500/10 transition-all cursor-pointer hover:scale-[1.02]"
          >
            <PlusCircle className="h-4.5 w-4.5" />
            Write a Blog Post
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-center bg-white dark:bg-slate-900 border dark:border-slate-800 p-4 rounded-2xl shadow-sm">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 scrollbar-thin">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input 
              type="text" 
              placeholder="Search blogs..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Blog Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Loading property blogs...</p>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl space-y-4">
            <BookOpen className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto" />
            <div>
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">No blog posts found</h3>
              <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">Try resetting your filters or write the first blog for this category!</p>
            </div>
            <button
              onClick={() => setIsWriteModalOpen(true)}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" /> Write a Blog Post
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBlogs.map(blog => (
              <article 
                key={blog._id}
                onClick={() => { setSelectedBlog(blog); setIsReadModalOpen(true); }}
                className="group flex flex-col bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:border-slate-200 dark:hover:border-slate-750 transition-all duration-300 cursor-pointer"
              >
                {/* Cover Image */}
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <img 
                    src={blog.coverImage || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop&q=80'} 
                    alt={blog.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-slate-900/75 backdrop-blur-md text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-wider">
                      {blog.category}
                    </span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="flex-1 p-5 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h2 className="text-base font-black text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug">
                      {blog?.title || 'Untitled Blog'}
                    </h2>
                    {blog?.subtitle && (
                      <p className="text-xs text-slate-550 dark:text-slate-400 line-clamp-2">
                        {blog.subtitle}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400 line-clamp-3 leading-relaxed">
                      {blog?.content || ''}
                    </p>
                  </div>

                  {/* Metadata Footer */}
                  <div className="border-t dark:border-slate-800/60 pt-4 mt-2 flex items-center justify-between text-[10px] text-slate-500">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-850 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 border dark:border-slate-800 uppercase">
                        {(blog?.authorName || 'A').charAt(0)}
                      </div>
                      <span className="font-bold truncate text-slate-750 dark:text-slate-350">
                        {blog?.authorName || 'Anonymous Author'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <Calendar className="h-3.5 w-3.5" />
                        {blog?.createdAt ? new Date(blog.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent'}
                      </span>
                      <button 
                        onClick={(e) => handleLikeBlog(e, blog._id)}
                        className="flex items-center gap-1 text-slate-400 hover:text-rose-500 transition-colors"
                      >
                        <Heart className={`h-3.5 w-3.5 ${blog?.likes > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
                        <span className="font-bold">{blog?.likes || 0}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

      </div>

      {/* MODAL 1: WRITE BLOG POST */}
      <Modal
        isOpen={isWriteModalOpen}
        onClose={() => setIsWriteModalOpen(false)}
        title="Write a Property Blog Post"
        size="lg"
      >
        <form onSubmit={handleCreateBlogSubmit} className="space-y-4">
          {formError && (
            <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/35 rounded-xl text-xs font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Blog Title *</label>
              <input 
                type="text" 
                required
                value={newBlogData.title}
                onChange={(e) => setNewBlogData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., A Quick Legal Guide to Buying Plots in Rudrapur"
                className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300"
              />
            </div>

            {/* Subtitle */}
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Subtitle / Short Summary</label>
              <input 
                type="text" 
                value={newBlogData.subtitle}
                onChange={(e) => setNewBlogData(prev => ({ ...prev, subtitle: e.target.value }))}
                placeholder="Brief summary sentence that catches readers' attention"
                className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300"
              />
            </div>

            {/* Category */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Category *</label>
              <select
                value={newBlogData.category}
                onChange={(e) => setNewBlogData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300"
              >
                <option value="RERA & Legal">RERA & Legal</option>
                <option value="Land Buying">Land Buying</option>
                <option value="Investment">Investment</option>
                <option value="General">General</option>
              </select>
            </div>

            {/* Cover Image URL */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Cover Image URL</label>
              <input 
                type="text" 
                value={newBlogData.coverImage}
                onChange={(e) => setNewBlogData(prev => ({ ...prev, coverImage: e.target.value }))}
                placeholder="https://example.com/image.jpg (Optional)"
                className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300"
              />
            </div>

            {/* Author Name */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Author Name *</label>
              <input 
                type="text" 
                required
                value={newBlogData.authorName}
                onChange={(e) => setNewBlogData(prev => ({ ...prev, authorName: e.target.value }))}
                placeholder="Your full name"
                className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300"
              />
            </div>

            {/* Author Email */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Author Email</label>
              <input 
                type="email" 
                value={newBlogData.authorEmail}
                onChange={(e) => setNewBlogData(prev => ({ ...prev, authorEmail: e.target.value }))}
                placeholder="your.email@example.com (Optional)"
                className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300"
              />
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Blog Content *</label>
            <textarea 
              rows={6}
              required
              value={newBlogData.content}
              onChange={(e) => setNewBlogData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Write the full post contents here..."
              className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300 font-sans leading-relaxed"
            />
          </div>

          {/* Submit Button */}
          <div className="border-t dark:border-slate-800 pt-4 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => setIsWriteModalOpen(false)}
              className="px-5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-2.5 text-xs font-bold shadow-lg shadow-blue-500/10 flex items-center gap-1.5 disabled:opacity-50"
            >
              {submitting ? 'Publishing...' : 'Publish Blog'}
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: READ BLOG POST */}
      <Modal
        isOpen={isReadModalOpen}
        onClose={() => { setIsReadModalOpen(false); setSelectedBlog(null); }}
        title={selectedBlog?.category + " Article"}
        size="lg"
      >
        {selectedBlog && (
          <div className="space-y-6">
            {/* Header Title */}
            <div className="space-y-2">
              <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 leading-tight">
                {selectedBlog.title}
              </h1>
              {selectedBlog.subtitle && (
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {selectedBlog.subtitle}
                </p>
              )}
            </div>

            {/* Cover Image */}
            <div className="relative h-64 w-full rounded-2xl overflow-hidden bg-slate-100">
              <img 
                src={selectedBlog.coverImage || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop&q=80'} 
                alt={selectedBlog.title}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Author details */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-200 border dark:border-slate-700 uppercase">
                  {(selectedBlog?.authorName || 'A').charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{selectedBlog?.authorName || 'Anonymous Author'}</p>
                  <p className="text-[10px] text-slate-400 font-medium">Author</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {selectedBlog?.createdAt ? new Date(selectedBlog.createdAt).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }) : 'Recent'}
                </span>
                <button 
                  onClick={(e) => handleLikeBlog(e, selectedBlog._id)}
                  className="flex items-center gap-1.5 text-slate-550 dark:text-slate-350 bg-rose-50 dark:bg-rose-950/20 px-3 py-1.5 rounded-full hover:bg-rose-100 transition-colors"
                >
                  <Heart className={`h-4 w-4 text-rose-500 ${selectedBlog?.likes > 0 ? 'fill-rose-500' : ''}`} />
                  <span className="font-bold text-rose-600 dark:text-rose-455">{selectedBlog?.likes || 0} Likes</span>
                </button>
              </div>
            </div>

            {/* Content text */}
            <div className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-normal leading-relaxed whitespace-pre-line space-y-4 font-sans">
              {selectedBlog.content}
            </div>

            {/* Close Button */}
            <div className="border-t dark:border-slate-800 pt-4 flex justify-end">
              <button 
                onClick={() => { setIsReadModalOpen(false); setSelectedBlog(null); }}
                className="bg-slate-100 hover:bg-slate-250 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-350 rounded-xl px-5 py-2.5 text-xs font-bold"
              >
                Close Article
              </button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}

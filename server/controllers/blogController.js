import Blog from '../models/Blog.js';

// Get all blogs sorted by latest
export const getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({}).sort({ createdAt: -1 });
    res.status(200).json(blogs);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving blogs', error: err.message });
  }
};

// Get blog by ID
export const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }
    res.status(200).json(blog);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving blog', error: err.message });
  }
};

// Create a new blog post
export const createBlog = async (req, res) => {
  try {
    const { title, subtitle, content, category, authorName, authorEmail, coverImage } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required.' });
    }

    const cleanAuthor = authorName && authorName.trim() ? authorName.trim() : 'Anonymous Author';

    const newBlog = await Blog.create({
      title: title.trim(),
      subtitle: subtitle ? subtitle.trim() : '',
      content: content.trim(),
      category: category || 'General',
      authorName: cleanAuthor,
      authorEmail: authorEmail ? authorEmail.trim() : '',
      coverImage: coverImage && coverImage.trim() 
        ? coverImage.trim() 
        : 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop&q=80',
      likes: 0,
      createdAt: new Date()
    });

    res.status(201).json(newBlog);
  } catch (err) {
    res.status(500).json({ message: 'Error creating blog', error: err.message });
  }
};

// Like a blog post
export const likeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }
    
    // Increment likes
    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      { likes: (blog.likes || 0) + 1 },
      { new: true }
    );
    
    res.status(200).json(updatedBlog);
  } catch (err) {
    res.status(500).json({ message: 'Error liking blog', error: err.message });
  }
};

import express from 'express';
import { getBlogs, getBlogById, createBlog, likeBlog } from '../controllers/blogController.js';

const router = express.Router();

// Public routes for reading blogs
router.get('/', getBlogs);
router.get('/:id', getBlogById);

// Public route to write a blog (simplified for easy testing)
router.post('/', createBlog);

// Public route to like a blog
router.put('/:id/like', likeBlog);

export default router;

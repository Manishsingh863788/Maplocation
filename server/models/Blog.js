import { getModel } from './modelRegistry.js';

const blogSchemaDefinition = {
  title: { type: String, required: true },
  subtitle: { type: String },
  content: { type: String, required: true },
  category: { type: String, default: 'General' },
  authorName: { type: String, required: true },
  authorEmail: { type: String },
  coverImage: { type: String },
  likes: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
};

const Blog = getModel('Blog', blogSchemaDefinition);

export default Blog;

import { getModel } from './modelRegistry.js';

const courseSchemaDefinition = {
  title: { type: String, required: true },
  description: { type: String, required: true },
  videoUrl: { type: String, required: true },
  category: { type: String, default: 'General' },
  author: { type: String, default: 'Anonymous' },
  likes: { type: Number, default: 0 }
};

const Course = getModel('Course', courseSchemaDefinition);

export default Course;

import express from 'express';
import { getCourses, createCourse, likeCourse } from '../controllers/courseController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getCourses);
router.post('/', auth, createCourse);
router.put('/:id/like', auth, likeCourse);

export default router;

import express from 'express';
import { upload, handleSingleUpload, handleMultipleUpload } from '../controllers/uploadController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Upload single file (video or image)
router.post('/', auth, upload.single('file'), handleSingleUpload);

// Upload multiple files
router.post('/multiple', auth, upload.array('files', 10), handleMultipleUpload);

export default router;

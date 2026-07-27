import express from 'express';
import { getChatRooms, getChatMessages, createMessage } from '../controllers/chatController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.get('/rooms', auth, getChatRooms);
router.get('/messages/:otherUserId', auth, getChatMessages);
router.post('/messages', auth, createMessage);

export default router;

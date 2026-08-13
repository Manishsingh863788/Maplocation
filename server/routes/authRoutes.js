import express from 'express';
import { 
  register, 
  login, 
  getProfile, 
  googleLogin, 
  setup2FA, 
  verify2FASetup, 
  verify2FALogin, 
  disable2FA, 
  getDemo2FACode 
} from '../controllers/authController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/verify-2fa-login', verify2FALogin);
router.post('/2fa/demo-code', getDemo2FACode);

router.get('/profile', auth, getProfile);
router.post('/2fa/setup', auth, setup2FA);
router.post('/2fa/verify-setup', auth, verify2FASetup);
router.post('/2fa/disable', auth, disable2FA);

export default router;

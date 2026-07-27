import express from 'express';
import { 
  bookAppointment, 
  getAppointments, 
  updateAppointmentStatus 
} from '../controllers/appointmentController.js';
import { auth, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', auth, getAppointments);
router.post('/', auth, authorizeRoles('buyer', 'admin'), bookAppointment);
router.put('/:id', auth, authorizeRoles('owner', 'admin'), updateAppointmentStatus);

export default router;

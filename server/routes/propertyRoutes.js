import express from 'express';
import { 
  getProperties, 
  getPropertyById, 
  createProperty, 
  updateProperty, 
  deleteProperty, 
  addReview 
} from '../controllers/propertyController.js';
import { auth, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getProperties);
router.get('/:id', getPropertyById);

// Owner and Admin protected operations
router.post('/', auth, authorizeRoles('owner', 'admin'), createProperty);
router.put('/:id', auth, authorizeRoles('owner', 'admin'), updateProperty);
router.delete('/:id', auth, authorizeRoles('owner', 'admin'), deleteProperty);

// Buyer protected reviews
router.post('/:id/reviews', auth, authorizeRoles('buyer'), addReview);

export default router;

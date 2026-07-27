import { getModel } from './modelRegistry.js';

const reviewSchemaDefinition = {
  propertyId: { type: String, required: true },
  buyerId: { type: String, required: true },
  buyerName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true }
};

const Review = getModel('Review', reviewSchemaDefinition);

export default Review;

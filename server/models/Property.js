import { getModel } from './modelRegistry.js';

const propertySchemaDefinition = {
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  propertyType: { type: String, enum: ['house', 'apartment', 'villa', 'commercial', 'plot'], required: true },
  address: {
    state: { type: String, required: true },
    city: { type: String, required: true },
    area: { type: String, required: true },
    landmark: { type: String, default: '' },
    pincode: { type: String, required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  specifications: {
    areaSqFt: { type: Number, required: true },
    bedrooms: { type: Number, default: 0 },
    bathrooms: { type: Number, default: 0 },
    parkingSpaces: { type: Number, default: 0 },
    constructionStatus: { type: String, enum: ['ready', 'under_construction'], default: 'ready' },
    propertyAge: { type: Number, default: 0 }, // in years
    waterSupply: { type: String, default: '24 Hours' },
    electricity: { type: String, default: '24 Hours Backup' },
    floor: { type: String, default: 'Ground' },
    ownership: { type: String, default: 'Freehold' }
  },
  amenities: [{ type: String }],
  images: [{ type: String }],
  videoUrl: { type: String, default: '' },
  virtualTourUrl: { type: String, default: '' },
  brochureUrl: { type: String, default: '' },
  status: { type: String, enum: ['available', 'sold', 'under_negotiation'], default: 'available' },
  verification: {
    isVerified: { type: Boolean, default: false },
    verifiedBy: { type: String, default: '' }
  },
  owner: { type: String, required: true }, // Store string ID (Mongoose uses ref, mock uses string)
  ratings: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  }
};

const Property = getModel('Property', propertySchemaDefinition);

export default Property;

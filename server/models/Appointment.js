import { getModel } from './modelRegistry.js';

const appointmentSchemaDefinition = {
  propertyId: { type: String, required: true },
  propertyName: { type: String, required: true },
  buyerId: { type: String, required: true },
  buyerName: { type: String, required: true },
  ownerId: { type: String, required: true },
  dateTime: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  type: { type: String, enum: ['site_visit', 'callback', 'meeting'], default: 'site_visit' },
  meetLink: { type: String, default: '' }
};

const Appointment = getModel('Appointment', appointmentSchemaDefinition);

export default Appointment;

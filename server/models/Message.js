import { getModel } from './modelRegistry.js';

const messageSchemaDefinition = {
  senderId: { type: String, required: true },
  receiverId: { type: String, required: true },
  propertyId: { type: String, required: true },
  text: { type: String, default: '' },
  attachments: [{ type: String }], // URLs to shared files (PDF/Images)
  read: { type: Boolean, default: false }
};

const Message = getModel('Message', messageSchemaDefinition);

export default Message;

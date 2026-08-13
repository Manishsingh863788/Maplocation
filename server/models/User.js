import { getModel } from './modelRegistry.js';

const userSchemaDefinition = {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['buyer', 'owner', 'admin'], default: 'buyer' },
  avatar: { type: String, default: '' },
  phoneNumber: { type: String, default: '' },
  googleId: { type: String, default: '' },
  isTwoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: { type: String, default: '' }
};

const User = getModel('User', userSchemaDefinition);

export default User;

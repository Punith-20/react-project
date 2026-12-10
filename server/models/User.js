import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['customer', 'owner', 'admin'], default: 'customer' },
    phone: { type: String, default: '' },
    city: { type: String, default: '' },
    avatar: { type: String, default: '' },
    bio: { type: String, default: '' },
    favorites: [{ type: String }],
    status: { type: String, enum: ['active', 'suspended'], default: 'active' }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);

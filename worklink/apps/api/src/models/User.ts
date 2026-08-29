import mongoose, { Schema, Document } from 'mongoose';

export type UserRole = 'user' | 'provider' | 'admin';

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  role: UserRole;
  name: string;
  phone?: string;
  kycStatus: 'pending' | 'verified' | 'rejected';
  location?: { type: 'Point'; coordinates: [number, number] };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, unique: true, required: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'provider', 'admin'], required: true },
    name: { type: String, required: true },
    phone: { type: String },
    kycStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
    location: {
      type: { type: String, enum: ['Point'] },
      coordinates: { type: [Number], index: '2dsphere' }
    }
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);

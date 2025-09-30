import mongoose, { Schema, Document, Types } from 'mongoose';

export type BidStatus = 'active' | 'accepted' | 'rejected' | 'withdrawn';

export interface IBid extends Document {
  jobId: Types.ObjectId;
  providerId: Types.ObjectId;
  price: number;
  message?: string;
  status: BidStatus;
}

const BidSchema = new Schema<IBid>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    providerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    price: { type: Number, required: true },
    message: { type: String },
    status: { type: String, enum: ['active', 'accepted', 'rejected', 'withdrawn'], default: 'active' }
  },
  { timestamps: true }
);

export const Bid = mongoose.model<IBid>('Bid', BidSchema);

import mongoose, { Schema, Document, Types } from 'mongoose';

export type JobStatus = 'open' | 'awarded' | 'in_progress' | 'completed' | 'cancelled';

export interface IJob extends Document {
  userId: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  photos: string[];
  location?: { type: 'Point'; coordinates: [number, number] };
  status: JobStatus;
  awardedBidId?: Types.ObjectId;
  confirmUser?: boolean;
  confirmProvider?: boolean;
}

const JobSchema = new Schema<IJob>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    photos: [{ type: String }],
    location: {
      type: { type: String, enum: ['Point'] },
      coordinates: { type: [Number], index: '2dsphere' }
    },
    status: { type: String, enum: ['open', 'awarded', 'in_progress', 'completed', 'cancelled'], default: 'open' },
    awardedBidId: { type: Schema.Types.ObjectId, ref: 'Bid' },
    confirmUser: { type: Boolean, default: false },
    confirmProvider: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Job = mongoose.model<IJob>('Job', JobSchema);

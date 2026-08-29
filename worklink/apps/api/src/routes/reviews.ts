import { Router } from 'express';
import { z } from 'zod';
import mongoose, { Schema, Document } from 'mongoose';

interface IReview extends Document {
  jobId: mongoose.Types.ObjectId;
  fromUserId: mongoose.Types.ObjectId;
  toUserId: mongoose.Types.ObjectId;
  rating: number;
  comment?: string;
}

const ReviewSchema = new Schema<IReview>({
  jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
  fromUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  toUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String }
}, { timestamps: true });

const Review = mongoose.model<IReview>('Review', ReviewSchema);

export const reviewRoutes = Router();

const CreateSchema = z.object({ jobId: z.string(), toUserId: z.string(), rating: z.number().min(1).max(5), comment: z.string().optional() });

reviewRoutes.post('/reviews', async (req, res) => {
  try {
    const fromUserId = (req as any).userId;
    const data = CreateSchema.parse(req.body);
    const review = await Review.create({ jobId: data.jobId, fromUserId, toUserId: data.toUserId, rating: data.rating, comment: data.comment });
    res.json(review);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});


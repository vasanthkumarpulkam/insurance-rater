import { Router } from 'express';
import { z } from 'zod';
import { Job } from '../models/Job.js';
import { Transaction } from '../models/Transaction.js';
import { requireAuth } from '../utils/auth.js';
import { Types } from 'mongoose';

export const jobRoutes = Router();

const CreateJobSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  photos: z.array(z.string().url()).default([]),
  location: z.object({ lat: z.number(), lng: z.number() }).optional()
});

jobRoutes.post('/jobs', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId || new Types.ObjectId();
    const data = CreateJobSchema.parse(req.body);
    const job = await Job.create({
      userId,
      title: data.title,
      description: data.description,
      category: data.category,
      photos: data.photos,
      location: data.location ? { type: 'Point', coordinates: [data.location.lng, data.location.lat] } : undefined
    });
    res.json(job);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

jobRoutes.get('/jobs', async (_req, res) => {
  const jobs = await Job.find({ status: 'open' }).sort({ createdAt: -1 }).limit(100);
  res.json(jobs);
});

// Nearby providers search would use provider locations; for simplicity we filter jobs by distance
jobRoutes.get('/jobs/nearby', async (req, res) => {
  const { lat, lng, radiusKm = 25 } = req.query as any;
  if (!lat || !lng) return res.status(400).json({ error: 'lat,lng required' });
  const jobs = await Job.find({
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Number(radiusKm) * 1000
      }
    },
    status: 'open'
  }).limit(100);
  res.json(jobs);
});

// Mark job progress and completion
jobRoutes.post('/jobs/:id/progress', requireAuth, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ error: 'Not found' });
  if (job.status === 'awarded') job.status = 'in_progress';
  await job.save();
  res.json(job);
});

jobRoutes.post('/jobs/:id/confirm', requireAuth, async (req, res) => {
  const role = (req as any).role;
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ error: 'Not found' });
  if (role === 'user') job.confirmUser = true;
  if (role === 'provider') job.confirmProvider = true;
  if (job.confirmUser && job.confirmProvider) job.status = 'completed';
  await job.save();
  if (job.status === 'completed') {
    const trx = await Transaction.findOne({ jobId: job._id, status: 'authorized' });
    // capture will be triggered by payment route, but here we can signal readiness
  }
  res.json(job);
});


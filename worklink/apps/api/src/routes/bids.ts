import { Router } from 'express';
import { z } from 'zod';
import { Bid } from '../models/Bid.js';
import { Job } from '../models/Job.js';
import { requireAuth, requireRole } from '../utils/auth.js';

export const bidRoutes = Router();

const PlaceBidSchema = z.object({ jobId: z.string(), price: z.number().positive(), message: z.string().optional() });

bidRoutes.post('/bids', requireAuth, requireRole('provider'), async (req, res) => {
  try {
    const providerId = (req as any).userId;
    const data = PlaceBidSchema.parse(req.body);
    const job = await Job.findById(data.jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    const bid = await Bid.create({ jobId: job._id, providerId, price: data.price, message: data.message });
    const io = req.app.get('io');
    io.to(`user:${job.userId}`).emit('bid:new', { jobId: job._id.toString(), bidId: bid._id.toString(), price: bid.price });
    res.json(bid);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

const AcceptBidSchema = z.object({ bidId: z.string() });

bidRoutes.post('/bids/accept', requireAuth, requireRole('user'), async (req, res) => {
  try {
    const { bidId } = AcceptBidSchema.parse(req.body);
    const bid = await Bid.findById(bidId);
    if (!bid) return res.status(404).json({ error: 'Bid not found' });
    await Bid.updateMany({ jobId: bid.jobId }, { $set: { status: 'rejected' } });
    bid.status = 'accepted';
    await bid.save();
    await Job.findByIdAndUpdate(bid.jobId, { $set: { status: 'awarded', awardedBidId: bid._id } });
    res.json({ ok: true });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});


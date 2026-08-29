import { Router } from 'express';
import Stripe from 'stripe';
import paypal from '@paypal/checkout-server-sdk';
import { z } from 'zod';
import { Bid } from '../models/Bid.js';
import { Job } from '../models/Job.js';
import { Transaction } from '../models/Transaction.js';
import { requireAuth, requireRole } from '../utils/auth.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2024-06-20' });
const paypalEnv = new paypal.core.SandboxEnvironment(
  process.env.PAYPAL_CLIENT_ID || '',
  process.env.PAYPAL_CLIENT_SECRET || ''
);
const paypalClient = new paypal.core.PayPalHttpClient(paypalEnv);

export const paymentRoutes = Router();

const InitSchema = z.object({ bidId: z.string(), provider: z.enum(['stripe', 'paypal']) });

paymentRoutes.post('/payments/init', requireAuth, requireRole('user'), async (req, res) => {
  try {
    const { bidId, provider } = InitSchema.parse(req.body);
    const bid = await Bid.findById(bidId);
    if (!bid) return res.status(404).json({ error: 'Bid not found' });
    const job = await Job.findById(bid.jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const amountCents = Math.round(bid.price * 100);
    const feeCents = Math.round(amountCents * 0.1);

    if (provider === 'stripe') {
      const pi = await stripe.paymentIntents.create({
        amount: amountCents,
        currency: 'usd',
        capture_method: 'manual',
        automatic_payment_methods: { enabled: true }
      });
      const trx = await Transaction.create({
        jobId: job._id,
        userId: job.userId,
        providerId: bid.providerId,
        amount: amountCents,
        fee: feeCents,
        provider: 'stripe',
        providerRef: pi.id,
        status: 'authorized'
      });
      return res.json({ clientSecret: pi.client_secret, transactionId: trx._id });
    } else {
      const request = new paypal.orders.OrdersCreateRequest();
      request.requestBody({ intent: 'AUTHORIZE', purchase_units: [{ amount: { currency_code: 'USD', value: (amountCents / 100).toFixed(2) } }] });
      const order = await paypalClient.execute(request);
      const trx = await Transaction.create({
        jobId: job._id,
        userId: job.userId,
        providerId: bid.providerId,
        amount: amountCents,
        fee: feeCents,
        provider: 'paypal',
        providerRef: order.result.id,
        status: 'authorized'
      });
      return res.json({ orderId: order.result.id, transactionId: trx._id });
    }
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

const CaptureSchema = z.object({ transactionId: z.string() });

paymentRoutes.post('/payments/capture', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { transactionId } = CaptureSchema.parse(req.body);
    const trx = await Transaction.findById(transactionId);
    if (!trx) return res.status(404).json({ error: 'Not found' });
    if (trx.provider === 'stripe') {
      await stripe.paymentIntents.capture(trx.providerRef);
    } else {
      const request = new paypal.payments.AuthorizationsCaptureRequest(trx.providerRef);
      request.requestBody({});
      await paypalClient.execute(request);
    }
    trx.status = 'captured';
    await trx.save();
    res.json({ ok: true });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});


import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { registerRoutes } from './routes/register.js';
import { jobRoutes } from './routes/jobs.js';
import { bidRoutes } from './routes/bids.js';
import { paymentRoutes } from './routes/payments.js';
import { reviewRoutes } from './routes/reviews.js';

const app = express();
app.use(cors());
app.use(helmet());
app.use(express.json({ limit: '5mb' }));

const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, { cors: { origin: '*' } });
io.on('connection', (socket) => {
  const userId = socket.handshake.auth?.userId;
  if (userId) socket.join(`user:${userId}`);
});
app.set('io', io);

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api', registerRoutes);
app.use('/api', jobRoutes);
app.use('/api', bidRoutes);
app.use('/api', paymentRoutes);
app.use('/api', reviewRoutes);

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/worklink';
const port = Number(process.env.PORT || 4000);

mongoose
  .connect(mongoUri)
  .then(() => {
    httpServer.listen(port, () => console.log(`API running on :${port}`));
  })
  .catch((err) => {
    console.error('Mongo connection error', err);
    process.exit(1);
  });


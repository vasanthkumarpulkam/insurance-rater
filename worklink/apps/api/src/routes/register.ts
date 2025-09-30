import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';

export const registerRoutes = Router();

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['user', 'provider']),
  name: z.string().min(1),
  phone: z.string().optional()
});

registerRoutes.post('/auth/register', async (req, res) => {
  try {
    const data = RegisterSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email });
    if (existing) return res.status(409).json({ error: 'Email already exists' });
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      email: data.email,
      passwordHash,
      role: data.role,
      name: data.name,
      phone: data.phone
    });
    return res.json({ id: user._id });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

const LoginSchema = z.object({ email: z.string().email(), password: z.string() });

registerRoutes.post('/auth/login', async (req, res) => {
  try {
    const data = LoginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(data.password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET || 'dev', {
      expiresIn: '7d'
    });
    res.json({ token, user: { id: user._id, role: user.role, name: user.name, kycStatus: user.kycStatus } });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});


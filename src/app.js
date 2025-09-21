import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { logger } from './middlewares/logger.js';
import { attachUser } from './middlewares/requireAuth.js';

import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import auctionRoutes from './routes/auctions.js';
import paymentRoutes from './routes/payments.js';
import transactionRoutes from './routes/transactions.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(logger);
app.use(attachUser); // attach user when x-user-email provided

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/auctions', auctionRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/transactions', transactionRoutes);

app.get('/', (req, res) => res.json({ ok: true }));

export default app;

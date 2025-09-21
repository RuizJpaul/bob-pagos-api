import express from 'express';
import { listTransactions, getTransactionsForUser } from '../controllers/transactionController.js';
const router = express.Router();
router.get('/', listTransactions);
router.get('/user/:userId', getTransactionsForUser);
export default router;

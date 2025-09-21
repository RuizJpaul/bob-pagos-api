import express from 'express';
import { listPayments, submitPayment, validatePayment } from '../controllers/paymentController.js';
const router = express.Router();
router.get('/', listPayments);
router.post('/', submitPayment);
router.post('/:id/validate', validatePayment);
export default router;

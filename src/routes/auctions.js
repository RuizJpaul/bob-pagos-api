import express from 'express';
import { listAuctions, getAuction } from '../controllers/auctionController.js';
const router = express.Router();
router.get('/', listAuctions);
router.get('/:id', getAuction);
export default router;

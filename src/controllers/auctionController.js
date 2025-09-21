import prisma from '../utils/prismaClient.js';

export async function listAuctions(req, res) {
  const auctions = await prisma.auction.findMany({ orderBy: { startAt: 'desc' } });
  res.json({ auctions });
}

export async function getAuction(req, res) {
  const { id } = req.params;
  const a = await prisma.auction.findUnique({ where: { id } });
  if (!a) return res.status(404).json({ error: 'Not found' });
  res.json({ auction: a });
}

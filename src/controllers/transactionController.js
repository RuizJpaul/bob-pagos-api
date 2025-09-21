import prisma from '../utils/prismaClient.js';

export async function listTransactions(req, res) {
  const tx = await prisma.transaction.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ transactions: tx });
}

export async function getTransactionsForUser(req, res) {
  const { userId } = req.params;
  const tx = await prisma.transaction.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  res.json({ transactions: tx });
}

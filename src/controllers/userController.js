import prisma from '../utils/prismaClient.js';

export async function getUsers(req, res) {
  const users = await prisma.user.findMany({ include: { account: true } });
  res.json({ users });
}

import prisma from '../utils/prismaClient.js';

const ALLOWED = ['admin@bob.com','jean@bob.com','paul@bob.com'];

export async function login(req, res) {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'email required' });
  if (!ALLOWED.includes(email)) return res.status(403).json({ error: 'Email not allowed in this demo' });

  let user = await prisma.user.findUnique({ where: { email }, include: { account: true } });
  if (!user) {
    const role = email === 'admin@bob.com' ? 'ADMIN' : 'USER';
    user = await prisma.user.create({ data: { email, name: email.split('@')[0], role }, include: { account: true } });
    await prisma.account.create({ data: { userId: user.id } });
    user = await prisma.user.findUnique({ where: { email }, include: { account: true } });
  }

  return res.json({ user });
}

import prisma from '../utils/prismaClient.js';

export async function attachUser(req, res, next) {
  try {
    const email = req.headers['x-user-email'];
    if (!email) {
      req.user = null;
      return next();
    }
    const user = await prisma.user.findUnique({ where: { email }, include: { account: true } });
    req.user = user || null;
    next();
  } catch (err) {
    console.error(err);
    req.user = null;
    next();
  }
}

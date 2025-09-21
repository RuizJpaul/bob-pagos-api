import prisma from '../utils/prismaClient.js';

// List all payments (admin)
export async function listPayments(req, res) {
  const payments = await prisma.payment.findMany({ include: { user: true, auction: true } });
  res.json({ payments });
}

// Submit payment (deposit or refund request) by user
export async function submitPayment(req, res) {
  const { userId, auctionId, amount, reference } = req.body;
  if (!userId || !amount) return res.status(400).json({ error: 'userId and amount required' });

  const payment = await prisma.payment.create({
    data: { userId, auctionId: auctionId || null, amount: amount.toString(), reference, status: 'SUBMITTED', method: 'BANK_TRANSFER' }
  });

  // create audit transaction (pending)
  const account = await prisma.account.findUnique({ where: { userId } });
  await prisma.transaction.create({
    data: {
      userId,
      paymentId: payment.id,
      auctionId: auctionId || null,
      accountId: account?.id || null,
      type: 'DEPOSIT_GUARANTEE',
      direction: 'DEBIT',
      amount: amount.toString(),
      note: 'Pago enviado - pendiente validación'
    }
  });

  res.json({ payment });
}

// Admin: validate or reject payment
export async function validatePayment(req, res) {
  const { id } = req.params;
  const { action, adminId } = req.body; // action: 'validate' | 'reject'
  const payment = await prisma.payment.findUnique({ where: { id } });
  if (!payment) return res.status(404).json({ error: 'Payment not found' });

  if (action === 'validate') {
    await prisma.payment.update({ where: { id }, data: { status: 'VALIDATED', validatedAt: new Date(), validatedById: adminId || null } });

    // adjust account: when validated, increase balance and locked (since guarantees retained)
    const account = await prisma.account.findUnique({ where: { userId: payment.userId } });
    const newBalance = (Number(account.balance) + Number(payment.amount)).toFixed(2);
    const newLocked = (Number(account.locked) + Number(payment.amount)).toFixed(2);
    await prisma.account.update({ where: { id: account.id }, data: { balance: newBalance, locked: newLocked } });

    await prisma.transaction.create({
      data: {
        userId: payment.userId,
        paymentId: payment.id,
        auctionId: payment.auctionId || null,
        accountId: account.id,
        type: 'DEPOSIT_GUARANTEE',
        direction: 'DEBIT',
        amount: payment.amount.toString(),
        note: 'Garantía validada y retenida'
      }
    });

    return res.json({ ok: true });
  } else if (action === 'reject') {
    await prisma.payment.update({ where: { id }, data: { status: 'REJECTED', validatedAt: new Date(), validatedById: adminId || null } });
    return res.json({ ok: true });
  } else {
    return res.status(400).json({ error: 'Invalid action' });
  }
}

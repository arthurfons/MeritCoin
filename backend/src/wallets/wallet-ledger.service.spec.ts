import { WalletTxType } from '@prisma/client';
import { WalletLedgerService } from './wallet-ledger.service';

describe('WalletLedgerService', () => {
  it('atualiza saldo e registra transacao', async () => {
    const tx = {
      studentProfile: { update: jest.fn().mockResolvedValue({ balance: 70 }) },
      walletTransaction: { create: jest.fn() },
    };
    const s = await new WalletLedgerService().applyToStudent(tx as never, {
      studentId: 's1',
      amount: -30,
      type: WalletTxType.REDEMPTION,
      description: 'Resgate: X',
    });
    expect(s.balance).toBe(70);
    expect(tx.studentProfile.update).toHaveBeenCalledWith({
      where: { id: 's1' },
      data: { balance: { increment: -30 } },
    });
    expect(tx.walletTransaction.create.mock.calls[0][0].data).toMatchObject({
      amount: -30,
      balanceAfter: 70,
      studentId: 's1',
    });
  });
});

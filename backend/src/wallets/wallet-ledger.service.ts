import { Injectable } from '@nestjs/common';
import { Prisma, WalletTxType } from '@prisma/client';

export interface StudentLedgerEntry {
  studentId: string;
  /** Positivo credita, negativo debita. */
  amount: number;
  type: WalletTxType;
  description: string;
  redemptionId?: string;
}

/**
 * GRASP - Information Expert / Pure Fabrication.
 * Unico ponto que sabe atualizar o saldo do aluno e registrar a
 * WalletTransaction correspondente (antes duplicado em Missions e Rewards).
 * Deve ser chamado dentro de uma transacao Prisma.
 */
@Injectable()
export class WalletLedgerService {
  async applyToStudent(
    tx: Prisma.TransactionClient,
    entry: StudentLedgerEntry,
  ) {
    const student = await tx.studentProfile.update({
      where: { id: entry.studentId },
      data: { balance: { increment: entry.amount } },
    });
    await tx.walletTransaction.create({
      data: {
        type: entry.type,
        amount: entry.amount,
        balanceAfter: student.balance,
        description: entry.description,
        studentId: entry.studentId,
        redemptionId: entry.redemptionId,
      },
    });
    return student;
  }
}

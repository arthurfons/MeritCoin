/**
 * GRASP - Information Expert / High Cohesion.
 * Conhece o conteudo (HTML) dos e-mails do dominio, tirando markup das
 * regras de negocio de Wallets/Rewards. Valores dinamicos sao escapados.
 */
export function escapeHtml(value: unknown): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function coinsReceivedEmail(p: {
  teacherName: string;
  amount: number;
  message: string;
  balance: number;
}): string {
  return `
    <h2>Reconhecimento recebido</h2>
    <p><strong>Professor:</strong> ${escapeHtml(p.teacherName)}</p>
    <p><strong>Quantidade:</strong> ${escapeHtml(p.amount)}</p>
    <p><strong>Motivo:</strong> ${escapeHtml(p.message)}</p>
    <p><strong>Seu saldo atual:</strong> ${escapeHtml(p.balance)}</p>
  `;
}

export function redemptionStudentEmail(p: {
  rewardTitle: string;
  costCoins: number;
  couponCode: string;
}): string {
  return `
    <h2>Resgate confirmado</h2>
    <p><strong>Vantagem:</strong> ${escapeHtml(p.rewardTitle)}</p>
    <p><strong>Custo:</strong> ${escapeHtml(p.costCoins)} moedas</p>
    <p><strong>Cupom:</strong> <code>${escapeHtml(p.couponCode)}</code></p>
    <p>Apresente este codigo na troca presencial.</p>
  `;
}

export function redemptionCompanyEmail(p: {
  rewardTitle: string;
  studentName: string;
  couponCode: string;
}): string {
  return `
    <h2>Resgate pendente de conferencia</h2>
    <p><strong>Vantagem:</strong> ${escapeHtml(p.rewardTitle)}</p>
    <p><strong>Aluno:</strong> ${escapeHtml(p.studentName)}</p>
    <p><strong>Cupom:</strong> <code>${escapeHtml(p.couponCode)}</code></p>
  `;
}

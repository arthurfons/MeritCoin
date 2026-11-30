import { coinsReceivedEmail, escapeHtml } from './email-templates';

describe('email-templates', () => {
  it('escapa HTML', () => {
    expect(escapeHtml('<b>"x"</b>')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
  });
  it('nao injeta markup do motivo', () => {
    const html = coinsReceivedEmail({
      teacherName: 'Ana',
      amount: 5,
      message: '<script>alert(1)</script>',
      balance: 10,
    });
    expect(html).not.toContain('<script>');
  });
});

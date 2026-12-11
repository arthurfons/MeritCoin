# Apresentação Lab05S01 — roteiro

Cerca de 6 minutos. Os diagramas estão em [diagramas/](diagramas/). O texto de defesa está em [SELECAO-E-GRASP.md](SELECAO-E-GRASP.md).

## Roteiro

1. A Release 02 já credita 1.000 moedas e já resgata vantagem. A Release 03 não troca a stack. Escolhemos duas evoluções que o próprio código já deixa frouxas.
2. **Configuração.** Abrir `semester-credit.service.ts` e mostrar o `1000` escrito três vezes. Problema: carteira, resgate e limites não podem cada um ter o seu número. GRASP: `ConfiguracaoSistema` é Pure Fabrication e Controller; os outros módulos só consultam (Indirection). A instância única é o provider do Nest no `AppModule`, não um `getInstance()` à parte. Mostrar `estados-configuracao` (Rascunho, Vigente, Histórica) e `visao-geral-configuracao`. Frase de fechamento: publicação inválida ou feita por quem não é ADMIN não troca o valor que o crédito já lê.
3. **Resgate.** Abrir `confirmCoupon`: um `if` recusa tudo que não é `ATIVO`. O enunciado pede cinco situações e proíbe voltar de confirmado para solicitado. GRASP: Polymorphism — cada estado implementa confirmar, cancelar e expirar. O GoF correspondente é State. Mostrar `estados-resgate` e `visao-geral-resgate`. Frase de fechamento: cancelar devolve moeda; expirar não devolve; confirmar fora do prazo expira.
4. As duas se encontram no prazo do cupom, que a configuração publica e o resgate só lê.
5. Esta sprint é desenho. A demo ao vivo, se pedirem sistema, é a Release 02. Implementação fica para a próxima sprint.

## Prompt de slides

```
Crie apresentação acadêmica (8-10 slides) para Lab05S01 do MeritCoin (PUC Minas, Projeto de Software, Release 03).

Contexto: sistema de moeda estudantil já entregue (NestJS, Prisma, PostgreSQL, React). Lab04 aplicou GRASP em SemesterCreditService, generateCouponCode e MailNotifierService. Esta sprint só analisa. Não há código novo.

Funcionalidades: (1) configurações centralizadas — Pure Fabrication, Controller, High Cohesion, Indirection; instância única via provider Nest; estados Rascunho, Vigente, Histórica; (2) ciclo de vida do resgate — Polymorphism e Information Expert; GoF State; estados Solicitado, Aguardando utilização, Confirmado, Cancelado, Expirado. Confirmado não volta a Solicitado. Cancelar estorna; expirar não estorna.

Inclua: capa; por que estas duas; problema do 1000 hardcoded; GRASP da configuração; estados da versão; problema do if em confirmCoupon; GRASP do resgate; estados do resgate; visão geral de um dos fluxos; o que fica para a próxima sprint.

Visual: preto, branco, cinza e roxo #800080. Texto curto. 6 minutos. Notas do apresentador em português.
```

# Lab05S01 — Problema, responsabilidades e GRASP

Release 03 do MeritCoin. Duas funcionalidades, escolhidas porque cada uma corrige um ponto que o código da Release 02 já deixa exposto. Esta sprint descreve o desenho. Não muda API, Prisma nem tela.

## Escolha

| Enunciado | Funcionalidade | Problema de projeto | GRASP que distribui a responsabilidade | GoF previsto na implementação |
|-----------|----------------|---------------------|----------------------------------------|-------------------------------|
| 2.1 | Configurações centralizadas | Vários módulos precisam dos mesmos parâmetros e não podem cada um guardar a sua cópia | Pure Fabrication, Controller, High Cohesion, Indirection | Singleton, realizado pelo provider único do Nest |
| 2.3 | Ciclo de vida do resgate | Cada situação do resgate tem regra e efeito próprios; um `if` por status concentra isso num serviço só | Polymorphism, Information Expert, Controller, High Cohesion, Protected Variations | State |

Ficam de fora nesta sprint: políticas de benefício (2.2), tipos de cupom (2.4), benefícios combináveis (2.5) e estorno por comando (2.6). O item 3.1 pede duas. Se a Release 03 exigir a terceira, a candidata seguinte é a 2.2: `Reward` hoje só tem `costCoins`, sem regra de cálculo própria.

As duas escolhidas se encontram num ponto: o prazo que expira o cupom é parâmetro da configuração, não constante do resgate.

---

## 1. Configurações centralizadas (2.1)

### Problema

`SemesterCreditService` grava `amount: 1000` em três pontos da mesma transação (`semester-credit.service.ts`). O enunciado trata esse número como configuração (moedas do professor por semestre), junto com o prazo do cupom e os limites de benefício. Nenhum dos outros existe no modelo. `Redemption` não tem `expiraEm`.

Se carteira, resgate e missões passarem a ler cada um o seu literal, uma alteração de semestre muda um módulo e esquece o outro. O problema é de instância e de dono: falta um componente compartilhado, com uma cópia vigente, que todos consultam e que só um papel atualiza.

### Responsabilidades

| Responsabilidade | Quem |
|------------------|------|
| Guardar a versão vigente e o histórico | `ConfiguracaoSistema` |
| Consultar moedas por semestre, prazo do cupom e limites | `ConfiguracaoSistema` |
| Validar a publicação (números positivos) | `ConfiguracaoSistema` |
| Receber a atualização e recusar quem não é ADMIN | `ConfiguracaoController`, com o `@Roles(Role.ADMIN)` já usado no projeto |
| Creditar o professor com o valor vigente, uma vez por semestre | `SemesterCreditService` (deixa de conhecer o 1000) |
| Gravar `expiraEm` do cupom com o prazo vigente | `ResgateService` |
| Autenticar o administrador | `AuthModule` / JWT já existentes |

`ConfiguracaoSistema` não é aluno, professor nem vantagem. É uma Pure Fabrication: existe para os parâmetros terem um expert só.

### GRASP

**Pure Fabrication.** O conceito do domínio é "o sistema tem parâmetros". A classe não representa um ator do caso de uso. Fabricá-la evita empurrar `moedasPorSemestre` para `TeacherProfile` ou para `WalletsService`, que já têm outro motivo para mudar.

**Controller.** A publicação é um evento de sistema ("administrador altera as configurações"). `ConfiguracaoController` recebe esse evento. A regra não entra no controller de carteira nem no de recompensa. Consulta e atualização ficam no mesmo componente, como o enunciado pede, e a atualização respeita o RBAC que o projeto já tem (`Role.ADMIN`).

**High Cohesion.** Moedas do semestre, prazo do cupom e limites mudam pelo mesmo motivo: política global da instituição. Ficam juntos. `SemesterCreditService` continua coeso no que o Lab04S03 isolou — aplicar o crédito do semestre — e para de ser o dono do número.

**Indirection.** Carteira e resgate dependem da consulta, não um do outro e não do literal. É o mesmo movimento do `MailNotifierService` no Lab04S03: um ponto estável no meio, para o consumidor não conhecer o canal.

**Protected Variations**, como efeito da indireção. Trocar o armazenamento (constante, linha no Postgres, cache) não muda `SemesterCreditService` nem `ResgateService`, desde que `consultar()` devolva a versão vigente.

### Instância única (GoF Singleton, do jeito que o Nest já trabalha)

O desafio do enunciado é impedir duas instâncias com valores diferentes. No MeritCoin isso não vira `getInstance()` manual. Um singleton manual brigaria com o container e com o teste, que precisa substituir o provider.

A realização é: um `@Injectable()` registrado uma vez num `ConfigModule` importado por `AppModule`. O escopo padrão do Nest é uma instância por processo. `SemesterCreditService` e `ResgateService` recebem essa instância no construtor. Nenhum módulo dá `new`. Há uma versão **Vigente** por vez; a anterior vira **Histórica** e deixa de ser lida pelo crédito e pelo cupom. O diagrama de estados é o ciclo dessa versão, não um segundo singleton.

### Integração com o que já existe

- Leitura futura em `backend/src/wallets/semester-credit.service.ts`, no lugar dos três `1000`.
- O prazo novo entra na emissão do resgate, não num campo solto de `Reward`.
- Permissão de escrita reusa `RolesGuard` e `Role.ADMIN`. Professor, aluno e empresa consultam; não publicam.
- Valor vigente inicial: **1.000 moedas por semestre**, para o comportamento atual continuar igual no dia em que o código mudar. Prazo inicial proposto: **30 dias**. Esse prazo não existe hoje; é parâmetro novo, não uma regra que o sistema já aplique.

### Regras fechadas para a implementação

- Publicar com `moedasPorSemestre <= 0` ou `prazoValidadeCupomDias <= 0` não troca a vigente.
- Quem não é ADMIN recebe recusa e a vigente permanece.
- Módulo nenhum cacheia o número por conta própria além do que já gravou na transação daquele momento (o crédito do semestre e o `expiraEm` do cupom ficam congelados na operação; uma publicação posterior não reescreve o passado).

---

## 2. Ciclo de vida do resgate (2.3)

### Problema

O enunciado exige situações com transição proibida: um resgate confirmado não volta a solicitado. O código faz o contrário de um ciclo. `redeem()` cria o `Redemption` já em `CouponStatus.ATIVO`, debita e gera o cupom na mesma transação. `confirmCoupon()` tem um único desvio: se o status não é `ATIVO`, recusa com "já utilizado ou cancelado". `CANCELADO` está no enum `CouponStatus` e nenhum método grava esse valor. Não há expiração.

Acrescentar solicitado, aguardando, confirmado, cancelado e expirado dentro de `RewardsService` alonga esse `if`. Cada estado novo mexe no mesmo método, e o serviço já cadastra vantagem, resgata e lista. O problema é de responsabilidade: o comportamento de cada situação precisa morar na situação, não num condicional central.

### Responsabilidades

| Responsabilidade | Quem |
|------------------|------|
| Receber solicitar, emitir, confirmar, cancelar e expirar | `ResgateService` (Controller do caso de uso) |
| Dizer se o evento é legal a partir do estado atual e executar o efeito | o estado concreto (`Solicitado`, `AguardandoUtilizacao`, `Confirmado`, `Cancelado`, `Expirado`) |
| Conhecer custo, saldo e código daquele resgate | o `Resgate`, expert dos seus dados |
| Gerar o código | `generateCouponCode()` (já extraído no Lab04S03) |
| Avisar aluno e empresa | `MailNotifierService` |
| Manter o catálogo da vantagem (foto, descrição, custo, ativar) | `RewardsService`, que deixa de ser o dono do ciclo |
| Entrada HTTP | `RewardsController` delega o ciclo ao `ResgateService` |

### GRASP

**Polymorphism.** Os cinco estados implementam as mesmas operações (`emitirCupom`, `confirmar`, `cancelar`, `expirar`). `Solicitado.emitirCupom` debita e avança. `Confirmado.confirmar` rejeita. `AguardandoUtilizacao.confirmar` registra o uso. O cliente chama a operação no estado atual e não inspeciona o enum. É a resposta direta ao desafio: a regra nova é uma classe nova, não um ramo novo no serviço.

**Information Expert.** Quem sabe se a transição cabe é quem tem o status, o `expiraEm` e o dono da vantagem. Esse conhecimento fica no resgate e no seu estado. `RewardsService` não é expert do ciclo; ele é expert do cadastro da vantagem.

**Controller.** `ResgateService` é o controlador dos eventos do caso de uso (o aluno solicita, a empresa confirma, o prazo dispara a expiração). Ele não contém a tabela de transições. Localiza o resgate e encaminha ao estado. A checagem de papel continua no controller HTTP, como hoje: aluno em `redeem`, empresa em `confirm`.

**High Cohesion.** Catálogo e ciclo mudam por motivos diferentes. Separar `ResgateService` de `RewardsService` evita o serviço que hoje faz os dois (`rewards.service.ts`, `redeem` e `confirmCoupon`).

**Protected Variations.** Incluir um estado (por exemplo uma contestação, se um dia existir) não altera quem chama `confirmar()`. O ponto estável é a interface do estado.

O GoF que realiza esse Polymorphism é o **State**. Cada classe de estado é o estado do diagrama. Não é Strategy: aqui o estado troca ao longo da vida do mesmo resgate e a transição é a regra. Strategy serviria à funcionalidade 2.2, que não foi a escolhida.

### Transições fechadas

| De | Evento | Condição | Efeito | Para |
|----|--------|----------|--------|------|
| — | solicitar | aluno autenticado e vantagem ativa | abre o resgate, sem débito | Solicitado |
| Solicitado | emitirCupom | saldo ≥ custo | debita, gera código, `expiraEm = agora + prazo vigente`, e-mails | Aguardando utilização |
| Solicitado | cancelar | saldo insuficiente ou desistência antes do cupom | nada a estornar | Cancelado |
| Aguardando utilização | confirmar | empresa dona da vantagem e `agora < expiraEm` | grava `usedAt` | Confirmado |
| Aguardando utilização | confirmar | prazo já vencido | não confirma | Expirado |
| Aguardando utilização | cancelar | aluno dono ou ADMIN | estorna as moedas e invalida o cupom | Cancelado |
| Aguardando utilização | expirar | `agora >= expiraEm` | invalida o cupom | Expirado |
| Confirmado, Cancelado, Expirado | qualquer um dos eventos acima | — | rejeita | permanece |

Decisões de negócio usadas nos diagramas, porque o enunciado não as fixa:

- **Cancelar** depois do cupom devolve as moedas. O aluno não ficou com o benefício.
- **Expirar** não devolve. O cupom foi emitido e o prazo da configuração venceu. O `WalletTransaction` original permanece; expirar não apaga histórico.
- A empresa não cancela. Ela confirma. Cancelamento é do aluno dono ou do ADMIN.
- Confirmar não atravessa o prazo. Se o job ainda não expirou e a empresa confirma tarde, a própria confirmação leva a Expirado.

### Integração com o que já existe

- Ponto de partida: `RewardsService.redeem` e `RewardsService.confirmCoupon`.
- O enum atual `ATIVO | UTILIZADO | CANCELADO` não cobre o ciclo. Na implementação, `ATIVO` corresponde a Aguardando utilização (cupom já emitido) e `UTILIZADO` a Confirmado. Solicitado e Expirado não têm equivalente hoje.
- E-mail da transição para Aguardando utilização reusa `MailNotifierService`, que já isola SMTP e notificação.
- O código do cupom reusa `coupon-code.ts`.
- O prazo lido na emissão vem da `ConfiguracaoSistema` da funcionalidade 2.1. Sem ela, `expiraEm` voltaria a ser literal dentro do resgate — o problema que a 2.1 existe para evitar.
- `RewardsController` (`POST /rewards/:id/redeem` e `POST /redemptions/confirm`) continua a porta HTTP. A mudança é para quem ele delega o ciclo.

---

## O que esta sprint não faz

Não há migration, não há endpoint novo e a demo em aula continua sendo a Release 02: o professor recebe 1.000, o aluno resgata e a empresa confirma um cupom que nasce `ATIVO`. Os diagramas mostram o alvo. O código mostra o ponto de partida.

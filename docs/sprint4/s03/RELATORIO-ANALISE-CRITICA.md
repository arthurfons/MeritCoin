# Relatório de Análise Crítica — Lab04S03

## 1. Identificação

| Campo | Valor |
|-------|-------|
| Disciplina | Projeto de Software · Lab04S03 |
| Nosso projeto | [MeritCoin](https://github.com/arthurfons/MeritCoin) |
| Projeto analisado | Sistema de Moeda Estudantil — Bernardo Augusto Pereira, Bruno Kenji Fantucci, João Gabriel e Murilo Duarte Moura |
| Repositório | https://github.com/BernardoApl/Sistema-de-Moeda-Estudantil |
| Commit lido | `be215e0` (`Completa relatório de avaliação e refatorações GRASP`, branch `main`, 30/11/2026) |
| Data da análise | 01/12/2026, por volta das 16:46 (horário de Brasília) |

Esta é a segunda leitura. A primeira, em 24/11/2026, usou o commit `8a4eca7`. Entre as duas, o código de `Entrega Sprint 3/sistema` não mudou. Mudaram o README (`e1b3b38`, 24/11/2026) e o relatório Lab04S03 do próprio grupo (`be215e0`, 30/11/2026), que avalia outro repositório Java. A suíte local foi executada de novo neste commit. PostgreSQL e SMTP reais não foram inspecionados por dentro; o site publicado foi exercitado pelo navegador HTTP.

## 2. Arquitetura e tecnologias utilizadas

A aplicação é um monólito Python com Flask 3.1.3. Não há frontend separado: as telas são templates Jinja (`templates/`) e um CSS em `static/style.css`.

A fábrica `create_app` em `app.py` registra rotas (`controllers.py`), comandos de linha de comando (`commands.py`) e, na ausência de `DATABASE_URL`, cria o esquema SQLite. As regras de saldo, cadastro, resgate e cupom ficam em `services.py`. O acesso a dados fica em `models.py` (`ContaDAO`, `VantagemDAO`, `extrato`). Há um adaptador `postgres_db.py` quando `DATABASE_URL` ou `POSTGRES_URL_NON_POOLING` está definido. O arquivo `vercel.json` aponta a função Flask para a Vercel.

A autenticação é sessão de cookie (`HttpOnly`, `SameSite=Lax`) com senha em hash do Werkzeug e um token CSRF guardado na sessão. Os perfis são `aluno`, `professor` e `empresa`, todos na mesma tabela `contas`, discriminados pela coluna `perfil`.

O desenho é MVC de um projeto pequeno e dá para achar cada fluxo. O ponto fraco é a coesão de `services.py`: validação de documento, crédito semestral, transferência, vantagem, resgate e o `INSERT` da caixa de notificações moram na mesma unidade.

## 3. Organização do GitHub

O histórico consultado tem 18 commits, todos de `BernardoApl`, entre 06/10/2026 e 30/11/2026. O README lista quatro integrantes, mas o GitHub não mostra autoria dos demais. As mensagens são curtas (`Feat .md`, `feat readme`, `NEW: Diagramas sprint 1`). Não há pull requests no repositório: o código entra direto em `main`. Há um merge de `origin/main` em 16/11/2026. Os dois commits posteriores a 24/11/2026 só alteram `README.md` e `Lab04S03/relatorio.md`. Nesse relatório, o grupo ainda registra que o pull request da avaliação deles não foi aberto (HTTP 403).

A documentação acadêmica está versionada e separada por entrega (`Entrega Sprint 1` a `3`, `Lab04S01` a `Lab04S03`), com fontes PlantUML ao lado dos SVG. O `.gitignore` cobre `__pycache__`, `.venv`, `.env` e `*.sqlite3`. Não há `node_modules` nem banco de dados commitado.

Os nomes de pasta com espaço (`Entrega Sprint 3`) obrigam aspas em todo comando. O código executável existe em duas cópias, `Entrega Sprint 2/sistema` e `Entrega Sprint 3/sistema`. Quem abre a pasta errada lê uma versão anterior. O PDF `Apresentacao Projeto de software.pdf` fica na raiz, fora da pasta da entrega correspondente.

## 4. Dificuldade de configuração (README)

O README da raiz, no commit `be215e0`, explica o objetivo, a senha de demonstração e os três perfis. Há uma seção Windows (PowerShell, `.\.venv\Scripts\python.exe`) e uma seção Linux (`python3 -m venv`, `./.venv/bin/python`), com o aviso de instalar `python3-venv` em Debian ou Ubuntu. Na leitura de 24/11/2026 esse caminho de Linux ainda não existia, e `python3 -m venv` falhou nesta máquina até o pacote `python3.12-venv` ser instalado. O texto novo cobre esse passo.

Seguindo a seção Linux no commit `be215e0`, a partir de `Entrega Sprint 3/sistema`:

1. `pip install -r requirements.txt` concluiu (Flask 3.1.3 e `psycopg`).
2. `python -m unittest discover -s tests -q` executou **26 testes, todos aprovados**, em cerca de 7 segundos.

O endereço publicado, https://sistema-de-moeda-estudantil-sistema.vercel.app/, em 01/12/2026 por volta das 16:46 (horário de Brasília):

- `GET /` respondeu **HTTP 302** para `/login`.
- `GET /login` respondeu **HTTP 200**, com o formulário em português e o token CSRF.
- `POST /login` com `aluno@demo.local` e `Demo12345!` respondeu **HTTP 302** para `/` e gravou a sessão.
- `GET /` já autenticado respondeu **HTTP 200**: “Olá, Aluno Demo”, saldo de 150 moedas, duas vantagens da Cantina Demo e um recebimento de 150 moedas datado de 17/11/2026.

O rodapé dessa página publicada ainda diz “Ambiente local de demonstração”. A tabela de entregas do README e o `Lab04S02/README.md` continuam dizendo que a mesma URL devolveu HTTP 500 em 24/11/2026 e que o PostgreSQL não foi testado. O código não mudou desde então; o que mudou foi o serviço no ar. SMTP e o comando `enviar-emails` não foram executados contra um servidor real.

## 5. Erros e omissões nos diagramas

- `Lab04S01/diagramas/IOD01-visao-geral.puml` começa com `@startdot`: é um grafo Graphviz. Os quadros `ref` são tabelas HTML de nó, e os losangos são nós `diamond`. O README dessa entrega cita a seção 17.10 da UML 2.5.1 (visão geral de interação). O desenho comunica a navegação, mas não é essa notação.
- `Lab04S02/implantacao.puml` mostra a função Flask na Vercel ligada só a PostgreSQL. O caminho que o README sobe na máquina local é SQLite, e esse nó não aparece. O diagrama se apresenta como topologia prevista. Em 01/12/2026 a URL publicada serviu a aplicação e o login de demonstração, então o nó da função web corresponde a um serviço que responde. O texto de `Lab04S02/README.md` ainda descreve o HTTP 500 de 24/11/2026. Esta análise não abriu o banco da Vercel, então não confirma que o nó PostgreSQL é o que guardou o saldo de 150 moedas.
- Nenhum diagrama de sequência cobre `POST /cupons/<id>/utilizar` (`controllers.marcar_cupom` e `services.utilizar_cupom`). O fluxo existe, tem teste (`test_cupom_usado_apenas_pela_empresa_dona`) e não está em SD08 nem na visão geral.

Os dez diagramas de sequência (SD01–SD10) acompanham os fluxos que o README de Lab04S01 descreve: sessão, CSRF, crédito de 1.000 moedas só na primeira inserção do semestre, e as duas notificações do resgate em sequência. SD08 bate com `resgatar`: as duas gravações de aviso são sequenciais, não paralelas.

## 6. Alinhamento modelo × implementação

| Modelo | Código | Leitura |
|--------|--------|---------|
| `Aluno`, `Professor` e `EmpresaParceira` herdam `ContaAcesso` (`Entrega Sprint 1/diagramas/02_classes.puml`) | Uma tabela `contas` com `perfil` e `ContaDAO` | O próprio diagrama avisa que não há classe Python por entidade. A herança é conceitual. |
| `CreditoSemestral.valor = 1000`, único por professor e semestre | `creditos` com `CHECK(valor = 1000)` e `UNIQUE(professor_id, semestre)` | Alinhado. `creditar_semestre` omite a coluna `valor` e usa o `DEFAULT 1000`. |
| `Vantagem.fotoUrl` | `salvar_vantagem` exige URL `http://` ou `https://` | Alinhado: a foto é um endereço, não um arquivo enviado. |
| `Notificacao.enviado` | coluna `enviado` com default 0; comando de e-mail marca o envio | Alinhado com SD10. O envio real depende de SMTP, que o grupo também registra como pendente. |
| Resgate gera um código e avisa aluno e empresa | `resgatar` grava o mesmo `secrets.token_hex(12)` nas duas notificações, na mesma transação | Alinhado com SD08. O teste de falha na notificação confirma o rollback. |
| Casos de uso até o resgate | `POST /cupons/<id>/utilizar` marca o cupom da empresa dona | Comportamento a mais, sem caso de uso nem sequência. |

## 7. Refatorações GRASP (PRs)

As três mudanças continuam válidas em `be215e0`: o código de `services.py` é o mesmo de `8a4eca7`, e `git apply --check` dos três patches passou sobre esse commit. Cada uma foi conferida com os 26 testes na leitura anterior. Os patches estão em `docs/sprint4/s03/patches/`. O detalhe antes/depois está em [GRASP.md](GRASP.md).

| # | Princípio | Onde | Patch |
|---|-----------|------|-------|
| 1 | Information Expert | `cupom.py` / `gerar_codigo_cupom` | [grasp-01-cupom.patch](patches/grasp-01-cupom.patch) |
| 2 | Information Expert | `credito.py` / semestre e 1.000 moedas | [grasp-02-credito.patch](patches/grasp-02-credito.patch) |
| 3 | Indirection | `Notificador` e a caixa `notificacoes` | [grasp-03-notificador.patch](patches/grasp-03-notificador.patch) |

A tentativa de abrir os pull requests no GitHub deles, a partir deste ambiente, recebeu HTTP 403 (`Resource not accessible by integration`) ao criar o fork. O enunciado pede a entrega por pull request, e os donos não precisam aceitar. Quem tiver uma conta GitHub com permissão de fork publica os três com:

```bash
git clone https://github.com/BernardoApl/Sistema-de-Moeda-Estudantil.git
cd Sistema-de-Moeda-Estudantil
gh repo fork --remote=true
# a partir da pasta que contém os três .patch
git checkout main
git checkout -b grasp-01-cupom
git apply grasp-01-cupom.patch && git add -A && git commit -m "Separa a geração do código de cupom (Information Expert)."
git push -u origin grasp-01-cupom
gh pr create --repo BernardoApl/Sistema-de-Moeda-Estudantil --base main --title "GRASP: Information Expert do código de cupom" --body "Ver descrição no commit."
```

Repita o bloco para `grasp-02-credito` e `grasp-03-notificador`, cada um a partir de `main`, para os três diffs ficarem independentes.

## 8. Conclusão

O grupo entregou um Flask pequeno, com 26 testes que passam e com diagramas de sequência próximos do código. O README agora leva ao sistema no Windows e no Linux. Em 01/12/2026 o site publicado autenticou o aluno de demonstração e mostrou saldo e extrato. A documentação de implantação ainda descreve o HTTP 500 medido em 24/11/2026.

Vale atualizar esse texto, registrar os quatro integrantes no histórico, tirar o código da cópia antiga da Sprint 2 do caminho de quem for executar, e incluir o uso do cupom na modelagem. As três refatorações só movem conhecimento que hoje está solto em `services.py`: o formato do cupom, a regra das 1.000 moedas e a gravação da notificação. Nenhuma delas muda o comportamento coberto pela suíte.

## Apêndice — Prompt de slides S03

```
Crie slides Lab04S03 MeritCoin: análise crítica de https://github.com/BernardoApl/Sistema-de-Moeda-Estudantil no commit be215e0 (Flask, 26 testes ok, site no ar em 01/12/2026 com login do aluno demo, README de implantação ainda cita HTTP 500, IOD em Graphviz, cupom sem diagrama) e 3 refactors GRASP (gerar_codigo_cupom, credito semestral, Notificador) com before/after. Visual sóbrio; 8 slides; tom acadêmico.
```

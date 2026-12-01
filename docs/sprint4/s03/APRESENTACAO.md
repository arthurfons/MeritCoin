# Apresentação Lab04S03

Projeto analisado: Sistema de Moeda Estudantil, https://github.com/BernardoApl/Sistema-de-Moeda-Estudantil, commit `be215e0` (releitura em 01/12/2026).

## Roteiro

1. Flask, templates, SQLite por padrão e PostgreSQL se houver `DATABASE_URL`. Sessão, hash de senha e CSRF. Perfis na mesma tabela `contas`.
2. O README agora tem Windows e Linux, inclusive o pacote `python3-venv`. Os 26 testes passaram de novo. Em 01/12/2026 o site publicado autenticou `aluno@demo.local` e mostrou 150 moedas. O `Lab04S02` ainda descreve o HTTP 500 de 24/11/2026.
3. Dezoito commits, um autor no GitHub, nenhum pull request. Duas cópias da pasta `sistema`. Os commits novos só mudam documentação.
4. A visão geral de interação é Graphviz (`@startdot`). O diagrama de implantação não mostra o SQLite que o README sobe. O uso do cupom (`POST /cupons/<id>/utilizar`) não tem sequência.
5. GRASP 1 — `gerar_codigo_cupom` tira `secrets.token_hex(12)` de dentro de `resgatar`.
6. GRASP 2 — `credito.py` passa a conhecer o semestre e as 1.000 moedas.
7. GRASP 3 — `Notificador` esconde o `INSERT` da caixa de notificações. Os testes de rollback continuam no mesmo ponto.
8. Os três patches estão em `patches/`. A publicação dos pull requests depende de um fork, que este ambiente não conseguiu criar (HTTP 403).

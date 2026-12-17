# Resposta a incidente — Folha Consignado

App local, sem servidor nem conta: incidente aqui é vazamento de dado de
funcionário, dependência comprometida ou demo adulterada.

## Cenários e resposta

1. **Segredo ou dado pessoal commitado:** revogar o segredo na origem,
   remover do histórico (filter-repo + force-push pela rota API), rodar
   Gitleaks/TruffleHog no histórico completo e registrar no changelog.
   Dado de funcionário nunca entra no repo — exemplo é fictício.
2. **Dependência comprometida (alerta Dependabot/Socket):** atualizar ou
   fixar versão limpa no lockfile, rodar a suíte completa e o CI, publicar
   nova release; se o pacote malicioso executou em máquina de usuário,
   orientar troca de senhas do DP e revisão da folha do mês.
3. **Demo Pages adulterada ou fora do ar:** uptime horário abre issue;
   redeploy pelo workflow Deploy Pages a partir da main; conferir CSP e
   hash do bundle no HTML servido.
4. **Vulnerabilidade reportada (PVR):** reproduzir, corrigir com teste de
   regressão, publicar e creditar quem reportou.
5. **Regra mudou (limite/rubrica):** atualizar `REGRAS` em
   `src/lib/core.ts` com fonte e nova validade, teste de fronteira e
   changelog — a interface declara regra vencida até lá.

## Pós-incidente

Registrar causa, impacto, correção e teste que impede repetição na
matriz de testes; achado novo vira classe de falha e guarda automatizada
na mesma passada.

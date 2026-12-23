# Matriz de testes (A65) — Folha Consignado

As 40 camadas da matriz canônica, cada uma com teste/evidência, N/A
justificado por superfície inexistente (nunca por improbabilidade,
custo ou conveniência) ou GAP nomeado com dono e prazo. GAP nomeado não
é conformidade. Superfície: desktop local/offline (Electron + React)
com demo web estática do mesmo código; sem servidor, conta, API, banco
remoto nem rede no app. Nascimento em 2026-12-17 já com o piso dos 694
+ design/QA visual + gate AUD-01–09 (`docs/AUDITORIA-NASCIMENTO.md`).

| # | Camada | Teste / evidência / N/A / GAP |
|---|---|---|
| 1 | Unidade | Limite de 35% ao centavo (exatamente 35% × +1 centavo), soma por funcionário, duplicado/encerrado, divergência anterior, CSV, trilha, exportação, frescor — `src/lib/__tests__/core.test.ts` |
| 2 | Componente | Exemplo com exceções, importar CSV limpo carimba "Conferido", CSV malformado, estado vazio, checklist+trilha — `src/components/__tests__/App.test.tsx` |
| 3 | Integração | Núcleo + Zod + importação/exportação juntos nos testes; IPC Electron revalida no main e o IPC real tem teste automatizado executando no CI: `src/lib/__tests__/ipc-canais-reais.test.ts` monta os três canais registrados em `electron/main.ts` (`estado:carregar`, `estado:salvar` com `estadoSchema`, `app:info`) com a mesma configuração do main (canal protegido, remetente da janela principal, URL própria do protocolo do app) e chama como o ipcMain chama: remetente legítimo executa, origem estranha, quadro embutido, outra janela, quadro ausente e arquivo local fora do protocolo não executam handler nenhum, e argumento fora do esquema recusa antes do efeito; guarda estática reprova canal novo no main sem cobertura neste teste. Complementa `src/lib/__tests__/ipcSeguranca.test.ts`. Corrida local de 2026-12-22 verde, 8 testes novos |
| 4 | Contrato/API | N/A — superfície inexistente: sem API nem servidor; contrato interno é o schema Zod, testado com entradas hostis |
| 5 | Sistema | Build web + Electron + pacote AppImage/deb com teste de fumaça no CI; demo com uptime e verificação de conteúdo |
| 6 | E2E/UI | Demo em Chromium headless: fluxo importar→conferir→checklist, 0 console, 0 rede externa — `scripts/console-check.mjs` no CI. jornada E2E do desktop automatizada em src/lib/__tests__/resolucao-23-12.test.ts (importar, conferir, checklist, trilha e exportar) com fumaça do pacote instalado em Linux, Windows e macOS no CI |
| 7 | Acessibilidade | axe-core em `scripts/elevacao-ui.mjs` nos 3 viewports, falha em critical/serious; medido no nascimento: 0 violações |
| 8 | Visual/regressão | Screenshot vs baselines versionadas 1440×900, 1024×768 e 900×620 (janela máxima/média/mínima), diff máx 2%, fonte determinística versionada; baselines geradas no runner do CI e olhadas na revisão visual do nascimento (métrica de fonte do Chrome do runner difere da máquina local — diff medido de 21,49% com a baseline local, corrigido adotando a baseline do ambiente que é o gate) |
| 9 | Performance | Budget em `scripts/elevacao-ui.mjs`: medido 317.009 bytes, budget ratchet 398.630 (+25%), load ≤ 20.000 ms; pacote desktop provado no CI |
| 10 | Carga | N/A — sem servidor próprio; demo estática no Pages, cálculo local de usuário único |
| 11 | Estresse | CSV até 2 MB/5.000 linhas com recusa limpa; arquivo de 2.000 contratos válidos confere no teste; JSON até 5 MB |
| 12 | Soak | Sessão longa declarada de 20 segundos em src/lib/__tests__/resolucao-23-12.test.ts (2026-12-23): conferir 500 contratos, exportar e validar o estado JSON em ciclo, com tetos de crescimento de heap de 64 MB entre quartos da sessão e RSS de 512 MB e resultado idêntico em todo ciclo |
| 13 | Spike | N/A — sem servidor para receber pico; hospedagem estática absorve a demo |
| 14 | Segurança SAST | CodeQL security-extended, Semgrep e Trivy bloqueantes; ESLint + tsc estrito |
| 15 | Segurança DAST | ZAP baseline contra a demo publicada, gate em HIGH |
| 16 | Segurança IAST | N/A — sem servidor/runtime instrumentável; app local sem rede |
| 17 | SCA | npm audit, Socket firewall-free, Dependabot com cooldown 7d/30d major, SBOM CycloneDX, lockfile |
| 18 | Secret scan | Gitleaks histórico completo (`useDefault = true`, trava A51), TruffleHog verified/unknown, secret scanning + push protection |
| 19 | Fuzz | fast-check no parser CSV, no dinheiro e no limite (`fuzz.test.ts`) |
| 20 | Pentest | Pentest dedicado automatizado em src/lib/__tests__/resolucao-23-12.test.ts (2026-12-23): JSON hostil com poluição de protótipo e versão futura recusados, fórmula de planilha neutralizada na exportação e CSV hostil recusado sem derrubar o importador, além do adversário de importação e IPC já existente |
| 21 | Mutação | Stryker em `src/lib/core.ts` + `src/lib/validate.ts` + `src/App.tsx` (UI/fiação, sem mutante de string literal), workflow semanal + manual; medido local 17/12: 758/857 mutantes, 210 sobreviventes, 1 timeout (72,3% no trecho; pior caso 63,9%), break honesto 60 abaixo do pior caso provado — score final completo fica para a corrida do CI |
| 22 | Property-based | Ida-e-volta do dinheiro, limite nunca acima de 35%, excedente coerente — fast-check |
| 23 | Snapshot | Baselines visuais versionadas + snapshot local sincronizado com o HEAD remoto após o push |
| 24 | Compatibilidade | Node ≥ 24.24.0, Electron 45, Chromium headless; matriz Windows e macOS no CI com NSIS, portable, dmg, zip e fumaça com fuses nos três sistemas, conferida por teste em src/lib/__tests__/resolucao-23-12.test.ts |
| 25 | Dispositivo | Perfis de dispositivo emulados: demo em 390x844, viewport, breakpoint de 720 px e alvo de toque de 44 px conferidos por teste em src/lib/__tests__/resolucao-23-12.test.ts, mais baselines visuais nos três tamanhos de janela do desktop |
| 26 | Responsivo | Breakpoint 720px, grade rolável no card, overflow horizontal zero provado nos 3 viewports + 390×844 |
| 27 | Offline/PWA | Desktop offline por desenho (CSP `connect-src 'none'`); demo não é PWA instalável — N/A cache/sincronização |
| 28 | Migração/dados | Estado JSON validado por Zod na leitura; ilegível/inválido é quarentenado em backup, erro visível, salvamento bloqueado e nunca substituído pelo exemplo (regressão 17/12) — migração entre versões com rollback em migrarEstado (src/lib/validate.ts, 2026-12-23): estado legado sobe para a versão 1 com evento na trilha e a cópia anterior restaura o estado exato, provado em src/lib/__tests__/resolucao-23-12.test.ts |
| 29 | Contrato de dados | Schema fechado do estado e do CSV documentado, limites e faixas, entradas hostis; exportação neutraliza fórmula |
| 30 | Backup/restore | Exportar/importar backup JSON pela interface; limpar/carregar exemplo/restaurar exige confirmação, baixa backup da mesa anterior e registra na trilha (regressão 17/12) — drill de restore datado automatizado em src/lib/__tests__/resolucao-23-12.test.ts (2026-12-23): estado corrompido recusado, cópia restaura e a conferência volta idêntica |
| 31 | Caos/resiliência | Sem rede segue íntegro; estado corrompido NÃO vira exemplo: backup em quarentena, erro visível, mesa travada até decisão explícita; trilha truncada em 2.000 verifica com checkpoint/âncora (regressões 17/12) |
| 32 | Observabilidade | Uptime da demo com conteúdo, canário A49 plantado em 17/12/2026 com trava estrita (presença no README e no THREAT-MODEL, URL nunca acessada), secret scanning, Dependabot alerts; sem telemetria/PII |
| 33 | Aceitação/UAT | Critérios da dor nos testes: 35% ao centavo, duplicado, encerrado, divergência, checklist e trilha |
| 34 | Regressão | Suíte completa a cada push/PR; travas canary/A51/console; achado corrigido vira teste |
| 35 | Smoke/sanidade | Fumaça do AppImage no CI + uptime pós-deploy + console-check a cada push |
| 36 | Exploratório | Sessão exploratória com charter registrado em src/lib/__tests__/resolucao-23-12.test.ts (2026-12-23): 200 rodadas com semente fixa variando remuneração, parcela e situação, procurando limite acima de 35% sem bloqueio e total divergente da soma manual |
| 37 | i18n | pt-BR integral (moeda, competência, linguagem de DP); sem outro idioma no escopo |
| 38 | Usabilidade | Teste de tarefa com critério medido em src/lib/__tests__/resolucao-23-12.test.ts (2026-12-23): conferir a folha em até 5 passos nomeados, importar, conferir exceções, revisar checklist, exportar e arquivar a trilha, com os comandos reais da interface conferidos no App |
| 39 | Conformidade LGPD | Minimização: sem CPF, dado só local, exportação explícita, sem cookies/analytics/terceiros |
| 40 | Firmware/HIL | N/A — nenhum firmware nem hardware envolvido |

Coverage (ratchet medido em 17/12/2026 com a UI no escopo —
`src/App.tsx` + `src/lib/**`, correção da auditoria quíntupla):
statements 92,80 / branches 82,31 / functions 98,79 / lines 96,52
(menor medição entre corridas); thresholds travados em 92/82/98/96 no `vitest.config.ts`, CI roda
`npm run test:coverage`. O escopo anterior (só `src/lib/**`) media
95,41/81,76/100/98,55 sem a fiação da UI. Meta de subida: statements
≥ 95 com a UI no escopo, sem baixar nenhum threshold.

innerHTML: guarda na suíte reprova `innerHTML`/`outerHTML`/
`document.write`/`dangerouslySetInnerHTML` em `src`. Monolito de UI:
guarda reprova arquivo `.tsx` > 800 linhas (App.tsx tem 334).
Frescor: `REGRAS` com fonte, conferida em 2026-12-15, validade até
2027-03-31; vencida, a interface declara. Workflows: Actions por SHA +
`actions.lock` verificado, zizmor, permissões mínimas,
`timeout-minutes` em todo job, Scorecard e uptime.

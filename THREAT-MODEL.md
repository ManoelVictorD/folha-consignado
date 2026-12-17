# Threat Model — Folha Consignado

Superfície: desktop local/offline (Electron + React) com demo web
estática do mesmo código no GitHub Pages. Sem servidor, conta, API, banco
remoto nem rede no app. O dado sensível é contrato de consignado e
remuneração de funcionário — dado pessoal e financeiro que só existe na
máquina do DP. Baseline aplicada: seção 1 + seção 3 (Desktop, D1–D5) de
`seguranca-baseline-projetos.md` v2.30 (A1–A106).

## Superfícies e mitigações

| Superfície | Ameaça | Mitigação |
|---|---|---|
| CSV importado | Arquivo malformado/hostil trava ou injeta fórmula | Teto de 2 MB e 5.000 linhas, campo ≤ 200, byte nulo recusado, parser com aspas, validação por linha, fórmula recusada na parcela |
| Exportação CSV | Injeção de fórmula na planilha de quem abre | Célula começando com `= + - @` ganha apóstrofo (`neutralizarFormula`), aspas escapadas |
| Nome de funcionário | XSS via nome no arquivo | React escapa por construção; guarda reprova `innerHTML` em `src`; CSP `default-src 'none'` |
| Estado local | Renderer comprometido grava estado inválido | Zod revalida no main do Electron; escrita atômica 0600; teto de 64 MB |
| Electron | Navegação/janela nova para site externo | `will-navigate` barrado, `setWindowOpenHandler` só abre o repo oficial, sandbox + contextIsolation, sem nodeIntegration |
| Demo Pages | Framing, script de terceiro, vazamento por rede | CSP via meta com `connect-src 'none'`, frame-buster, zero requisição externa provado no console-check |
| Cadeia de suprimentos | Dependência/Action comprometida | Lockfile, Actions por SHA + `actions.lock`, Dependabot com cooldown, Socket firewall-free, npm audit, Trivy, SBOM CycloneDX |
| Segredo no repo | Token commitado | Gitleaks histórico completo com `[extend] useDefault = true` (trava A51), TruffleHog `--results=verified,unknown`, secret scanning + push protection |
| Trilha de auditoria | Adulteração silenciosa do registro | Cadeia de hash por evento com verificação de integridade na interface e no relatório |

## A57–A64 — cobertura por catálogo e superfícies

- **A57 (minimização/LGPD):** sem CPF no formato de importação (matrícula
  interna basta), sem conta, sem telemetria; exemplo 100% fictício e
  rotulado. Exportação só por ação explícita do usuário.
- **A58 (entrada hostil):** CSV e JSON importados tratados como hostis —
  limites, schema fechado, fuzz com fast-check no parser e no cálculo.
- **A59 (injeção):** fórmula de planilha neutralizada na exportação e
  recusada na importação; sem `innerHTML`, sem `eval`, CSP fechada.
- **A60 (autenticação/sessão):** N/A por superfície inexistente — não há
  conta nem sessão; o controle é o sistema operacional da máquina do DP.
- **A61 (plataforma):** pacote Linux AppImage/deb provado no CI com teste
  de fumaça; Windows/macOS sem binário oficial nesta versão (GAP nomeado
  na matriz), demo web cobre o uso imediato.
- **A62 (atualização):** sem auto-update silencioso; Dependabot propõe,
  CI bloqueia, release é manual e versionada.
- **A63 (privacidade por desenho):** `connect-src 'none'`, nenhum
  terceiro, nenhum cookie; uptime da demo só faz GET público.
- **A64 (resiliência):** estado ausente abre o exemplo fictício; estado
  corrompido/inválido nunca é substituído pelo exemplo nem sobrescrito:
  backup em quarentena (chave local na web, cópia datada no Electron),
  erro visível e salvamento bloqueado até decisão explícita. Limpar,
  carregar exemplo e restaurar backup exigem confirmação, baixam backup
  da mesa anterior e registram na trilha. Arquivo grande demais é
  recusado antes da leitura; offline é o modo normal.

## Canary token (A49)

- **Canary token (A49) plantado em 17/12/2026:** https://k5botrfn4ulh1ncrie7ar4nhn.canarytokens.com/ —
  tripwire de detecção (web bug, memo conforme o repositório); se
  alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca
  acessada por nós; a trava `canary-trava` confere a presença aqui e
  no README sem acessar a URL.

## Verificação

CI bloqueante a cada push/PR (lint, typecheck, cobertura com threshold,
build, pacote + fumaça, SAST/SCA/secret scan, console silencioso, axe,
regressão visual 3 viewports, budget), ZAP baseline contra a demo,
Scorecard, uptime horário e mutação semanal. Evidência e GAPs nomeados
em `docs/MATRIZ-TESTES.md`; auditoria de nascimento em
`docs/AUDITORIA-NASCIMENTO.md`.

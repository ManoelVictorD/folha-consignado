# Segurança — Folha Consignado

## Como reportar uma vulnerabilidade

Use o relato privado do GitHub:
https://github.com/ManoelVictorD/folha-consignado/security/advisories/new
(Private Vulnerability Reporting habilitado). Não abra issue pública com
detalhe explorável. Resposta em até 7 dias; correção publicada com
crédito a quem reportou, se quiser.

## Modelo de segurança (resumo)

- App local e offline: sem servidor, conta ou rede (`connect-src 'none'`).
- Dado de funcionário (contrato, remuneração) só na máquina do DP;
  estado em JSON com escrita atômica 0600, revalidado com Zod no main.
- CSV/JSON importados são entrada hostil: limites de tamanho/linhas/
  campo, validação por linha, fórmula recusada e neutralizada.
- Electron com sandbox, contextIsolation, sem nodeIntegration, navegação
  barrada e janela externa só para o repositório oficial.
- Cadeia: Actions por SHA + `actions.lock`, Dependabot com cooldown,
  Gitleaks, TruffleHog, Trivy, Semgrep, CodeQL, zizmor, Socket, SBOM.
- Detalhe completo em [THREAT-MODEL.md](THREAT-MODEL.md) e resposta a
  incidente em [docs/INCIDENT-RESPONSE.md](docs/INCIDENT-RESPONSE.md).

## Versões suportadas

A versão mais recente publicada (main). Correção de segurança entra na
main e em nova release; versões antigas não recebem patch.

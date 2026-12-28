# Especialistas por disciplina — folha-consignado (A110/F93)

Camada adicional aos 9 auditores AUD-01–09 e à auditoria mecânica/quíntupla:
nenhum substitui o outro, ambos crescem, nada diminui (Manoel, 17/12/2026 09:22).
Achado de especialista que vira critério geral entra também no auditor/detector
correspondente na mesma passada.

**Amarração:** vereditos conferidos sobre o HEAD base `478086dcf9e1efc865786c57846801bb53ea2cca` mais as correções
do commit de fechamento da quíntupla de 17/12/2026 que introduz este arquivo.
**Evidência local desta passada:** 51 testes verdes, typecheck, lint e build:electron limpos; CSV multilinha/duplicada e race do estado corrigidos com regressão
Referência (arsenal/skill da disciplina + baseline A1–A110) → decisão → evidência
em cada linha; departamento sem superfície é N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência → decisão → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | baseline/arsenal da disciplina → conferência do limite de 35% do consignado CLT antes do lançamento na folha; critérios: valor pt-BR exato em centavos, duplicado, competência e trilha verificável |
| ESP-02 | Arquitetura de software | PASSA | baseline/arsenal da disciplina → núcleo puro `src/lib/core.ts` + validação Zod `validate.ts` + UI React + main Electron que revalida tudo (renderer nunca é confiável) |
| ESP-03 | UX/UI/design system | PASSA | baseline/arsenal da disciplina → mesa de conferência própria (não dashboard genérico), identidade em `docs/DESIGN.md`, estados carregando/vazio/erro |
| ESP-04 | Front-end | PASSA | baseline/arsenal da disciplina → React+TS estrito, sem sink de HTML, console zero no gate visual |
| ESP-05 | Back-end/API | N/A | sem servidor/API/banco: superfície inexistente; o aplicável (validação local, contratos internos) está em ESP-02/11/14 |
| ESP-06 | Dados/BI | PASSA | baseline/arsenal da disciplina → CSV hostil com tetos e registros entre aspas multilinha; regra 35% com fonte/data/validade e banner de vencimento |
| ESP-07 | Mobile | N/A | sem app mobile/loja: superfície inexistente; responsivo web conferido em ESP-03/16 |
| ESP-08 | Desktop | PASSA no gratuito integral; NÃO PASSA só no pago nomeado | Protocolo próprio `folhaconsignadoapp://` com fuse de privilégio `file://` desligado provado no binário, permissão negada por padrão, IPC por remetente e esquema (A159) com teste, fuses completos, matriz Windows/macOS/Linux com build e fumaça no CI, updater por Releases com sha512, release com SHA256SUMS + assinatura cosign keyless verificada + SBOM por SO e macOS ad-hoc, tudo aplicado e verificado em 2026-12-21; impossível sem pagar, nomeado com fonte em `docs/DESKTOP.md`: Authenticode Windows (certificado pago; rota gratuita SignPath Foundation exige aplicação do mantenedor) e Developer ID + notarização macOS (Apple Developer Program, US$ 99/ano) |
| ESP-09 | IoT/embarcado | N/A | sem firmware/hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | baseline/arsenal da disciplina → CI completo + Pages da demo; custo zero; sem servidor com dado de folha |
| ESP-11 | Segurança ofensiva | PASSA | baseline/arsenal da disciplina → CSV/JSON hostis, fórmula em célula, estado ilegível, symlink no temporário e prefixo de URL externa atacados em teste |
| ESP-12 | Segurança defensiva/AppSec | PASSA | baseline/arsenal da disciplina → SAST/DAST/SCA/secret-scan/SBOM no CI, CSP connect-src none, canário A49 sem acessar URL |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | baseline/arsenal da disciplina → nome/matrícula/salário só na máquina do DP; sem rede; quarentena e backup do estado ilegível |
| ESP-14 | QA/testes todas camadas | PASSA | baseline/arsenal da disciplina → matriz de camadas + regressões nomeadas da quíntupla; cobertura com UI e mutação do núcleo do dinheiro |
| ESP-15 | Performance | PASSA | baseline/arsenal da disciplina → budget de performance e gate visual 3 viewports no CI |
| ESP-16 | Acessibilidade | PASSA | baseline/arsenal da disciplina → axe 0 violações nos 3 viewports, foco e rótulos conferidos |
| ESP-17 | Código limpo/higiene | PASSA | baseline/arsenal da disciplina → eslint+tsc estritos; sem monolito acima do teto; TODO só com dono |
| ESP-18 | Documentação/DX | PASSA | baseline/arsenal da disciplina → README, arquitetura, matriz, teste adversário e auditoria especializada versionados |
| ESP-19 | Release/supply chain | PASSA | baseline/arsenal da disciplina → lock com integrity, SBOM, actions pinadas por SHA, actions.lock |
| ESP-20 | Observabilidade/incidente | PASSA | baseline/arsenal da disciplina → trilha de auditoria local encadeada com checkpoint verificável e relatório exportável; sem telemetria externa por desenho |
| ESP-21 | Dados/ML/IA | N/A | sem modelo/ML/IA própria: superfície inexistente; governança de IA não se aplica a este produto |

Canário A49: presente em README.md e THREAT-MODEL.md, conferido por leitura
de arquivo; URL nunca acessada.

## Passada ESP-08 em 2026-12-21 (frente D, especialistas ESP-08 a ESP-14)

Aplicado no commit desta passada, que é o novo HEAD ao publicar:
permissão de plataforma negada por padrão com nenhuma permissão
necessária nomeada; validação do remetente de todo canal IPC
(quadro principal, URL própria exata, janela principal, argumento
por esquema) com teste automatizado chamando o canal de origem
estranha, de quadro embutido e com argumento fora do esquema;
fuses do Electron no empacotamento pelo electron-builder;
atualização pelo electron-updater nas Releases do GitHub, com o
workflow de release publicando AppImage, deb, latest-linux.yml e
SBOM. Segue aberto nomeado, sem fingir: assinatura de código (não
há certificado; no Linux o AppImage confere o sha512 do
latest-linux.yml por HTTPS e o deb é manual) e alvo e matriz
Windows/macOS no CI. Detalhe e prova em `docs/DESKTOP.md`.

## Correção de rótulo em 2026-12-21 (verificação cética independente)

O veredito ESP-08 sai de "PASSA com abertos nomeados" para PARCIAL: permissão e IPC estão aplicados e verificados, mas assinatura de código, matriz Windows/macOS e o privilégio extra de `file://` são núcleo de desktop e seguem abertos nomeados na linha do ESP-08 acima, com dono (passadas ESP-08 dos especialistas) e prazo (2026-12-28). Nenhum código foi alterado nesta correção, só o rótulo honesto.

## Resolução integral ESP-08 em 2026-12-21

Ordem de Manoel: tudo integral, nada pela metade, gratuito sempre.
Fechado nesta passada: interface por protocolo próprio
`folhaconsignadoapp://` com o fuse de privilégio extra de `file://`
desligado e provado no binário empacotado nos 3 SOs, matriz
Windows/macOS/Linux de build e fumaça no CI, alvos NSIS/portable,
dmg/zip e AppImage/deb, release com SHA256SUMS, assinatura cosign
keyless verificada, SBOM por SO e proveniência, macOS com
assinatura ad-hoc. O que resta é só o impossível sem pagar,
nomeado com fonte em `docs/DESKTOP.md`: Authenticode e
notarização. Sem prazo escondido e sem PARCIAL disfarçado.

## ESP-20 Observabilidade e incidente: veredito 2026-12-23

Reprovado e corrigido na mesma passada (frente RUNBOOK-A, 2026-12-23 16:30 -03): o `docs/RUNBOOK.md` era texto genérico idêntico entre repositórios (409 bytes, 4 itens), sem subida, saúde, comandos nem contatos do próprio serviço. Reescrito específico da stack real de `folha-consignado` (3110 bytes) com sintomas, diagnóstico com comandos reais do repositório, mitigação, rollback, escalação e contato, subida, verificação de saúde e limiares do SLO vigente. Veredito após correção: PASSA, pendente apenas a conferência de CI do commit desta passada.

## Passada ESP-08 a ESP-14 em 2026-12-27 (baseline A183)

Vereditos amarrados ao HEAD base `e5c4c48efdbed1b5d5b302bf45be62fce46845b3` e aplicados no commit
desta passada, um dono por repositório, sem exceção escondida.

- ESP-08 desktop: PASSA. `runAsNode: false` no empacotamento Electron e fuse wire provado no binário por `scripts/verificar-fuses.mjs`; a trava de teste desta passada impede regressão silenciosa, mantendo `ELECTRON_RUN_AS_NODE` ignorado no app da conferência do consignado.
- ESP-09 IoT: N/A nomeado. Sem firmware ou dispositivo; o arquivo de contratos do Crédito do Trabalhador é importado e conferido na máquina do departamento pessoal.
- ESP-10 cloud e SRE: PASSA. Freio adaptativo persistido na checagem de atualização das Releases do GitHub (`src/lib/freioAtualizacaoConsignado.ts`, janela de 4 horas, fator 2), ligado no processo principal; a conferência dos 35 por cento não faz chamada alguma.
- ESP-11 ofensiva: N/A nomeado. Nenhum WebSocket no código ou nas dependências; renderer e processo principal conversam por IPC validado, sem servidor de rede.
- ESP-12 defensiva: PASSA. Decisão PW.8 registrada: partição da linha de conferência, freio de atualização e trava do fuse foram os tipos escolhidos porque leitura de código não prova fronteira do teto nem recusa local; execução no CI com cobertura, mutação e lint, achados triados e nenhum aberto.
- ESP-13 privacidade: PASSA. Programa do art. 50 no `PRIVACY.md` a partir do fluxo real de matrículas, nomes e parcelas, com trilha de auditoria local e exportação neutralizada contra fórmula.
- ESP-14 QA: PASSA. `src/lib/__tests__/particao-equivalencia-esp14.test.ts` exerce 6 de 6 partições da situação da linha, incluindo parcela sem remuneração como inválida.

## ESP-15 a ESP-21, 2026-12-28

- ESP-15 imagem responsiva: N/A nomeado. Nenhuma imagem raster de
  conteudo na tela de conferencia; o visual e tabela, selo e texto.
- ESP-16 titulo de pagina: PASSA. Titulo unico descritivo no
  index.html dizendo conferir o consignado CLT antes de lancar.
- ESP-17 excecao capturada: PASSA. Varredura executada; a captura
  sem cache do console-check traz a justificativa escrita no lugar.
- ESP-18 variavel de ambiente: PASSA. .env.example novo documenta
  QA, CI e soak sem valor real, e o .gitignore passou a proteger
  .env sem engolir o exemplo.
- ESP-19 revisao de dependencia: PASSA conferido no ci.yml, pull
  request, SHA completo e fail-on-severity high.
- ESP-20 alerta acionavel: PASSA. Criterio no docs/SLO.md ligado ao
  teto estourado com folha ainda aberta.
- ESP-21 esquema de dados de modelo: N/A nomeado. Sem modelo; a
  conferencia e teto percentual e regra de repasse deterministica.

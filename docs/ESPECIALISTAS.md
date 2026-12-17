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
| ESP-08 | Desktop | PASSA | baseline/arsenal da disciplina → Electron endurecido: contextIsolation, sandbox, nodeIntegration off, IPC confere senderFrame, estado por fd único O_EXCL+fsync 0600 |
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

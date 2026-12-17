# Auditoria de nascimento — Folha Consignado (17/12/2026)

Gate dos 9 auditores especializados (AUD-01–AUD-09, baseline v2.30
A98–A106) no nascimento. Reprova corrige na mesma passada: os defeitos
encontrados (overflow horizontal em 1024×768, ausência de landmark
`main`, caractere BOM literal no parser) foram corrigidos e
re-verificados antes do primeiro push. O SHA auditado é o HEAD do
nascimento, registrado no log de entrega do lote; push novo no conteúdo
auditado invalida o veredito afetado e exige re-QA.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Identidade atribuída executada: papel de holerite bege-listrado, tinta azul-caneta, carimbo verde rotacionado, mesa do DP com grade e painel de exceções — diferente do modelo desktop do lote anterior (ameixa/lima/magenta) em paleta, layout e motivo; tokens em `docs/DESIGN.md`, regressão em `tests/design-personalidade.test.ts`, guarda anti-Armadaine na suíte |
| AUD-02 Layout visual | PASSA | Screenshots olhados: 1440×900, 1024×768, 900×620 (baselines versionadas), página inteira e demo 390×844; overflow horizontal zero provado por script nos 4 tamanhos; sem sobreposição, corte ou texto fora de card; defeito de overflow em 1024 corrigido e re-screenshotado |
| AUD-03 UX/navegação | PASSA | Fluxo numerado importar → grade → exceções → checklist → trilha executado no console-check e nos testes de componente; estados vazio/erro/sucesso desenhados e testados |
| AUD-04 Acessibilidade/performance | PASSA | Axe 0 violações nos 3 viewports; foco visível, rótulos em todos os campos, cor nunca sozinha (rótulo textual de situação/severidade); budget 317.009 bytes medidos contra teto 398.630 |
| AUD-05 Front-end | PASSA | Console silencioso provado (0 mensagens, 0 rede externa); App.tsx com 334 linhas; sem `innerHTML`; estado único validado por Zod |
| AUD-06 Back-end/dados | N/A parcial + PASSA no aplicável | Sem servidor (superfície inexistente); validação no main do Electron, CSV hostil com limites e fuzz, fórmula neutralizada, dado pessoal só local sem CPF |
| AUD-07 Full-stack | PASSA | Mesmo código no desktop e na demo; build Electron + pacote AppImage/deb com fumaça no CI; contrato interno Zod testado com entradas hostis |
| AUD-08 Arsenal/referências | PASSA | Referência→decisão: holerite contínuo listrado → fundo pautado e tabela zebra; carimbo de conferência do DP → selo de estado rotacionado; rubrica 9253 e limite de 35% da análise de mercado de 15/12 → grade e checklist; modelo desktop do lote 16/12 → CI/Electron no mesmo nível, zero resíduo |
| AUD-09 Cético independente | PASSA com ressalva nomeada | Tentativa de desprovar: fronteira de 35% ao centavo, duplicado, CSV hostil, trilha adulterada e overflow foram exercitados e corrigidos; ressalva única e honesta: canary A49 pendente de plantio, trava vermelha, nenhuma URL inventada |

GAPs nomeados com dono e prazo estão na matriz de testes — GAP não é
conformidade e nenhum PASSA acima os esconde.

# Auditoria especializada — Folha Consignado (17/12/2026)

Gate dos 9 auditores especializados (AUD-01–AUD-09, baseline v2.30
A98–A106) re-auditado na auditoria recorrente de 17/12/2026 sobre o
HEAD então vigente, reaproveitando e conferindo a auditoria de
nascimento (`docs/AUDITORIA-NASCIMENTO.md`) e aplicando as correções
desta passada antes do push: dependência transitiva `qs` vulnerável
corrigida por override, estado de carregamento da mesa desenhado e
testado e canário A49 plantado. Reprova corrige na mesma passada.
Push novo no conteúdo auditado invalida o veredito afetado e exige
re-QA.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Identidade própria executada: papel de holerite bege-listrado, tinta azul-caneta, carimbo verde rotacionado, mesa do DP com grade e painel de exceções — diferente dos vizinhos do lote (quarentena verde-veneno, jornal creme, celular roxo) em paleta, layout e motivo; tokens em `docs/DESIGN.md`, regressão em `tests/design-personalidade.test.ts`, guarda anti-Armadaine na suíte |
| AUD-02 Layout visual | PASSA | Screenshots olhados no nascimento (1440×900, 1024×768, 900×620, baselines versionadas, e demo 390×844) e re-conferidos nesta passada: overflow horizontal zero, sem sobreposição, corte ou texto fora de card; regressão visual com diff máximo de 2% contra baselines do ambiente do CI (`scripts/elevacao-ui.mjs`), métrica de fonte local divergente registrada na matriz |
| AUD-03 UX/navegação | PASSA | Fluxo numerado importar → grade → exceções → checklist → trilha executado no console-check e nos testes de componente; estados carregando (banner com `aria-busy` enquanto o estado salvo não resolve), vazio, erro e sucesso desenhados e testados |
| AUD-04 Acessibilidade/performance | PASSA | Axe 0 violações nos 3 viewports nesta passada; foco visível, rótulos em todos os campos, cor nunca sozinha (rótulo textual de situação/severidade); budget medido nesta passada: 317.384 bytes contra teto de 398.630 |
| AUD-05 Front-end | PASSA | Console silencioso provado (0 mensagens, 0 rede externa); sem `innerHTML`; estado único validado por Zod; suíte de 35 testes verde nesta passada com cobertura acima dos limiares (statements 95, branches 81, functions 99, lines 98) |
| AUD-06 Back-end/dados | PASSA | Sem servidor (superfície inexistente) e, no aplicável: validação no main do Electron, CSV hostil com limites e fuzz, fórmula neutralizada, dado pessoal só local sem CPF; `qs` transitiva vulnerável (GHSA-6pq8-jhm2-2vcw) corrigida por override `^6.16.1` com lockfile resolvendo 6.17.2 e nenhum `qs` abaixo de 6.16.1 |
| AUD-07 Full-stack | PASSA | Mesmo código no desktop e na demo; build Electron + pacote AppImage/deb com fumaça no CI; contrato interno Zod testado com entradas hostis; estado salvo carrega pela ponte do Electron ou do armazenamento local com o mesmo schema |
| AUD-08 Arsenal/referências | PASSA | Referência→decisão→evidência: holerite contínuo listrado → fundo pautado e tabela zebra; carimbo de conferência do DP → selo de estado rotacionado; rubrica eSocial 9253 e limite de 35% da análise de mercado de 15/12/2026 → grade, checklist e fronteira ao centavo testada |
| AUD-09 Cético independente | PASSA | Tentativas de refutação registradas: fronteira de 35% ao centavo, duplicado, CSV hostil, trilha adulterada, overflow e estado salvo ilegível exercitados; dependência vulnerável conferida no lockfile depois do override; canário A49 plantado em 17/12/2026 sem acessar a URL, removendo a ressalva do nascimento |

GAPs nomeados com dono e prazo estão na matriz de testes
(`docs/MATRIZ-TESTES.md`) — GAP não é conformidade e nenhum PASSA
acima os esconde.

## Auditoria especializada de 2026-12-19 (correção na mesma passada)

Auditor: AUD-04 (acessibilidade). HEAD base auditado: 0c826ec9e4ee57c0ae543d5cd36d0db68968d064.

Erro: axe serious scrollable-region-focusable x1 na grade de conferência
em tablet e mobile. A região com rolagem horizontal não era focável por
teclado nem tinha nome acessível.

Correção: a região da grade ganhou tabindex 0, role region e aria-label
descritivo em src/App.tsx. Teste de regressão nomeado pelo erro em
tests/auditoria-2026-12-19-scrollable-region-focusable.test.ts.

Evidência: captura ao vivo antes com a violação em tablet e mobile e
screenshots olhados sem sobreposição, corte ou informação fora de card.
Suíte local completa verde: 52 testes em 7 arquivos. Re-captura da
página viva após o deploy registrada no relatório da frente.

# Design — Folha Consignado

Identidade atribuída: **papel de holerite bege-listrado + tinta
azul-caneta + carimbo verde "conferido"**, layout **"mesa do DP"** com
grade de conferência e painel de exceções. Nunca a paleta Armadaine
(`#0A1628`/`#00D4B8`/`#FFB020`) — guarda automatizada reprova.

## Tokens (src/index.css, consumidos por todos os componentes)

| Token | Valor | Uso |
|---|---|---|
| `--papel` / `--listra` | `#f7f1de` / `#efe3c2` | fundo listrado de holerite contínuo |
| `--papel-claro` | `#fffaf0` | folha de cada seção |
| `--tinta` / `--tinta-forte` | `#1d3f8f` / `#122a66` | azul-caneta: títulos, botões, foco |
| `--carimbo` | `#1e7d46` | carimbo "conferido", sucesso, checkbox |
| `--alerta` / `--erro` | `#9a3412` / `#991b1b` | atenção e bloqueante (sempre com rótulo, cor nunca sozinha) |
| `--linha` | `#d8c690` | pauta e borda tracejada de holerite |
| `--raio`, `--espaco-1..3` | 10px; 0,5/1/1,5rem | forma e respiro |

Tipografia: pilha do sistema (Segoe UI/system-ui) para texto e
Consolas/monoespaçada para números e CSV; corpo ≥ 15px, título com
`clamp`. Contraste AA conferido pelo axe (0 violações nos 3 tamanhos).

## Componentes e estados

- Cabeçalho-holerite com borda tracejada, rubrica em caixa-alta e
  **carimbo rotacionado** que muda de "A conferir" (laranja) para
  "Conferido" / "Conferido e repassado" (verde) conforme bloqueantes e
  checklist.
- Seções numeradas como o fluxo do DP: importar → grade → exceções →
  checklist → trilha. Tabela pautada com zebra de holerite, linha de
  estouro destacada com rótulo textual da situação.
- Estados: vazio (mesa limpa com próxima ação), erro de importação por
  linha, sucesso de importação, alerta de regra vencida, foco de teclado
  sempre visível, `prefers-reduced-motion` respeitado, folha de
  impressão sem botões.
- Responsivo: grade rolável horizontalmente dentro do card (zero
  overflow da página), checklist empilha no estreito, toque ≥ 44px.
  Verificado em 1440×900, 1024×768, 900×620 (janela mínima do app) e
  390×844 (demo no celular), screenshots olhados no nascimento.

# Teste adversário — Folha Consignado

Entradas hostis exercitadas na suíte (`core.test.ts`, `fuzz.test.ts`,
`App.test.tsx`) e no CI:

- CSV com fórmula na parcela (`=SOMA(A1:A9)`): recusado por linha.
- Nome começando com `=`/`@`: neutralizado na exportação CSV.
- Arquivo > 2 MB, > 5.000 linhas, campo > 200 caracteres, byte nulo,
  cabeçalho desconhecido, coluna faltando, competência `2026-13`,
  situação desconhecida: erro claro por linha, válidas preservadas.
- Texto arbitrário no parser (fast-check, 200 casos): nunca lança.
- Contrato duplicado, encerrado, sem remuneração, exatamente 35% e
  35% + 1 centavo: situações e bloqueantes corretos.
- JSON de estado adulterado/fora do schema/> 5 MB: recusado sem crash.
- Trilha adulterada: verificação de cadeia detecta.
- Payload `<img onerror>` em nome: React escapa; guarda reprova
  `innerHTML` em `src`; CSP `default-src 'none'` barra o resto.
- Console/rede da demo: 0 mensagens e 0 requisição externa no fluxo
  completo (console-check no CI).

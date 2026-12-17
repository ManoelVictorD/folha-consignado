# Arquitetura — Folha Consignado

```
src/lib/core.ts      núcleo puro: CSV, conferência 35%, exceções,
                     divergência, checklist, trilha, exportação
src/lib/validate.ts  schema Zod do estado (renderer + main Electron)
src/lib/demo.ts      exemplo fictício rotulado + mesa vazia
src/App.tsx          mesa do DP (334 linhas): importar, grade,
                     exceções, checklist, trilha
electron/main.ts     janela, CSP por header, IPC estado:carregar/salvar
                     com Zod + escrita atômica 0600
electron/preload.ts  contextBridge mínima (folhaConsignado)
scripts/             console-check (A39) e elevacao-ui (axe, visual
                     3 viewports, budget) — ferramentas reais do CI
```

## Decisões

- **Dinheiro em centavos inteiros** e limite com `floor`: exatamente 35%
  passa, um centavo acima bloqueia — fronteira testada ao centavo.
- **Duplicado conta uma vez** e bloqueia; encerrado nunca desconta;
  remuneração divergente usa a menor (conservadora para o limite).
- **Sem CPF** no formato: matrícula interna identifica o funcionário sem
  espalhar dado pessoal sensível.
- **Trilha encadeada por hash** (cyrb53) — integridade detectável sem
  servidor; não é assinatura criptográfica e não promete ser.
- **Mesmo código** no desktop e na demo: a demo do Pages é o renderer do
  Electron, então o que se testa no navegador é o que roda na mesa.
- **Zero rede** por construção (`connect-src 'none'`), provado pelo
  console-check a cada push.

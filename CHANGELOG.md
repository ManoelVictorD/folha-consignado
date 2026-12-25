# Changelog — Folha Consignado

## [Não publicado]

### Corrigido
- Baseline visual da viewport média atualizada com a captura revisada do CI após a remoção de travessão do texto visível, com teto de diff intacto (auditoria quíntupla de 2026-12-25).

## Fechamento da quíntupla — 2026-12-17

- Estado do Electron sem race (CodeQL js/file-system-race): leitura por descritor único com teto antes de ler, temporário imprevisível O_EXCL 0600 com fsync e backup com COPYFILE_EXCL.
- CSV: campo entre aspas com quebra de linha é um só registro; coluna duplicada no cabeçalho e aspas não fechadas recusam a importação.
- `docs/ESPECIALISTAS.md` com ESP-01–21 (A110/F93).

## Correções da auditoria quíntupla — 2026-12-17

- Valor em milhar pt-BR sem centavos (`1.234`) lido como R$ 1.234,00,
  não R$ 1,23.
- Estado salvo ilegível/inválido: backup em quarentena, erro visível,
  salvamento bloqueado — nunca substituído pelo exemplo nem sobrescrito.
- Trilha truncada em 2.000 eventos verifica com checkpoint/âncora,
  sem se declarar quebrada por rotação.
- Duplicado por contrato+competência; contrato de outra competência
  fora do total e bloqueando o carimbo.
- Limpar mesa/carregar exemplo/restaurar backup: confirmação, backup
  JSON baixado e evento na trilha; exportar/importar backup JSON na UI.
- Cobertura e mutação passam a incluir a UI/fiação (`src/App.tsx`)
  além do núcleo, com ratchet/break medidos.

## 1.0.0 — 2026-12-17

- Nascimento (lote GitHub de 17/12/2026, row 3807, aprovado em
  2026-12-15): conferência local do consignado CLT na folha.
- Importação CSV documentada do arquivo de contratos (separador `;` ou
  `,`, erro por linha), grade de conferência do limite de 35% da
  remuneração disponível ao centavo, painel de exceções (estouro,
  duplicado, encerrado, competência e remuneração divergentes),
  divergência com a folha anterior (novo, saiu, valor alterado).
- Checklist de lançamento (rubrica eSocial 9253) e repasse com
  responsável, trilha de auditoria encadeada por hash, exportação CSV
  com fórmula neutralizada e relatório em texto.
- App desktop Electron (AppImage/deb) + demo web do mesmo código;
  identidade "mesa do DP" (papel de holerite bege-listrado, tinta
  azul-caneta, carimbo verde "conferido").
- Piso de nascimento completo: cobertura com threshold medido, mutação
  agendada, axe, regressão visual em 3 tamanhos de janela, budget de
  performance, frescor das regras com fonte/data/validade, console
  silencioso, CI bloqueante com Actions por SHA.
- Ressalva: canary token A49 pendente de plantio (trava vermelha
  honesta, nenhuma URL inventada).

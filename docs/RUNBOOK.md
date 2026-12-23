# Runbook: folha-consignado

## Serviço
Conferência de consignado CLT antes do lançamento na folha: limite de 35%
da remuneração disponível, contratos duplicados ou encerrados e divergência
com a folha anterior, com checklist de lançamento e repasse e trilha de
auditoria. Aplicativo desktop Electron (`electron/`, interface React em
`src/`) com demo navegável do mesmo código em
https://manoelvictord.github.io/folha-consignado/ . Tudo local: dado de
folha e de empregado nunca sai da máquina.

## Subida
1. Na raiz de `folha-consignado`: `npm ci && npm test && npm run typecheck && npm run lint`
2. Demo web: `npm run build:web`; desktop: `npm run build` e
   `npm run dist` (Linux), `npm run dist:win` ou `npm run dist:mac`.
3. `npm run console-check` sobre a demo antes de publicar.
4. Demo pelo workflow `pages.yml`, instaladores pelo `release.yml`.
   Atualização automática usa `electron-updater` apontando para as
   Releases oficiais.

## Verificação de saúde
- `uptime.yml` verde e demo abrindo com console silencioso.
- Conferência de fumaça com folha fictícia: contrato acima de 35% é
  barrado, duplicado é apontado e a trilha de auditoria registra os dois.
- Limiar do SLO (`docs/SLO.md`) para conferência de consignado CLT: orçamento de erro mensal de 1% das
  verificações de uptime de `folha-consignado`; alerta só fecha com recuperação verificada.

## Sintomas e diagnóstico
- Limite de 35% calculado errado: reproduzir em `src/lib/core.ts` com
  `npm test`; conferir base de remuneração disponível e arredondamento em
  `src/lib/validate.ts` antes de culpar a interface.
- Desktop não abre ou IPC falha: rodar `npm run dev:electron`, conferir
  canais em `src/lib/ipcSeguranca.ts` e protocolo em
  `src/lib/protocoloApp.ts`; canal fora da lista permitida é recusado por
  desenho.
- Demo diverge do desktop: são o mesmo código; conferir build da demo
  (`npm run build:web`) e cache do Pages antes de duplicar correção.
- Atualização não chega: verificar Release publicada e versão em
  `package.json`; nunca orientar baixar instalador fora da Release oficial.

## Mitigação
- Erro de cálculo em versão publicada: retirar o instalador da Release,
  avisar no `CHANGELOG.md` e republicar corrigido com teste de regressão;
  folha lançada com número errado é dano real para empregado e empregador.
- Nunca pedir folha real para diagnosticar: usar somente dado fictício
  como o de `src/lib/demo.ts`.

## Rollback
Seguir `docs/ROLLBACK.md`: restaurar instalador e demo da última tag boa,
verificar abertura, console e suíte no commit restaurado, registrar causa
no `CHANGELOG.md` antes de nova release. Dado local não é tocado.

## Escalação e contato
Responsável por `folha-consignado`: Manoel Victor Duarte. Segurança: relato privado conforme
`SECURITY.md`, nunca issue pública com detalhe explorável nem com dado de
folha. Uso: issue com template e exemplo fictício.

## Pós-incidente
Causa, impacto, correção e trava nova na mesma passada; incidente de
cálculo registra o caso fictício que reproduz e o teste que o trava.

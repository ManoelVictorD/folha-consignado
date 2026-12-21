# Folha Consignado

**Confira o consignado CLT antes de lançar na folha: limite de 35% da
remuneração disponível, contratos duplicados ou encerrados e divergência
com a folha anterior — com checklist de lançamento e repasse e trilha de
auditoria. Tudo local, nada sai da máquina.**

Demo navegável (mesmo código do app desktop):
https://manoelvictord.github.io/folha-consignado/

## Captura de tela

![Captura de tela da interface do projeto](tests/visual/baseline-desktop.png)

## A dor

O Crédito do Trabalhador (consignado CLT) passou de **R$ 200 bilhões**
desde março/2025, com **26,8 milhões de contratos ativos**, taxa média de
**3,48% ao mês** e inadimplência de **10,80% em outubro/2026** (balanço do
MTE de 01/12/2026). Todo mês o empregador baixa o arquivo de contratos do
Emprega Brasil, lança a parcela com **rubrica de natureza 9253** no eSocial
e respeita o **limite de 35% da remuneração disponível** — e parte do
atraso nasce de erro operacional de desconto e repasse: funcionário
empregado, desconto errado no holerite, dívida negativada que ele pagou
via folha.

Quem confere hoje é o analista de DP ou o contador da PME, na planilha e
no olho. O Folha Consignado é a mesa de conferência antes do lançamento.

## O que ele faz

- **Importa o arquivo de contratos** em CSV documentado
  (`matricula;nome;contrato;instituicao;parcela;remuneracao_disponivel;competencia;situacao;parcelas_restantes`),
  montado a partir do download do Emprega Brasil — separador `;` ou `,`,
  valores como `1.234,56`, erro coletado por linha sem derrubar as válidas.
- **Grade de conferência por funcionário**: remuneração disponível, limite
  de 35% ao centavo, soma das parcelas, percentual e situação — dentro do
  limite, exatamente no limite, acima do limite, sem remuneração.
- **Painel de exceções**: estouro do limite (bloqueante), contrato
  duplicado (bloqueante, contado uma vez), encerrado no arquivo,
  competência divergente, remuneração divergente entre contratos.
- **Divergência com a folha anterior**: contrato novo, contrato que saiu
  e parcela que mudou de valor.
- **Checklist de lançamento e repasse**: baixar o arquivo, conferir
  exceções, lançar a rubrica 9253, conferir o holerite, gerar e pagar o
  repasse, arquivar a trilha — com responsável por item.
- **Trilha de auditoria encadeada por hash** de cada importação e cada
  item do checklist, com verificação de integridade.
- **Exporta** a conferência em CSV (com injeção de fórmula neutralizada) e
  o relatório completo em texto.
- **Exemplo fictício rotulado** na abertura (empresa e funcionários
  inventados, com estouro, duplicado e encerrado para ver a dor). Nenhum
  dado pessoal real no repositório ou na demo.

Regras com fonte e validade: limite de 35%, rubrica 9253 e contexto do
programa conferidos em 2026-12-15 (balanço do MTE de 01/12/2026), válidos
até 2027-03-31 — vencido o prazo, a interface declara e pede confirmação
na fonte oficial.

## Como rodar

Requer Node.js 24.24.0 ou mais novo.

```bash
npm ci
npm run dev          # demo web local
npm test             # testes (unidade, componente, fuzz, guardas)
npm run build        # build web + Electron
npm run dist         # instaladores Linux (AppImage e deb) em release/
```

O app desktop (Electron) guarda o estado num JSON na pasta de dados do
usuário, com escrita atômica e permissão 0600. A demo web guarda no
`localStorage` do navegador. A única requisição de rede do app
empacotado é a checagem de atualização nas Releases do GitHub, sem
dado da folha (CSP `connect-src 'none'` no renderer).

## Segurança e privacidade

- Contrato e salário de funcionário são dado pessoal e financeiro: ficam
  só na máquina do DP. Sem conta, sem servidor, sem analytics, sem cookie.
- CSV importado é entrada hostil: teto de tamanho e de linhas, campo com
  limite, fórmula recusada na parcela e neutralizada na exportação, byte
  nulo recusado, situação e competência validadas linha a linha.
- Estado revalidado com Zod no renderer e no processo main do Electron
  (contextIsolation, sandbox, sem nodeIntegration).
- CI bloqueante: lint, typecheck, testes com cobertura e threshold,
  build, pacote Electron com teste de fumaça, npm audit, Gitleaks,
  TruffleHog, Trivy, Semgrep, CodeQL, zizmor, actions por SHA com
  `actions.lock`, console silencioso, axe, regressão visual em 3
  tamanhos de janela e budget de performance. Matriz completa em
  [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md); modelo de ameaças em
  [THREAT-MODEL.md](THREAT-MODEL.md).

## Limites honestos

- Ele **não acessa** Emprega Brasil, eSocial ou banco, **não lança**
  desconto e **não paga** repasse. Quem lança e repassa é você, no seu
  sistema de folha — o app confere antes e organiza o checklist.
- O formato CSV é o documentado aqui; se o arquivo baixado tiver outro
  leiaute, monte o CSV nas colunas acima (a importação aceita apelidos
  comuns de cabeçalho).
- A remuneração disponível informada é a base do limite: se ela estiver
  errada na origem, a conferência herda o erro. Confirme as regras com o
  seu contador.

## Canary token (A49)

- **Canary token (A49) plantado em 17/12/2026:** https://k5botrfn4ulh1ncrie7ar4nhn.canarytokens.com/ —
  tripwire de detecção (web bug, memo conforme o repositório); se
  alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca
  acessada por nós; a trava `canary-trava` confere a presença aqui e
  no THREAT-MODEL sem acessar a URL.

## Licença

MIT — veja [LICENSE](LICENSE). Grátis, sem plano pago.

## Como usar

```bash
npm ci --ignore-scripts
npm start
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.

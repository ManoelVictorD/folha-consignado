# SLO e recuperação — Folha Consignado

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Limitação adaptativa no cliente (ESP-10, A183), 2026-12-27

Importar contratos, conferir os 35 por cento, montar checklist e
preparar repasse são operações da máquina do departamento pessoal,
sem rede. A exceção é a consulta de versão nova nas Releases do
GitHub. Para ela vale janela de 4 horas e fator 2 sobre os aceitos,
com contadores persistidos em `freio-atualizacao.json`: cota estourada
ou serviço sobrecarregado vira recusa local nas aberturas seguintes,
sem requisição, até a janela virar. Implementação em
`src/lib/freioAtualizacaoConsignado.ts` e ligação no processo
principal.

## Alerta que chama uma pessoa (ESP-20), 2026-12-28

O departamento pessoal so e interrompido quando a parcela do
consignado CLT estoura o teto da remuneracao e a folha ainda nao
fechou, porque ai existe correcao possivel: reduzir o desconto,
adiar a parcela ou falar com a instituicao antes do repasse. Linha
conferida dentro do teto e contrato ja encerrado nao geram chamado,
geram registro na trilha. Cada chamado traz matricula, teto, parcela
e diferenca, para a decisao sair da tela de conferencia e nao de um
aviso vago no meio do fechamento.

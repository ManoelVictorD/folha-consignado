# Produto: Folha Consignado

Conferência local do consignado CLT (Crédito do Trabalhador) na folha: importa o arquivo de contratos, confere o limite de 35% da remuneração disponível, duplicados, encerrados e divergência com a folha anterior, com checklist de lançamento (rubrica eSocial 9253) e repasse e trilha de auditoria: 100% local, grátis, em pt-BR.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Arvore de oportunidade e solucao (OST) e North Star (ESP-01, 2026-12-24)

North Star (definicao registrada, sem telemetria afirmada; nenhuma coleta nova e prometida nem medida aqui): conferencias do consignado CLT concluidas antes do lancamento, com estouro do limite de 35%, duplicado e encerrado nomeados e checklist de repasse completo.

Oportunidades (dor real, antes de solucao):
1. O empregador baixa o arquivo de contratos do Emprega Brasil e lanca a parcela na folha no olho, estourando o limite de 35% da remuneracao disponivel.
2. Contrato duplicado ou ja encerrado continua descontando do holerite de quem ja pagou.
3. Parcela muda de valor ou contrato novo aparece sem ninguem comparar com a folha anterior.
4. Desconto certo e repasse esquecido negativam o funcionario empregado, com divida que ele pagou via folha.

Solucoes comparadas para essas oportunidades:
- Mesa de conferencia local: importa CSV documentado, grade por funcionario com limite ao centavo, painel de excecoes, divergencia com folha anterior, checklist de lancamento e repasse e trilha encadeada por hash: adotada. Motivo: confere antes de lancar a rubrica 9253, sem dado sair da maquina.
- Lancamento automatico direto no sistema de folha e no eSocial: descartada. Motivo: transmissao e responsabilidade do DP com certificado; conferencia nao lanca por ele.
- Planilha de conferencia com formulas de limite: descartada. Motivo: sem validacao de entrada hostil nem trilha, o duplicado continua invisivel.
- Consulta automatica ao Emprega Brasil com login do empregador: adiada. Motivo: credencial de terceiro fora do desenho; arquivo baixado pelo DP cobre o fluxo.

Teste de suposicao: Hipotese: se pelo menos 8 em cada 10 analistas de teste abrirem o exemplo ficticio e nomearem estouro, duplicado e encerrado sem ajuda, o painel de excecoes esta claro; abaixo disso, reforcar destaque bloqueante antes de nova funcao. Limiar e hipotese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificacao como hipotese de produto, sem amostra de usuarios e sem nenhum coeficiente inventado (nada de satisfacao ou insatisfacao numerica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lancamento; item Indiferente ou Reversa so entra com justificativa registrada na tabela, nunca por inercia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Limite de 35% da remuneracao disponivel conferido ao centavo por funcionario | Obrigatória | Estouro do limite e o erro central e bloqueante. |
| Contrato duplicado contado uma vez e marcado bloqueante | Obrigatória | Descontar duas vezes do holerite e dano direto ao funcionario. |
| Contrato encerrado e competencia divergente nomeados | Obrigatória | Continuar descontando encerrado negativada quem pagou. |
| Dado de contrato e salario so na maquina do DP | Obrigatória | Dado pessoal e financeiro em servidor alheio reprova o produto. |
| Divergencia com a folha anterior: novo, saiu e parcela que mudou | Unidimensional | Quanto mais comparacao, menos surpresa mensal. |
| Checklist de lancamento e repasse com responsavel por item | Unidimensional | Organiza rubrica 9253, holerite, repasse e arquivo. |
| Trilha de auditoria encadeada por hash com verificacao de integridade | Atrativa | Provar depois o que foi conferido surpreende quem vivia de planilha. |
| Exemplo ficticio rotulado com estouro, duplicado e encerrado | Atrativa | Ver a dor montada ensina em segundos sem dado real. |
| Grafico decorativo de contratos sem excecao acionavel | Indiferente | Nao muda lancamento; so com justificativa de leitura registrada. |
| Desconto automatico sugerido acima do limite para quitar mais rapido | Reversa | DP e funcionario rejeitam, com razao; limite legal nao e sugestao, fora sem justificativa. |

## CD3: custo de atraso dividido pela duracao (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; nao e receita medida nem promessa). Duracao e o tempo ate resultado utilizavel, em semanas. Razao e custo dividido pela duracao. Fila ordenada da maior razao para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duracao ate resultado utilizavel (semanas) | Razao CD3 |
|---|---|---|---|---|
| 1 | Renovar regras com fonte antes do vencimento de 31/03/2027 (limite, rubrica e contexto) | 90 | 1 | 90,0 |
| 2 | Aviso de regra vencida na abertura com pedido de confirmacao na fonte oficial | 70 | 1 | 70,0 |
| 3 | Relatorio de repasse por instituicao financeira | 60 | 2 | 30,0 |
| 4 | Importacao de mais layouts do arquivo de contratos com mapeamento assistido | 50 | 3 | 16,7 |
| 5 | Conferencia de varias empresas com excecoes consolidadas | 40 | 4 | 10,0 |

## Pre-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que nao fazer. Causas plausiveis e especificas, cada uma convertida em mitigacao, sinal precoce ou decisao com dono:

1. Causa: Arquivo de contratos vem com remuneracao disponivel errada e o limite calculado nasce errado. Resposta: Mitigacao: remuneracao divergente entre contratos vira excecao nomeada; dono: mantenedor.
2. Causa: Limite de 35% ou rubrica 9253 muda e a regra velha continua valendo na tela. Resposta: Sinal precoce: validade ate 31/03/2027 vencendo; mitigacao: interface declara vencimento e pede fonte oficial; dono: mantenedor.
3. Causa: CSV hostil com formula na parcela contamina exportacao aberta em planilha. Resposta: Mitigacao: formula recusada na entrada e neutralizada na exportacao; dono: mantenedor.
4. Causa: Checklist completo e lido como repasse pago. Resposta: Decisao: checklist registra plano e responsavel, nunca comprovante de pagamento; dono: mantenedor.
5. Causa: Exemplo ficticio e confundido com empresa real em apresentacao. Resposta: Mitigacao: rotulo de ficticio na abertura e nenhum dado real no repositorio; dono: mantenedor.

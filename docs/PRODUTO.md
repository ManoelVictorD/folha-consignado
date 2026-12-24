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

## Árvore de oportunidade e solução (OST) e North Star (ESP-01, 2026-12-24)

North Star (definição registrada, sem telemetria afirmada; nenhuma coleta nova é prometida nem medida aqui): conferências do consignado CLT concluídas antes do lançamento, com estouro do limite de 35%, duplicado e encerrado nomeados e checklist de repasse completo.

Oportunidades (dor real, antes de solução):
1. O empregador baixa o arquivo de contratos do Emprega Brasil e lança a parcela na folha no olho, estourando o limite de 35% da remuneração disponível.
2. Contrato duplicado ou já encerrado continua descontando do holerite de quem já pagou.
3. Parcela muda de valor ou contrato novo aparece sem ninguém comparar com a folha anterior.
4. Desconto certo e repasse esquecido negativam o funcionário empregado, com dívida que ele pagou via folha.

Soluções comparadas para essas oportunidades:
- Mesa de conferência local: importa CSV documentado, grade por funcionário com limite ao centavo, painel de exceções, divergência com folha anterior, checklist de lançamento e repasse e trilha encadeada por hash: adotada. Motivo: confere antes de lançar a rubrica 9253, sem dado sair da máquina.
- Lançamento automático direto no sistema de folha e no eSocial: descartada. Motivo: transmissão é responsabilidade do DP com certificado; conferência não lança por ele.
- Planilha de conferência com fórmulas de limite: descartada. Motivo: sem validação de entrada hostil nem trilha, o duplicado continua invisível.
- Consulta automática ao Emprega Brasil com login do empregador: adiada. Motivo: credencial de terceiro fora do desenho; arquivo baixado pelo DP cobre o fluxo.

Teste de suposição: Hipótese: se pelo menos 8 em cada 10 analistas de teste abrirem o exemplo fictício e nomearem estouro, duplicado e encerrado sem ajuda, o painel de exceções está claro; abaixo disso, reforçar destaque bloqueante antes de nova função. Limiar é hipótese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificação como hipótese de produto, sem amostra de usuários e sem nenhum coeficiente inventado (nada de satisfação ou insatisfação numérica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lançamento; item Indiferente ou Reversa só entra com justificativa registrada na tabela, nunca por inércia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Limite de 35% da remuneração disponível conferido ao centavo por funcionário | Obrigatória | Estouro do limite é o erro central e bloqueante. |
| Contrato duplicado contado uma vez e marcado bloqueante | Obrigatória | Descontar duas vezes do holerite e dano direto ao funcionário. |
| Contrato encerrado e competência divergente nomeados | Obrigatória | Continuar descontando encerrado negativada quem pagou. |
| Dado de contrato e salário só na máquina do DP | Obrigatória | Dado pessoal e financeiro em servidor alheio reprova o produto. |
| Divergência com a folha anterior: novo, saiu e parcela que mudou | Unidimensional | Quanto mais comparação, menos surpresa mensal. |
| Checklist de lançamento e repasse com responsável por item | Unidimensional | Organiza rubrica 9253, holerite, repasse e arquivo. |
| Trilha de auditoria encadeada por hash com verificação de integridade | Atrativa | Provar depois o que foi conferido surpreende quem vivia de planilha. |
| Exemplo fictício rotulado com estouro, duplicado e encerrado | Atrativa | Ver a dor montada ensina em segundos sem dado real. |
| Gráfico decorativo de contratos sem exceção acionável | Indiferente | Não muda lançamento; só com justificativa de leitura registrada. |
| Desconto automático sugerido acima do limite para quitar mais rápido | Reversa | DP e funcionário rejeitam, com razão; limite legal não é sugestão, fora sem justificativa. |

## CD3: custo de atraso dividido pela duração (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; não é receita medida nem promessa). Duração é o tempo até resultado utilizável, em semanas. Razão é custo dividido pela duração. Fila ordenada da maior razão para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duração até resultado utilizável (semanas) | Razão CD3 |
|---|---|---|---|---|
| 1 | Renovar regras com fonte antes do vencimento de 31/03/2027 (limite, rubrica e contexto) | 90 | 1 | 90,0 |
| 2 | Aviso de regra vencida na abertura com pedido de confirmação na fonte oficial | 70 | 1 | 70,0 |
| 3 | Relatório de repasse por instituição financeira | 60 | 2 | 30,0 |
| 4 | Importação de mais layouts do arquivo de contratos com mapeamento assistido | 50 | 3 | 16,7 |
| 5 | Conferência de várias empresas com exceções consolidadas | 40 | 4 | 10,0 |

## Pré-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que não fazer. Causas plausíveis e específicas, cada uma convertida em mitigação, sinal precoce ou decisão com dono:

1. Causa: Arquivo de contratos vem com remuneração disponível errada e o limite calculado nasce errado. Resposta: Mitigação: remuneração divergente entre contratos vira exceção nomeada; dono: mantenedor.
2. Causa: Limite de 35% ou rubrica 9253 muda e a regra velha continua valendo na tela. Resposta: Sinal precoce: validade até 31/03/2027 vencendo; mitigação: interface declara vencimento e pede fonte oficial; dono: mantenedor.
3. Causa: CSV hostil com fórmula na parcela contamina exportação aberta em planilha. Resposta: Mitigação: fórmula recusada na entrada e neutralizada na exportação; dono: mantenedor.
4. Causa: Checklist completo e lido como repasse pago. Resposta: Decisão: checklist registra plano e responsável, nunca comprovante de pagamento; dono: mantenedor.
5. Causa: Exemplo fictício e confundido com empresa real em apresentação. Resposta: Mitigação: rótulo de fictício na abertura e nenhum dado real no repositório; dono: mantenedor.

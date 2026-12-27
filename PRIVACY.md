# Privacidade — Folha Consignado

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.
- **Atualização do app desktop:** o aplicativo empacotado consulta as
  Releases do GitHub para verificar versão nova (electron-updater).
  A requisição leva o endereço IP e a versão do app ao GitHub, sem
  nenhum dado do estado local, que nunca sai da máquina. A demo web
  não faz essa consulta.

## Programa de governança em privacidade (LGPD, art. 50), 2026-12-27

O arquivo importado traz matrícula, nome, contrato, instituição, parcela e remuneração disponível de cada empregado; a conferência, o checklist de lançamento e a trilha com hash ficam locais. Regras do programa: nome só aparece para identificar a linha divergente, relatório exportado neutraliza fórmula de planilha, trilha registra ação sem copiar o arquivo inteiro e nada é enviado ao Emprega Brasil ou ao eSocial por este produto. Risco central é a lista de endividados vazar e virar constrangimento ou fraude; salvaguardas são arquivo local restrito, minimização na exportação, duplicado contado uma vez e encerrado fora do desconto. Plano de incidente: conter a cópia vazada, avisar o responsável pela folha, avaliar comunicação aos titulares e à ANPD conforme o art. 48 e registrar pelo `SECURITY.md`. Efetividade demonstrável: testes de importação, trilha e IPC no CI e revisão do programa a cada rotação de especialistas.

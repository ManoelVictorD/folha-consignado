# ADR 0001 — Registro de decisões de arquitetura

Status: aceito (2026-12-18, elevação ESP-02).

## Contexto
Conferência local do consignado CLT (Crédito do Trabalhador) na folha: importa o arquivo de contratos, confere o limite de 35% da remuneração disponível, duplicados, encerrados e divergência com a folha anterior, com checklist de lançamento (rubrica eSocial 9253) e repasse e trilha de auditoria — 100% local, grátis, em pt-BR. evolui com auditorias recorrentes de especialistas
(ESP-01–21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco)
depende do núcleo, nunca o contrário (fitness conferida nos testes).

## Consequência
Histórico auditável; revisão de arquitetura compara código × ADR.

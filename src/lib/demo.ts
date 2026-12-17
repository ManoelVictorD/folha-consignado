// Exemplo fictício rotulado — empresa e funcionários inventados, só para a
// demonstração abrir com a dor visível: um funcionário acima do limite de
// 35%, um exatamente no limite, um contrato duplicado, um encerrado e
// divergências com a folha anterior. Nenhum dado pessoal real.
import { CHECKLIST_PADRAO, registrarEvento, type Contrato, type Estado } from './core';

const contratos: Contrato[] = [
  { matricula: '1001', nome: 'Ana Souza (fictícia)', contrato: 'CT-9001', instituicao: 'Banco Exemplo', parcelaCentavos: 45_000, remuneracaoDisponivelCentavos: 300_000, competencia: '2026-12', situacao: 'ativo', parcelasRestantes: 18 },
  { matricula: '1002', nome: 'Bruno Lima (fictício)', contrato: 'CT-9002', instituicao: 'Banco Exemplo', parcelaCentavos: 70_000, remuneracaoDisponivelCentavos: 200_000, competencia: '2026-12', situacao: 'ativo', parcelasRestantes: 12 },
  { matricula: '1003', nome: 'Carla Reis (fictícia)', contrato: 'CT-9003', instituicao: 'Financeira Exemplo', parcelaCentavos: 80_000, remuneracaoDisponivelCentavos: 200_000, competencia: '2026-12', situacao: 'ativo', parcelasRestantes: 24 },
  { matricula: '1003', nome: 'Carla Reis (fictícia)', contrato: 'CT-9003', instituicao: 'Financeira Exemplo', parcelaCentavos: 80_000, remuneracaoDisponivelCentavos: 200_000, competencia: '2026-12', situacao: 'ativo', parcelasRestantes: 24 },
  { matricula: '1004', nome: 'Diego Melo (fictício)', contrato: 'CT-9004', instituicao: 'Banco Exemplo', parcelaCentavos: 30_000, remuneracaoDisponivelCentavos: 250_000, competencia: '2026-12', situacao: 'encerrado', parcelasRestantes: 0 },
  { matricula: '1005', nome: 'Elisa Prado (fictícia)', contrato: 'CT-9005', instituicao: 'Financeira Exemplo', parcelaCentavos: 52_500, remuneracaoDisponivelCentavos: 210_000, competencia: '2026-12', situacao: 'ativo', parcelasRestantes: 9 },
];

const anteriores: Contrato[] = [
  { matricula: '1001', nome: 'Ana Souza (fictícia)', contrato: 'CT-9001', instituicao: 'Banco Exemplo', parcelaCentavos: 45_000, remuneracaoDisponivelCentavos: 300_000, competencia: '2026-11', situacao: 'ativo', parcelasRestantes: 19 },
  { matricula: '1002', nome: 'Bruno Lima (fictício)', contrato: 'CT-9002', instituicao: 'Banco Exemplo', parcelaCentavos: 65_000, remuneracaoDisponivelCentavos: 200_000, competencia: '2026-11', situacao: 'ativo', parcelasRestantes: 13 },
  { matricula: '1006', nome: 'Fábio Nunes (fictício)', contrato: 'CT-9006', instituicao: 'Banco Exemplo', parcelaCentavos: 40_000, remuneracaoDisponivelCentavos: 220_000, competencia: '2026-11', situacao: 'ativo', parcelasRestantes: 6 },
];

export const ESTADO_DEMO: Estado = {
  versao: 1,
  empresa: 'Padaria Trigo Bom (fictícia)',
  competencia: '2026-12',
  contratos,
  anteriores,
  checklist: CHECKLIST_PADRAO.map((item, indice) => ({
    ...item,
    responsavel: 'Marina (DP)',
    feito: indice < 2,
  })),
  trilha: registrarEvento([], 'exemplo-carregado', 'Exemplo fictício carregado para demonstração.', '2026-12-17T08:00:00.000Z'),
};

export const ESTADO_VAZIO: Estado = {
  versao: 1,
  empresa: '',
  competencia: '2026-12',
  contratos: [],
  anteriores: [],
  checklist: CHECKLIST_PADRAO.map((item) => ({ ...item })),
  trilha: [],
};

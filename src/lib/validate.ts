// Validação Zod — renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import { LIMITES, competenciaValida } from './core';

const centavos = z.number().int().min(0).max(LIMITES.valorCentavos);
const textoCurto = z.string().trim().max(LIMITES.campo);

export const contratoSchema = z.object({
  matricula: textoCurto.min(1),
  nome: textoCurto.min(1),
  contrato: textoCurto.min(1),
  instituicao: textoCurto,
  parcelaCentavos: centavos,
  remuneracaoDisponivelCentavos: centavos,
  competencia: z.string().refine(competenciaValida, 'competência inválida'),
  situacao: z.enum(['ativo', 'encerrado']),
  parcelasRestantes: z.number().int().min(0).max(999),
});

export const itemChecklistSchema = z.object({
  id: z.string().trim().min(1).max(60),
  descricao: z.string().trim().max(300),
  responsavel: z.string().trim().max(80),
  feito: z.boolean(),
});

export const eventoTrilhaSchema = z.object({
  seq: z.number().int().min(1),
  quando: z.string().trim().max(40),
  acao: z.string().trim().max(80),
  detalhe: z.string().trim().max(500),
  hashAnterior: z.string().trim().max(32),
  hash: z.string().trim().max(32),
});

export const estadoSchema = z.object({
  versao: z.literal(1),
  empresa: z.string().trim().max(LIMITES.empresa),
  competencia: z.string().refine(competenciaValida, 'competência inválida'),
  contratos: z.array(contratoSchema).max(LIMITES.csvLinhas),
  anteriores: z.array(contratoSchema).max(LIMITES.csvLinhas),
  checklist: z.array(itemChecklistSchema).max(LIMITES.checklist),
  trilha: z.array(eventoTrilhaSchema).max(LIMITES.trilha),
});

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    const parsed = estadoSchema.safeParse(JSON.parse(texto));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

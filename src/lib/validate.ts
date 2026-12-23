// Validação Zod — renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import { CHECKLIST_PADRAO, LIMITES, competenciaValida, registrarEvento } from './core';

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

// Migração entre versões com rollback (2026-12-23): estado antigo
// sem versao ou com versao 0, contratos sem instituição e sem
// parcelas restantes, sem anteriores, checklist e trilha, sobe para
// a versão 1 com valores seguros e evento de migração na trilha nova.
// Versão futura ou forma desconhecida continua recusada. O rollback
// é a cópia do estado anterior à migração, restaurada e conferida
// pelo drill automatizado na suíte.
const contratoLegadoSchema = contratoSchema.extend({
  instituicao: textoCurto.optional(),
  parcelasRestantes: z.number().int().min(0).max(999).optional(),
});

const estadoLegadoSchema = z.object({
  versao: z.literal(0).optional(),
  empresa: z.string().trim().max(LIMITES.empresa),
  competencia: z.string().refine(competenciaValida, 'competência inválida'),
  contratos: z.array(contratoLegadoSchema).max(LIMITES.csvLinhas),
  anteriores: z.array(contratoLegadoSchema).max(LIMITES.csvLinhas).optional(),
  checklist: z.array(itemChecklistSchema).max(LIMITES.checklist).optional(),
  trilha: z.array(eventoTrilhaSchema).max(LIMITES.trilha).optional(),
});

export function migrarEstado(bruto: unknown, quando = '2026-12-23T00:00:00.000Z') {
  const atual = estadoSchema.safeParse(bruto);
  if (atual.success) return atual.data;
  const legado = estadoLegadoSchema.safeParse(bruto);
  if (!legado.success) return null;
  const completar = (contratos: z.infer<typeof contratoLegadoSchema>[]) =>
    contratos.map((contrato) => ({
      ...contrato,
      instituicao: contrato.instituicao ?? '',
      parcelasRestantes: contrato.parcelasRestantes ?? 0,
    }));
  const migrado = {
    versao: 1 as const,
    empresa: legado.data.empresa,
    competencia: legado.data.competencia,
    contratos: completar(legado.data.contratos),
    anteriores: completar(legado.data.anteriores ?? []),
    checklist: legado.data.checklist
      ?? CHECKLIST_PADRAO.map((item) => ({ ...item })),
    trilha: legado.data.trilha && legado.data.trilha.length > 0
      ? legado.data.trilha
      : registrarEvento([], 'migracao-versao', 'Estado antigo migrado para a versão 1.', quando),
  };
  const conferido = estadoSchema.safeParse(migrado);
  return conferido.success ? conferido.data : null;
}

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    return migrarEstado(JSON.parse(texto));
  } catch {
    return null;
  }
}

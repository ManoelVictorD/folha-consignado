import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  conferir, formatarBRL, limiteCentavos, parseContratosCsv,
  parseValorCentavos, type Contrato,
} from '../core';

describe('propriedades (fuzz)', () => {
  it('parser de CSV nunca lança exceção com texto arbitrário', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 2000 }), (texto) => {
        const resultado = parseContratosCsv(texto);
        expect(Array.isArray(resultado.contratos)).toBe(true);
        expect(Array.isArray(resultado.erros)).toBe(true);
      }),
      { numRuns: 200 },
    );
  });

  it('valor formatado volta ao mesmo centavo', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 10_000_000 }), (centavos) => {
        expect(parseValorCentavos(formatarBRL(centavos))).toBe(centavos);
      }),
      { numRuns: 200 },
    );
  });

  it('limite nunca passa de 35% e excedente é coerente', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1_000_000 }),
        fc.integer({ min: 1, max: 1_000_000 }),
        (remuneracao, parcela) => {
          const limite = limiteCentavos(remuneracao);
          expect(limite * 10_000).toBeLessThanOrEqual(remuneracao * 3_500);
          const contrato: Contrato = {
            matricula: '1', nome: 'Fuzz', contrato: 'CT-F', instituicao: 'Banco',
            parcelaCentavos: parcela, remuneracaoDisponivelCentavos: remuneracao,
            competencia: '2026-12', situacao: 'ativo', parcelasRestantes: 1,
          };
          const linha = conferir([contrato], '2026-12', []).linhas[0];
          expect(linha.excedenteCentavos).toBe(Math.max(0, parcela - limite));
          if (remuneracao > 0 && parcela <= limite) expect(linha.situacao).not.toBe('excede');
        },
      ),
      { numRuns: 200 },
    );
  });

  it('arquivo grande de contratos válidos confere sem travar', () => {
    const linhas = ['matricula;nome;contrato;instituicao;parcela;remuneracao_disponivel;competencia;situacao;parcelas_restantes'];
    for (let i = 0; i < 2000; i++) {
      linhas.push(`${1000 + i};Funcionário ${i};CT-${i};Banco;100,00;2.000,00;2026-12;ativo;12`);
    }
    const { contratos, erros } = parseContratosCsv(linhas.join('\n'));
    expect(erros).toEqual([]);
    expect(conferir(contratos, '2026-12', []).totalFuncionarios).toBe(2000);
  });
});

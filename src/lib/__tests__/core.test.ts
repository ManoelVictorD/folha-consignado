import { describe, expect, it } from 'vitest';
import {
  conferir, csvExemplo, dataValida, exportarConferenciaCsv, formatarBRL,
  formatarPercentualBps, limiteCentavos, neutralizarFormula, parseContratosCsv,
  parseValorCentavos, registrarEvento, regraVencida, relatorioTexto,
  verificarTrilha, type Contrato,
} from '../core';
import { ESTADO_DEMO, ESTADO_VAZIO } from '../demo';
import { importarJSON } from '../validate';

const base: Contrato = {
  matricula: '1', nome: 'Teste', contrato: 'CT-1', instituicao: 'Banco',
  parcelaCentavos: 35_000, remuneracaoDisponivelCentavos: 100_000,
  competencia: '2026-12', situacao: 'ativo', parcelasRestantes: 10,
};

describe('dinheiro', () => {
  it('formata e lê valores pt-BR', () => {
    expect(formatarBRL(123_456)).toBe('R$ 1.234,56');
    expect(formatarBRL(-500)).toBe('-R$ 5,00');
    expect(formatarBRL(0)).toBe('R$ 0,00');
    expect(parseValorCentavos('1.234,56')).toBe(123_456);
    expect(parseValorCentavos('R$ 700,00')).toBe(70_000);
    expect(parseValorCentavos('1234.56')).toBe(123_456);
    expect(parseValorCentavos('=1+1')).toBeNull();
    expect(parseValorCentavos('-10,00')).toBeNull();
    expect(parseValorCentavos('abc')).toBeNull();
    expect(formatarPercentualBps(3500)).toBe('35,00%');
    expect(formatarPercentualBps(null)).toBe('—');
  });
  it('limite de 35% arredonda para baixo ao centavo', () => {
    expect(limiteCentavos(200_000)).toBe(70_000);
    expect(limiteCentavos(100_001)).toBe(35_000);
    expect(limiteCentavos(0)).toBe(0);
  });
});

describe('CSV de contratos', () => {
  it('importa o exemplo documentado', () => {
    const { contratos, erros } = parseContratosCsv(csvExemplo());
    expect(erros).toEqual([]);
    expect(contratos).toHaveLength(3);
    expect(contratos[0].parcelaCentavos).toBe(45_000);
  });
  it('aceita vírgula, aspas e cabeçalho com acento', () => {
    const csv = 'matrícula,nome,contrato,instituição,parcela,remuneração_disponível,competência,situação,parcelas_restantes\n'
      + '9,"Silva, Maria",CT-9,Banco,"450,00","3.000,00",2026-12,ativo,5';
    const { contratos, erros } = parseContratosCsv(csv);
    expect(erros).toEqual([]);
    expect(contratos[0].nome).toBe('Silva, Maria');
  });
  it('recusa arquivo vazio, gigante, com byte nulo e cabeçalho errado', () => {
    expect(parseContratosCsv('').erros[0]).toContain('vazio');
    expect(parseContratosCsv('x'.repeat(2_000_001)).erros[0]).toContain('grande demais');
    expect(parseContratosCsv('a\0b').erros[0]).toContain('byte nulo');
    expect(parseContratosCsv('foo;bar\n1;2').erros[0]).toContain('Cabeçalho');
    const muitas = ['matricula;nome;contrato;parcela;remuneracao_disponivel;competencia;situacao',
      ...Array.from({ length: 5001 }, (_, i) => `${i};N;CT-${i};10,00;100,00;2026-12;ativo`)].join('\n');
    expect(parseContratosCsv(muitas).erros[0]).toContain('linhas demais');
  });
  it('coleta erro por linha sem derrubar as válidas (CSV malformado e fórmula)', () => {
    const csv = [
      'matricula;nome;contrato;instituicao;parcela;remuneracao_disponivel;competencia;situacao;parcelas_restantes',
      '1;Ok;CT-1;Banco;100,00;1.000,00;2026-12;ativo;3',
      '2;Formula;CT-2;Banco;=SOMA(A1:A9);1.000,00;2026-12;ativo;3',
      '3;Curta;CT-3',
      '4;Data;CT-4;Banco;100,00;1.000,00;2026-13;ativo;3',
      '5;Situacao;CT-5;Banco;100,00;1.000,00;2026-12;pendente;3',
      `6;${'x'.repeat(201)};CT-6;Banco;100,00;1.000,00;2026-12;ativo;3`,
    ].join('\n');
    const { contratos, erros } = parseContratosCsv(csv);
    expect(contratos).toHaveLength(1);
    expect(erros).toHaveLength(5);
    expect(erros.join(' ')).toContain('parcela inválida');
  });
});

describe('conferência', () => {
  it('exatamente 35% é no-limite, um centavo acima excede', () => {
    const noLimite = conferir([base], '2026-12', []);
    expect(noLimite.linhas[0].situacao).toBe('no-limite');
    expect(noLimite.bloqueantes).toBe(0);
    const acima = conferir([{ ...base, parcelaCentavos: 35_001 }], '2026-12', []);
    expect(acima.linhas[0].situacao).toBe('excede');
    expect(acima.linhas[0].excedenteCentavos).toBe(1);
    expect(acima.bloqueantes).toBe(1);
  });
  it('soma vários contratos do mesmo funcionário', () => {
    const resultado = conferir(
      [base, { ...base, contrato: 'CT-2', parcelaCentavos: 1_000 }],
      '2026-12', [],
    );
    expect(resultado.linhas[0].totalParcelasCentavos).toBe(36_000);
    expect(resultado.linhas[0].situacao).toBe('excede');
  });
  it('duplicado conta uma vez e bloqueia; encerrado não desconta', () => {
    const resultado = conferir(
      [base, { ...base }, { ...base, contrato: 'CT-3', situacao: 'encerrado' }],
      '2026-12', [],
    );
    expect(resultado.totalContratosAtivos).toBe(1);
    expect(resultado.excecoes.map((e) => e.tipo)).toContain('duplicado');
    expect(resultado.excecoes.map((e) => e.tipo)).toContain('encerrado');
  });
  it('sem remuneração bloqueia; competência divergente avisa', () => {
    const resultado = conferir(
      [{ ...base, remuneracaoDisponivelCentavos: 0, competencia: '2026-11' }],
      '2026-12', [],
    );
    expect(resultado.linhas[0].situacao).toBe('sem-remuneracao');
    expect(resultado.excecoes.map((e) => e.tipo)).toEqual(
      expect.arrayContaining(['sem-remuneracao', 'competencia-divergente']),
    );
  });
  it('divergência com a folha anterior: novo, saiu e valor alterado', () => {
    const anterior: Contrato[] = [
      { ...base, parcelaCentavos: 30_000, competencia: '2026-11' },
      { ...base, contrato: 'CT-9', matricula: '9', competencia: '2026-11' },
    ];
    const resultado = conferir(
      [base, { ...base, contrato: 'CT-2', parcelaCentavos: 1_000 }],
      '2026-12', anterior,
    );
    const tipos = resultado.excecoes.map((e) => e.tipo);
    expect(tipos).toContain('valor-alterado');
    expect(tipos).toContain('novo');
    expect(tipos).toContain('saiu');
  });
  it('remuneração divergente usa a menor', () => {
    const resultado = conferir(
      [base, { ...base, contrato: 'CT-2', parcelaCentavos: 100, remuneracaoDisponivelCentavos: 50_000 }],
      '2026-12', [],
    );
    expect(resultado.linhas[0].remuneracaoDisponivelCentavos).toBe(50_000);
    expect(resultado.excecoes.map((e) => e.tipo)).toContain('remuneracao-divergente');
  });
  it('exemplo fictício mostra a dor: bloqueantes e atenções', () => {
    const resultado = conferir(ESTADO_DEMO.contratos, ESTADO_DEMO.competencia, ESTADO_DEMO.anteriores);
    expect(resultado.bloqueantes).toBeGreaterThanOrEqual(2);
    expect(resultado.atencoes).toBeGreaterThanOrEqual(3);
    expect(resultado.linhas.find((l) => l.matricula === '1002')?.situacao).toBe('no-limite');
    expect(resultado.linhas.find((l) => l.matricula === '1003')?.situacao).toBe('excede');
  });
  it('mesa vazia confere vazia', () => {
    const resultado = conferir([], '2026-12', []);
    expect(resultado.linhas).toEqual([]);
    expect(resultado.totalDescontoCentavos).toBe(0);
  });
});

describe('trilha, exportação e frescor', () => {
  it('trilha encadeada verifica e detecta adulteração', () => {
    let trilha = registrarEvento([], 'importacao', '3 contratos', '2026-12-17T10:00:00.000Z');
    trilha = registrarEvento(trilha, 'checklist-feito', 'item', '2026-12-17T10:01:00.000Z');
    expect(verificarTrilha(trilha)).toBe(true);
    const adulterada = trilha.map((e, i) => (i === 0 ? { ...e, detalhe: 'outro' } : e));
    expect(verificarTrilha(adulterada)).toBe(false);
  });
  it('exportação neutraliza fórmula e carrega a rubrica 9253', () => {
    expect(neutralizarFormula('=SOMA(A1)')).toBe("'=SOMA(A1)");
    expect(neutralizarFormula('@import')).toBe("'@import");
    expect(neutralizarFormula('Ana')).toBe('Ana');
    const resultado = conferir([{ ...base, nome: '=perigoso' }], '2026-12', []);
    const csv = exportarConferenciaCsv(resultado, '2026-12');
    expect(csv).toContain("'=perigoso");
    expect(csv).toContain('9253');
  });
  it('relatório declara que não lança no eSocial', () => {
    const resultado = conferir(ESTADO_DEMO.contratos, '2026-12', ESTADO_DEMO.anteriores);
    const texto = relatorioTexto(ESTADO_DEMO, resultado);
    expect(texto).toContain('não lança nada no eSocial');
    expect(texto).toContain('cadeia íntegra');
  });
  it('frescor: regra vence depois da validade', () => {
    expect(regraVencida('2027-03-31')).toBe(false);
    expect(regraVencida('2027-04-01')).toBe(true);
    expect(dataValida('2026-02-29')).toBe(false);
    expect(dataValida('2026-12-17')).toBe(true);
  });
  it('JSON importado é validado por schema', () => {
    expect(importarJSON(JSON.stringify(ESTADO_VAZIO))?.versao).toBe(1);
    expect(importarJSON('{"versao":2}')).toBeNull();
    expect(importarJSON('não é json')).toBeNull();
    expect(importarJSON('x'.repeat(5_000_001))).toBeNull();
  });
});

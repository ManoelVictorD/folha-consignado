import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { conferir, limiteCentavos, type Contrato } from '../core';
import { FreioAtualizacaoConsignado } from '../freioAtualizacaoConsignado';

// ESP-14 (A183, ISTQB 4.2.1): partição de equivalência sobre a
// situacao da linha da conferencia do consignado. Modelo: seis
// particoes sem sobreposição sobre (parcela, remuneração), incluindo
// a inválida sem remuneração. Cobertura declarada: 6 de 6 particoes.
const contrato = (p: Partial<Contrato>): Contrato => ({
  matricula: 'M1', nome: 'Pessoa Teste', contrato: 'C1', instituicao: 'Banco',
  parcelaCentavos: 10000, remuneracaoDisponivelCentavos: 100000,
  competencia: '2026-12', situacao: 'ativo', parcelasRestantes: 12, ...p,
});
const situacao = (c: Contrato) => conferir([c], '2026-12', []).linhas[0].situacao;

describe('partição de equivalência: linha do consignado', () => {
  it('ok: parcela abaixo dos 35 por cento', () => {
    expect(situacao(contrato({ parcelaCentavos: 20000 }))).toBe('ok');
  });
  it('no limite: parcela igual ao teto de 35 por cento', () => {
    expect(limiteCentavos(100000)).toBe(35000);
    expect(situacao(contrato({ parcelaCentavos: 35000 }))).toBe('no-limite');
  });
  it('excede: um centavo acima do teto', () => {
    expect(situacao(contrato({ parcelaCentavos: 35001 }))).toBe('excede');
  });
  it('parcela zerada de contrato ativo não excede nem trava', () => {
    expect(situacao(contrato({ parcelaCentavos: 0 }))).toBe('ok');
  });
  it('inválida: parcela sem remuneração disponível', () => {
    expect(situacao(contrato({ remuneracaoDisponivelCentavos: 0 }))).toBe('sem-remuneracao');
  });
  it('sem desconto: só contrato encerrado, nenhum ativo', () => {
    const r = conferir([contrato({ situacao: 'encerrado' })], '2026-12', []);
    expect(r.linhas[0].situacao).toBe('sem-desconto');
    expect(r.linhas[0].totalParcelasCentavos).toBe(0);
  });
});

// ESP-10 (A183): a checagem de atualização recusa local sob sobrecarga.
describe('freio da atualização do consignado', () => {
  it('recusa sem rede depois de recusas seguidas e libera na janela nova', () => {
    const freio = new FreioAtualizacaoConsignado(0);
    for (let i = 0; i < 20; i += 1) freio.podeChamar(i * 1000, 0.999);
    expect(freio.podeChamar(21000, 0)).toBe(false);
    expect(freio.podeChamar(4 * 3600 * 1000 + 1, 0)).toBe(true);
  });
});

// ESP-08 (A183): fuse RunAsNode desativado no empacotamento, para o
// binário entregue ignorar ELECTRON_RUN_AS_NODE. A prova no binário
// e scripts/verificar-fuses.mjs no CI; esta trava guarda a config.
describe('fuse RunAsNode desativado', () => {
  it('package.json declara runAsNode falso e o verificador espera 0', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
    expect(pkg.build.electronFuses.runAsNode).toBe(false);
    const verificador = readFileSync('scripts/verificar-fuses.mjs', 'utf-8');
    expect(verificador).toContain("0: '0'");
    expect(verificador).toContain('runAsNode');
  });
});

describe('freio completo: aceitos, contadores e memória entre aberturas', () => {
  it('aceitando nunca recusa e os contadores contam os dois lados', () => {
    const freio = new FreioAtualizacaoConsignado(1000);
    for (let i = 0; i < 4; i += 1) {
      expect(freio.podeChamar(1000 + i, 0)).toBe(true);
      freio.registrarAceito(1000 + i);
    }
    expect(freio.probabilidadeRecusa(2000)).toBe(0);
    expect(freio.contadores()).toEqual({ inicioJanelaMs: 1000, tentados: 4, aceitos: 4 });
  });
  it('contadores salvos dentro da janela são restaurados', () => {
    const salvo = { inicioJanelaMs: 0, tentados: 20, aceitos: 0 };
    const freio = new FreioAtualizacaoConsignado(5000, salvo);
    expect(freio.podeChamar(6000, 0)).toBe(false);
    const vencido = new FreioAtualizacaoConsignado(14400000 + 1, salvo);
    expect(vencido.podeChamar(14400000 + 2, 0)).toBe(true);
    expect(vencido.contadores().tentados).toBe(1);
  });
});

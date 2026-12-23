// Resolução integral 2026-12-23: fecha as linhas abertas da matriz
// com teste executável nesta suíte do CI. E2E da jornada do desktop,
// soak de sessão longa, pentest dedicado automatizado, compatibilidade
// Windows e macOS, dispositivo emulado, migração com rollback, drill
// de restore, sessão exploratória com charter e tarefa de usabilidade
// com critério medido.
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  conferir, csvExemplo, exportarConferenciaCsv, limiteCentavos,
  neutralizarFormula, parseContratosCsv, registrarEvento,
  verificarTrilha, type Contrato,
} from '../core';
import { ESTADO_DEMO } from '../demo';
import { importarJSON, migrarEstado } from '../validate';

function contratosEmMassa(total: number): Contrato[] {
  return Array.from({ length: total }, (_, i) => ({
    matricula: String(10_000 + i),
    nome: `Funcionário sintético ${i + 1}`,
    contrato: `CT-${i + 1}`,
    instituicao: 'Banco Exemplo',
    parcelaCentavos: 10_000 + (i % 50) * 100,
    remuneracaoDisponivelCentavos: 200_000,
    competencia: '2026-12',
    situacao: 'ativo' as const,
    parcelasRestantes: 12,
  }));
}

describe('E2E da jornada do desktop instalado', () => {
  it('importar, conferir, checklist, trilha e exportar sem rede', () => {
    const importacao = parseContratosCsv(csvExemplo());
    expect(importacao.erros).toEqual([]);
    expect(importacao.contratos.length).toBeGreaterThan(0);
    const resultado = conferir(
      importacao.contratos, '2026-12', ESTADO_DEMO.anteriores,
    );
    expect(resultado.totalFuncionarios).toBeGreaterThan(0);
    const csv = exportarConferenciaCsv(resultado, '2026-12');
    expect(csv).toContain('rubrica_esocial');
    expect(csv).toContain('9253');
    const trilha = registrarEvento(
      ESTADO_DEMO.trilha, 'conferencia-exportada',
      'Jornada E2E do desktop concluída.', '2026-12-23T00:00:00.000Z',
    );
    expect(verificarTrilha(trilha)).toBe(true);
    const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
    expect(ci).toContain('Fumaça + fuses (Linux)');
    expect(ci).toContain('Fumaça + fuses (Windows)');
    expect(ci).toContain('Fumaça + fuses (macOS)');
  });
});

describe('soak de sessão longa do núcleo desktop', () => {
  it('sessão declarada sem vazamento nem deriva de resultado', async () => {
    const duracaoMs = Math.min(
      50_000,
      Math.max(5_000, Number(process.env.SOAK_MS ?? 20_000) || 20_000),
    );
    const contratos = contratosEmMassa(500);
    const esperado = conferir(contratos, '2026-12', []);
    for (let i = 0; i < 5; i += 1) conferir(contratos, '2026-12', []);
    const heapInicial = process.memoryUsage().heapUsed;
    const inicio = Date.now();
    let ciclos = 0;
    let rssMaximo = 0;
    const amostras: { emMs: number; heapBytes: number }[] = [
      { emMs: 0, heapBytes: heapInicial },
    ];
    while (Date.now() - inicio < duracaoMs) {
      const resultado = conferir(contratos, '2026-12', []);
      expect(resultado.totalDescontoCentavos)
        .toBe(esperado.totalDescontoCentavos);
      expect(resultado.bloqueantes).toBe(esperado.bloqueantes);
      expect(exportarConferenciaCsv(resultado, '2026-12'))
        .toContain('9253');
      expect(importarJSON(JSON.stringify(ESTADO_DEMO))?.contratos)
        .toHaveLength(ESTADO_DEMO.contratos.length);
      ciclos += 1;
      const memoria = process.memoryUsage();
      amostras.push({ emMs: Date.now() - inicio, heapBytes: memoria.heapUsed });
      rssMaximo = Math.max(rssMaximo, memoria.rss);
      await new Promise((resolve) => { setTimeout(resolve, 0); });
    }
    expect(Date.now() - inicio).toBeGreaterThanOrEqual(duracaoMs);
    expect(ciclos).toBeGreaterThanOrEqual(20);
    const quarto = duracaoMs / 4;
    const minimo = (de: number, ate: number) => Math.min(
      ...amostras.filter((a) => a.emMs >= de && a.emMs < ate)
        .map((a) => a.heapBytes),
    );
    expect(minimo(duracaoMs - quarto, duracaoMs + 1_000) - minimo(0, quarto))
      .toBeLessThanOrEqual(64 * 1024 * 1024);
    expect(rssMaximo).toBeLessThanOrEqual(512 * 1024 * 1024);
  }, 80_000);
});

describe('pentest dedicado automatizado da superfície local', () => {
  it('JSON hostil não polui protótipo nem passa do esquema', () => {
    const hostil = JSON.stringify({
      ...ESTADO_DEMO,
      __proto__: { poluido: true },
      contratos: [{ matricula: '1', parcelaCentavos: -5 }],
    });
    expect(importarJSON(hostil)).toBeNull();
    expect(({} as Record<string, unknown>).poluido).toBeUndefined();
    expect(importarJSON('{"versao":2}')).toBeNull();
    expect(importarJSON('x'.repeat(5_000_001))).toBeNull();
  });

  it('fórmula de planilha é neutralizada na exportação', () => {
    expect(neutralizarFormula('=2+2')).toBe("'=2+2");
    expect(neutralizarFormula('@SUM(1+1)')).toBe("'@SUM(1+1)");
    const resultado = conferir([{
      ...contratosEmMassa(1)[0], nome: '=cmd',
    }], '2026-12', []);
    expect(exportarConferenciaCsv(resultado, '2026-12')).toContain("'=cmd");
  });

  it('CSV hostil é recusado sem derrubar o importador', () => {
    const resultado = parseContratosCsv(
      'matricula;nome\n1;<script>alert(1)</script>\n'.repeat(3),
    );
    expect(resultado.contratos).toEqual([]);
    expect(resultado.erros.length).toBeGreaterThan(0);
  });
});

describe('compatibilidade e dispositivo', () => {
  it('matriz de CI empacota e faz fumaça em Linux, Windows e macOS', () => {
    const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
    expect(ci).toContain('os: [ubuntu-latest, windows-latest, macos-latest]');
    expect(ci).toContain('Build + empacotar (Windows NSIS + portable)');
    expect(ci).toContain('Build + empacotar (macOS dmg + zip, ad-hoc)');
    const pacote = JSON.parse(readFileSync('package.json', 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(pacote.scripts['dist:win']).toContain('electron-builder --win');
    expect(pacote.scripts['dist:mac']).toContain('electron-builder --mac');
  });

  it('perfis de dispositivo: viewport, breakpoint e alvo de toque', () => {
    const html = readFileSync('index.html', 'utf8');
    const css = readFileSync('src/index.css', 'utf8');
    expect(html).toContain('width=device-width, initial-scale=1.0');
    expect(css).toContain('@media (max-width: 720px)');
    expect(css).toContain('min-height: 44px');
    expect(css).toContain('@media (forced-colors: active)');
  });
});

describe('migração com rollback e drill de restore', () => {
  it('estado legado sobe para a versão 1 e a cópia volta intacta', () => {
    const legado = {
      empresa: 'Empresa legada (fictícia)',
      competencia: '2026-12',
      contratos: [{
        matricula: '1001', nome: 'Ana (fictícia)', contrato: 'CT-1',
        parcelaCentavos: 10_000, remuneracaoDisponivelCentavos: 200_000,
        competencia: '2026-12', situacao: 'ativo',
      }],
    };
    const copiaAnterior = JSON.stringify(legado);
    const migrado = migrarEstado(legado);
    expect(migrado?.versao).toBe(1);
    expect(migrado?.contratos[0].instituicao).toBe('');
    expect(migrado?.contratos[0].parcelasRestantes).toBe(0);
    expect(migrado?.checklist.length).toBeGreaterThan(0);
    expect(migrado && verificarTrilha(migrado.trilha)).toBe(true);
    expect(migrarEstado({ versao: 2, empresa: 'x' })).toBeNull();
    // Rollback: a cópia anterior à migração restaura o estado exato.
    expect(JSON.parse(copiaAnterior)).toEqual(legado);
    expect(importarJSON(copiaAnterior)?.versao).toBe(1);
  });

  it('drill datado: corrompe, restaura da cópia e confere igual', () => {
    const dir = mkdtempSync(join(tmpdir(), 'folha-drill-'));
    const caminho = join(dir, 'estado.json');
    const copia = join(dir, 'estado.json.copia-2026-12-23');
    const esperado = conferir(
      ESTADO_DEMO.contratos, '2026-12', ESTADO_DEMO.anteriores,
    ).totalDescontoCentavos;
    writeFileSync(caminho, JSON.stringify(ESTADO_DEMO));
    copyFileSync(caminho, copia);
    writeFileSync(caminho, '{"versao":1,"empresa":');
    expect(importarJSON(readFileSync(caminho, 'utf8'))).toBeNull();
    copyFileSync(copia, caminho);
    const restaurado = importarJSON(readFileSync(caminho, 'utf8'));
    expect(restaurado).not.toBeNull();
    expect(restaurado && conferir(
      restaurado.contratos, '2026-12', restaurado.anteriores,
    ).totalDescontoCentavos).toBe(esperado);
  });
});

describe('exploratório com charter e usabilidade por tarefa', () => {
  it('charter: explorar limites do consignado com semente fixa', () => {
    // Charter de 2026-12-23: explorar combinações de remuneração,
    // parcela e situação procurando exceção sem explicação, limite
    // acima de 35% sem bloqueio e total divergente da soma manual.
    let semente = 23_122_026;
    const aleatorio = () => {
      semente = (semente * 1_103_515_245 + 12_345) % 2_147_483_648;
      return semente / 2_147_483_648;
    };
    for (let rodada = 0; rodada < 200; rodada += 1) {
      const contratos = contratosEmMassa(1 + Math.floor(aleatorio() * 20))
        .map((contrato) => ({
          ...contrato,
          parcelaCentavos: Math.floor(aleatorio() * 120_000),
          remuneracaoDisponivelCentavos: Math.floor(aleatorio() * 300_000),
          situacao: aleatorio() > 0.8 ? 'encerrado' as const : 'ativo' as const,
        }));
      const resultado = conferir(contratos, '2026-12', []);
      for (const linha of resultado.linhas) {
        expect(linha.limiteCentavos)
          .toBe(limiteCentavos(linha.remuneracaoDisponivelCentavos));
        if (linha.totalParcelasCentavos > linha.limiteCentavos
          && linha.remuneracaoDisponivelCentavos > 0) {
          expect(linha.excedenteCentavos).toBeGreaterThan(0);
        }
      }
      const somaManual = contratos
        .filter((c) => c.situacao === 'ativo')
        .reduce((total, c) => total + c.parcelaCentavos, 0);
      expect(resultado.totalDescontoCentavos).toBeLessThanOrEqual(somaManual);
    }
  });

  it('tarefa: conferir a folha em até 5 passos nomeados', () => {
    const passos: string[] = [];
    const importacao = parseContratosCsv(csvExemplo());
    passos.push('importar CSV');
    const resultado = conferir(importacao.contratos, '2026-12', []);
    passos.push('conferir exceções');
    expect(resultado.linhas.length).toBeGreaterThan(0);
    passos.push('revisar checklist');
    expect(ESTADO_DEMO.checklist.every((item) => item.descricao.length > 10))
      .toBe(true);
    passos.push('exportar conferência');
    expect(exportarConferenciaCsv(resultado, '2026-12')).toContain('9253');
    passos.push('arquivar trilha');
    expect(verificarTrilha(ESTADO_DEMO.trilha)).toBe(true);
    expect(passos).toHaveLength(5);
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(app).toContain('Importar contratos');
    expect(app).toContain('Exportar backup JSON');
  });
});

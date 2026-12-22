// IPC real (ESP-14): os três canais que electron/main.ts registra no
// ipcMain (estado:carregar, estado:salvar e app:info) são montados
// aqui com a mesma configuração do main (canalProtegido, remetente da
// janela principal, URL própria do protocolo do app e esquema de
// argumento de cada canal, inclusive estadoSchema no salvar) e
// chamados como o ipcMain chama. A guarda estática no fim amarra o
// teste ao registro real: canal novo ou registro sem canalProtegido
// no main reprova até este teste cobrir o canal.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  canalProtegido, esquemaDeUmArgumento, esquemaSemArgumentos,
  type EventoIpc,
} from '../ipcSeguranca';
import { estadoSchema } from '../validate';
import { ESTADO_DEMO } from '../demo';

const URL_APP = 'folhaconsignadoapp://app/index.html';
const senderJanelaPrincipal = { id: 'janela-principal' };

function eventoLegitimo(): EventoIpc {
  return {
    sender: senderJanelaPrincipal,
    senderFrame: { url: URL_APP, parent: null },
  };
}

const eventosHostis: [string, EventoIpc][] = [
  ['origem estranha', {
    sender: senderJanelaPrincipal,
    senderFrame: { url: 'https://exemplo.invalid/', parent: null },
  }],
  ['quadro embutido na URL própria', {
    sender: senderJanelaPrincipal,
    senderFrame: { url: URL_APP, parent: { url: URL_APP } },
  }],
  ['outra janela na URL própria', {
    sender: { id: 'outra-janela' },
    senderFrame: { url: URL_APP, parent: null },
  }],
  ['sem quadro remetente', { sender: senderJanelaPrincipal, senderFrame: null }],
  ['arquivo local fora do protocolo do app', {
    sender: senderJanelaPrincipal,
    senderFrame: { url: 'file:///tmp/outro/dist/index.html', parent: null },
  }],
];

function montarCanais() {
  const carregar = vi.fn<(evento: EventoIpc) => Promise<typeof ESTADO_DEMO>>(
    async () => ESTADO_DEMO,
  );
  const salvar = vi.fn<(evento: EventoIpc, estado: unknown) => Promise<boolean>>(
    async () => true,
  );
  const info = vi.fn<
    (evento: EventoIpc) => Promise<{ version: string; platform: string }>
  >(async () => ({ version: '1.0.0', platform: 'linux' }));
  const base = {
    urlPropria: () => URL_APP,
    senderEsperado: () => senderJanelaPrincipal,
  };
  return {
    carregar,
    salvar,
    info,
    canalCarregar: canalProtegido(
      { ...base, esquema: esquemaSemArgumentos, recusa: null },
      carregar,
    ),
    canalSalvar: canalProtegido(
      { ...base, esquema: esquemaDeUmArgumento(estadoSchema), recusa: false },
      salvar,
    ),
    canalInfo: canalProtegido(
      { ...base, esquema: esquemaSemArgumentos, recusa: { version: '', platform: '' } },
      info,
    ),
  };
}

describe('canais IPC reais do main com remetente validado', () => {
  it('remetente legítimo carrega, salva estado válido e lê info', async () => {
    const canais = montarCanais();
    await expect(canais.canalCarregar(eventoLegitimo()))
      .resolves.toEqual(ESTADO_DEMO);
    await expect(canais.canalSalvar(eventoLegitimo(), ESTADO_DEMO))
      .resolves.toBe(true);
    await expect(canais.canalInfo(eventoLegitimo()))
      .resolves.toEqual({ version: '1.0.0', platform: 'linux' });
    expect(canais.carregar).toHaveBeenCalledTimes(1);
    expect(canais.salvar).toHaveBeenCalledTimes(1);
    expect(canais.info).toHaveBeenCalledTimes(1);
  });

  it.each(eventosHostis)(
    'remetente hostil (%s) não executa nenhum handler',
    async (_nome, evento) => {
      const canais = montarCanais();
      await expect(canais.canalCarregar(evento)).resolves.toBeNull();
      await expect(canais.canalSalvar(evento, ESTADO_DEMO)).resolves.toBe(false);
      await expect(canais.canalInfo(evento))
        .resolves.toEqual({ version: '', platform: '' });
      expect(canais.carregar).not.toHaveBeenCalled();
      expect(canais.salvar).not.toHaveBeenCalled();
      expect(canais.info).not.toHaveBeenCalled();
    },
  );

  it('argumento fora do esquema não executa o handler', async () => {
    const canais = montarCanais();
    await expect(canais.canalCarregar(eventoLegitimo(), 'extra'))
      .resolves.toBeNull();
    await expect(canais.canalInfo(eventoLegitimo(), 123))
      .resolves.toEqual({ version: '', platform: '' });
    await expect(canais.canalSalvar(eventoLegitimo())).resolves.toBe(false);
    await expect(canais.canalSalvar(
      eventoLegitimo(), { ...ESTADO_DEMO, versao: 2 },
    )).resolves.toBe(false);
    await expect(canais.canalSalvar(eventoLegitimo(), {
      ...ESTADO_DEMO,
      contratos: [{ matricula: '1', parcelaCentavos: -5 }],
    })).resolves.toBe(false);
    await expect(canais.canalSalvar(eventoLegitimo(), ESTADO_DEMO, ESTADO_DEMO))
      .resolves.toBe(false);
    expect(canais.carregar).not.toHaveBeenCalled();
    expect(canais.info).not.toHaveBeenCalled();
    expect(canais.salvar).not.toHaveBeenCalled();
  });

  it('guarda: main registra exatamente estes canais, todos protegidos', () => {
    const main = readFileSync('electron/main.ts', 'utf8');
    const registros = [...main.matchAll(/ipcMain\.handle\('([^']+)',\s*canalProtegido\(/g)]
      .map((m) => m[1]);
    expect(registros.sort()).toEqual(['app:info', 'estado:carregar', 'estado:salvar']);
    const totalHandles = [...main.matchAll(/ipcMain\.handle\(/g)].length;
    expect(totalHandles).toBe(registros.length);
    expect(main).toContain('esquema: esquemaDeUmArgumento(estadoSchema)');
    expect(main).toContain('senderEsperado');
  });
});

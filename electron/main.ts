// Folha Consignado — processo main do Electron.
// Estado (empresa, competência, contratos, folha anterior, checklist e
// trilha) num único JSON na pasta de dados do usuário, escrita atômica
// 0600, validado com Zod no main (D2: nunca se confia no renderer).
// Nenhuma requisição de rede é feita pelo app: contrato e salário de
// funcionário não saem da máquina do DP.
import { app, BrowserWindow, ipcMain, session, shell } from 'electron';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { estadoSchema } from '../src/lib/validate';

const LIMITE_ESTADO_BYTES = 64 * 1024 * 1024;

// Backup/quarentena do estado ilegível: cópia datada ao lado do original,
// criada ANTES de qualquer sobrescrita (auditoria 17/12).
function guardarBackupIlegivel(caminho: string): string {
  const carimbo = new Date().toISOString().replace(/[:.]/g, '-');
  const destino = `${caminho}.ilegivel-${carimbo}.bak`;
  try { copyFileSync(caminho, destino); return destino; } catch { return ''; }
}

function remetenteConfiavel(evento: { senderFrame?: { url?: string } | null }): boolean {
  const url = evento.senderFrame?.url ?? '';
  return url.startsWith('file://') && url.includes('/dist/index.html');
}

function caminhoEstado(): string {
  const dir = app.getPath('userData');
  mkdirSync(dir, { recursive: true });
  return join(dir, 'folha-consignado-estado.json');
}

function criarJanela(): void {
  const janela = new BrowserWindow({
    width: 1280, height: 900, minWidth: 900, minHeight: 620,
    title: 'Folha Consignado',
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      webSecurity: true, allowRunningInsecureContent: false,
    },
  });
  janela.webContents.on('will-navigate', (evento) => evento.preventDefault());
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (url === 'https://github.com/ManoelVictorD/folha-consignado' || url.startsWith('https://github.com/ManoelVictorD/folha-consignado/')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });
  void janela.loadFile(join(__dirname, '..', '..', 'dist', 'index.html'));
}

app.whenReady().then(() => {
  session.defaultSession.webRequest.onHeadersReceived((detalhes, callback) => {
    callback({
      responseHeaders: {
        ...detalhes.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        ],
        'X-Content-Type-Options': ['nosniff'],
        'Referrer-Policy': ['no-referrer'],
      },
    });
  });

  ipcMain.handle('estado:carregar', (evento) => {
    if (!remetenteConfiavel(evento)) return null;
    const caminho = caminhoEstado();
    if (!existsSync(caminho)) return null;
    try {
      if (statSync(caminho).size > LIMITE_ESTADO_BYTES) {
        return { folhaEstadoIlegivel: true, backup: guardarBackupIlegivel(caminho) };
      }
      const bruto = readFileSync(caminho, 'utf-8');
      const parsed = estadoSchema.safeParse(JSON.parse(bruto));
      if (parsed.success) return parsed.data;
      return { folhaEstadoIlegivel: true, backup: guardarBackupIlegivel(caminho) };
    } catch {
      return { folhaEstadoIlegivel: true, backup: guardarBackupIlegivel(caminho) };
    }
  });

  ipcMain.handle('estado:salvar', (evento, estado: unknown) => {
    if (!remetenteConfiavel(evento)) return false;
    const parsed = estadoSchema.safeParse(estado);
    if (!parsed.success) return false;
    const conteudo = JSON.stringify(parsed.data);
    if (Buffer.byteLength(conteudo, 'utf-8') > LIMITE_ESTADO_BYTES) return false;
    const caminho = caminhoEstado();
    // Nunca sobrescrever um estado existente ilegível sem backup datado.
    if (existsSync(caminho)) {
      try {
        const atual = estadoSchema.safeParse(JSON.parse(readFileSync(caminho, 'utf-8')));
        if (!atual.success) guardarBackupIlegivel(caminho);
      } catch { guardarBackupIlegivel(caminho); }
    }
    const temporario = `${caminho}.tmp`;
    writeFileSync(temporario, conteudo, { encoding: 'utf-8', mode: 0o600 });
    renameSync(temporario, caminho);
    return true;
  });

  ipcMain.handle('app:info', () => ({ version: app.getVersion(), platform: process.platform }));
  criarJanela();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) criarJanela(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

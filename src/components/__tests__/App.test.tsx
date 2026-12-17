import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { csvExemplo } from '../../lib/core';
import { ESTADO_VAZIO } from '../../lib/demo';

const CHAVE = 'folha-consignado-estado-v1';
const CHAVE_BACKUP = 'folha-consignado-estado-backup-v1';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  URL.createObjectURL = vi.fn(() => 'blob:teste');
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  // jsdom não implementa Blob.text(); navegador/Electron implementam.
  if (typeof Blob.prototype.text !== 'function') {
    Blob.prototype.text = function text() {
      return new Promise<string>((resolve, reject) => {
        const leitor = new FileReader();
        leitor.onload = () => resolve(String(leitor.result));
        leitor.onerror = () => reject(leitor.error);
        leitor.readAsText(this);
      });
    };
  }
});

async function renderPronto() {
  const utils = render(<App />);
  await waitFor(() => expect(screen.queryByText(/Carregando a mesa salva/)).toBeNull());
  return utils;
}

describe('mesa do DP', () => {
  it('abre com o exemplo fictício, grade, exceções e carimbo a conferir', async () => {
    await renderPronto();
    expect(screen.getByRole('heading', { name: 'Folha Consignado' })).toBeTruthy();
    expect(screen.getByText(/Grade de conferência/)).toBeTruthy();
    expect(screen.getAllByText(/Carla Reis/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Acima do limite de 35%/)).toBeTruthy();
    expect(screen.getByText(/Exatamente no limite de 35%/)).toBeTruthy();
    expect(screen.getByText('A conferir')).toBeTruthy();
    expect(screen.getAllByText(/não lança desconto e não paga repasse/).length).toBeGreaterThan(0);
  });

  it('importar CSV válido troca a grade e carimba conferido sem bloqueante', async () => {
    await renderPronto();
    const csvLimpo = [
      'matricula;nome;contrato;instituicao;parcela;remuneracao_disponivel;competencia;situacao;parcelas_restantes',
      '2001;Maria Teste;CT-1;Banco;300,00;2.000,00;2026-12;ativo;10',
    ].join('\n');
    fireEvent.change(screen.getByLabelText(/CSV de contratos da competência/), { target: { value: csvLimpo } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar contratos' }));
    expect(screen.getByText(/Contratos importados: 1/)).toBeTruthy();
    expect(screen.getByText('Maria Teste')).toBeTruthy();
    expect(screen.getByText('Conferido')).toBeTruthy();
  });

  it('CSV malformado mostra erro e mantém a mesa', async () => {
    await renderPronto();
    fireEvent.change(screen.getByLabelText(/CSV de contratos da competência/), {
      target: { value: 'foo;bar\n1;2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Importar contratos' }));
    expect(screen.getByText(/Nada foi importado/)).toBeTruthy();
    expect(screen.getByText(/Cabeçalho não reconhecido/)).toBeTruthy();
  });

  it('regressão 17/12: limpar mesa exige confirmação, baixa backup e registra na trilha', async () => {
    await renderPronto();
    fireEvent.click(screen.getByRole('button', { name: 'Limpar mesa' }));
    expect(window.confirm).toHaveBeenCalled();
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(localStorage.getItem(CHAVE_BACKUP)).toContain('Carla Reis');
    expect(screen.getByText(/Nenhum contrato na mesa/)).toBeTruthy();
    expect(screen.getByText(/mesa-limpa/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Preencher com o CSV de exemplo' }));
    expect((screen.getByLabelText(/CSV de contratos da competência/) as HTMLTextAreaElement).value).toBe(csvExemplo());
  });

  it('regressão 17/12: cancelar limpar/carregar exemplo mantém a mesa', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await renderPronto();
    fireEvent.click(screen.getByRole('button', { name: 'Limpar mesa' }));
    expect(screen.getByText(/Ação cancelada/)).toBeTruthy();
    expect(screen.getAllByText(/Carla Reis/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Carregar exemplo fictício' }));
    expect(screen.getAllByText(/Carla Reis/).length).toBeGreaterThan(0);
  });

  it('checklist marca feito e entra na trilha', async () => {
    await renderPronto();
    const caixa = screen.getByRole('checkbox', { name: /Lançar cada parcela na folha/ });
    fireEvent.click(caixa);
    expect((caixa as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText(/checklist-feito/)).toBeTruthy();
  });

  it('regressão 17/12: exportar e importar backup JSON pela interface', async () => {
    await renderPronto();
    fireEvent.click(screen.getByRole('button', { name: 'Exportar backup JSON' }));
    expect(screen.getByText(/Backup JSON da mesa atual baixado/)).toBeTruthy();

    const invalido = new File(['{"versao":2}'], 'backup.json', { type: 'application/json' });
    const entrada = screen.getByLabelText(/Importar backup JSON/);
    fireEvent.change(entrada, { target: { files: [invalido] } });
    expect(await screen.findByText(/Backup JSON inválido/, undefined, { timeout: 10_000 })).toBeTruthy();
    expect(screen.getAllByText(/Carla Reis/).length).toBeGreaterThan(0);

    const valido = new File(
      [JSON.stringify({ ...ESTADO_VAZIO, empresa: 'Empresa Restaurada' })],
      'backup.json', { type: 'application/json' },
    );
    fireEvent.change(entrada, { target: { files: [valido] } });
    expect(await screen.findByText(/Backup restaurado/, undefined, { timeout: 10_000 })).toBeTruthy();
    expect((screen.getByLabelText(/Empresa/) as HTMLInputElement).value).toBe('Empresa Restaurada');
    expect(screen.getByText(/estado-importado/)).toBeTruthy();
  });
});

describe('estado de carregamento', () => {
  it('carregando aparece enquanto o estado salvo não resolve e depois some', async () => {
    let resolver: (valor: unknown) => void = () => {};
    window.folhaConsignado = {
      carregarEstado: () => new Promise((resolve) => { resolver = resolve; }),
      salvarEstado: async () => true,
      infoApp: async () => ({ version: 'teste', platform: 'teste' }),
    };
    try {
      render(<App />);
      expect(screen.getByRole('status')).toBeTruthy();
      expect(screen.getByText(/Carregando a mesa salva/)).toBeTruthy();
      // Mesa travada durante a carga: interação não é descartada em silêncio.
      expect(screen.getByRole('button', { name: 'Limpar mesa' }).matches(':disabled')).toBe(true);
      resolver(null);
      await screen.findByText(/Grade de conferência/, undefined, { timeout: 10_000 });
      await vi.waitFor(() => {
        expect(screen.queryByText(/Carregando a mesa salva/)).toBeNull();
      });
    } finally {
      delete window.folhaConsignado;
    }
  });

  it('regressão 17/12: estado salvo ilegível não vira demo nem é sobrescrito', async () => {
    localStorage.setItem(CHAVE, '{estado real quebrado');
    render(<App />);
    expect(await screen.findByText(/NÃO foi substituído pelo exemplo nem sobrescrito/, undefined, { timeout: 10_000 })).toBeTruthy();
    expect(screen.queryByText(/Carla Reis/)).toBeNull();
    expect(screen.getByRole('button', { name: /Baixar backup do estado ilegível/ })).toBeTruthy();
    // Original intacto e cópia em backup; nenhuma edição sobrescreve.
    expect(localStorage.getItem(CHAVE)).toBe('{estado real quebrado');
    expect(localStorage.getItem(CHAVE_BACKUP)).toBe('{estado real quebrado');
    fireEvent.click(screen.getByRole('button', { name: /Começar mesa nova/ }));
    expect((await screen.findAllByText(/Mesa nova começada/, undefined, { timeout: 10_000 })).length).toBeGreaterThan(0);
    expect(screen.getByText(/mesa-nova-apos-estado-ilegivel/)).toBeTruthy();
    expect(localStorage.getItem(CHAVE_BACKUP)).toBe('{estado real quebrado');
  });

  it('regressão 17/12: estado salvo inválido (schema) também é quarentenado', async () => {
    localStorage.setItem(CHAVE, JSON.stringify({ versao: 99, contratos: [] }));
    render(<App />);
    expect(await screen.findByText(/NÃO foi substituído pelo exemplo nem sobrescrito/, undefined, { timeout: 10_000 })).toBeTruthy();
    expect(screen.queryByText(/Carla Reis/)).toBeNull();
    expect(localStorage.getItem(CHAVE)).toContain('"versao":99');
  });
});

describe('fiação da mesa (cobertura da UI além do núcleo)', () => {
  it('editar empresa/competência/responsável e exportar CSV e relatório', async () => {
    await renderPronto();
    fireEvent.change(screen.getByLabelText(/Empresa/), { target: { value: 'Empresa Editada' } });
    fireEvent.change(screen.getByLabelText(/Competência \(AAAA-MM\)/), { target: { value: '2026-12' } });
    const responsavel = screen.getAllByLabelText(/Responsável:/)[0];
    fireEvent.change(responsavel, { target: { value: 'Joana' } });
    fireEvent.click(screen.getByRole('button', { name: 'Exportar conferência em CSV' }));
    fireEvent.click(screen.getByRole('button', { name: 'Exportar relatório com trilha' }));
    expect(URL.createObjectURL).toHaveBeenCalledTimes(2);
    expect((screen.getByLabelText(/Empresa/) as HTMLInputElement).value).toBe('Empresa Editada');
  });

  it('carregar exemplo confirmado, importar folha anterior e arquivo CSV', async () => {
    await renderPronto();
    fireEvent.click(screen.getByRole('button', { name: 'Carregar exemplo fictício' }));
    expect(screen.getByText(/Exemplo fictício carregado. Backup/)).toBeTruthy();
    expect(screen.getAllByText(/exemplo-carregado/).length).toBeGreaterThan(0);

    fireEvent.change(screen.getByLabelText(/CSV da folha anterior/), { target: { value: csvExemplo() } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar folha anterior' }));
    expect(screen.getByText(/Folha anterior importada: 3/)).toBeTruthy();

    const arquivo = new File([csvExemplo()], 'contratos.csv', { type: 'text/csv' });
    fireEvent.change(screen.getByLabelText(/Importar de arquivo CSV/), { target: { files: [arquivo] } });
    expect(await screen.findByText(/Contratos importados: 3/, undefined, { timeout: 10_000 })).toBeTruthy();
  });

  it('arquivo CSV e backup JSON acima do limite são recusados antes de ler', async () => {
    await renderPronto();
    const grandeCsv = new File(['x'.repeat(2_000_001)], 'grande.csv', { type: 'text/csv' });
    fireEvent.change(screen.getByLabelText(/Importar de arquivo CSV/), { target: { files: [grandeCsv] } });
    expect(await screen.findByText(/arquivo acima do limite/, undefined, { timeout: 10_000 })).toBeTruthy();

    const grandeJson = new File(['x'.repeat(5_000_001)], 'grande.json', { type: 'application/json' });
    fireEvent.change(screen.getByLabelText(/Importar backup JSON/), { target: { files: [grandeJson] } });
    expect(await screen.findByText(/Backup JSON grande demais/, undefined, { timeout: 10_000 })).toBeTruthy();
    expect(screen.getAllByText(/Carla Reis/).length).toBeGreaterThan(0);
  });

  it('Electron: estado ilegível do main bloqueia salvar e oferece backup', async () => {
    const salvar = vi.fn(async () => true);
    window.folhaConsignado = {
      carregarEstado: async () => ({ folhaEstadoIlegivel: true, backup: '/dados/estado.json.ilegivel.bak' }),
      salvarEstado: salvar,
      infoApp: async () => ({ version: 'teste', platform: 'teste' }),
    };
    try {
      render(<App />);
      expect(await screen.findByText(/NÃO foi substituído pelo exemplo nem sobrescrito/, undefined, { timeout: 10_000 })).toBeTruthy();
      expect(screen.queryByText(/Carla Reis/)).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: /Baixar backup do estado ilegível/ }));
      expect(URL.createObjectURL).toHaveBeenCalled();
      expect(salvar).not.toHaveBeenCalled();
    } finally {
      delete window.folhaConsignado;
    }
  });

  it('Electron: estado válido do main carrega e salva pela ponte', async () => {
    const salvar = vi.fn(async () => true);
    window.folhaConsignado = {
      carregarEstado: async () => ({ ...ESTADO_VAZIO, empresa: 'Empresa Desktop' }),
      salvarEstado: salvar,
      infoApp: async () => ({ version: 'teste', platform: 'teste' }),
    };
    try {
      await renderPronto();
      expect((screen.getByLabelText(/Empresa/) as HTMLInputElement).value).toBe('Empresa Desktop');
      fireEvent.change(screen.getByLabelText(/Empresa/), { target: { value: 'Empresa Desktop 2' } });
      await waitFor(() => expect(salvar).toHaveBeenCalled());
    } finally {
      delete window.folhaConsignado;
    }
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { csvExemplo } from '../../lib/core';

beforeEach(() => {
  localStorage.clear();
});

describe('mesa do DP', () => {
  it('abre com o exemplo fictício, grade, exceções e carimbo a conferir', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Folha Consignado' })).toBeTruthy();
    expect(screen.getByText(/Grade de conferência/)).toBeTruthy();
    expect(screen.getAllByText(/Carla Reis/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Acima do limite de 35%/)).toBeTruthy();
    expect(screen.getByText(/Exatamente no limite de 35%/)).toBeTruthy();
    expect(screen.getByText('A conferir')).toBeTruthy();
    expect(screen.getAllByText(/não lança desconto e não paga repasse/).length).toBeGreaterThan(0);
  });

  it('importar CSV válido troca a grade e carimba conferido sem bloqueante', () => {
    render(<App />);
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

  it('CSV malformado mostra erro e mantém a mesa', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText(/CSV de contratos da competência/), {
      target: { value: 'foo;bar\n1;2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Importar contratos' }));
    expect(screen.getByText(/Nada foi importado/)).toBeTruthy();
    expect(screen.getByText(/Cabeçalho não reconhecido/)).toBeTruthy();
  });

  it('limpar mesa mostra o estado vazio; exemplo de CSV preenche o campo', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Limpar mesa' }));
    expect(screen.getByText(/Nenhum contrato na mesa/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Preencher com o CSV de exemplo' }));
    expect((screen.getByLabelText(/CSV de contratos da competência/) as HTMLTextAreaElement).value).toBe(csvExemplo());
  });

  it('checklist marca feito e entra na trilha', () => {
    render(<App />);
    const caixa = screen.getByRole('checkbox', { name: /Lançar cada parcela na folha/ });
    fireEvent.click(caixa);
    expect((caixa as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText(/checklist-feito/)).toBeTruthy();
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
      resolver(null);
      await screen.findByText(/Grade de conferência/);
      await vi.waitFor(() => {
        expect(screen.queryByText(/Carregando a mesa salva/)).toBeNull();
      });
    } finally {
      delete window.folhaConsignado;
    }
  });
});

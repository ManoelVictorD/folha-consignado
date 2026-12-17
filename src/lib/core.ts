// Folha Consignado — núcleo puro de conferência do consignado CLT
// (Crédito do Trabalhador) na folha de pagamento.
//
// O empregador baixa o arquivo de contratos do Emprega Brasil, lança a
// parcela com rubrica de natureza 9253 no eSocial e respeita o limite de
// 35% da remuneração disponível. Este núcleo confere, 100% local:
// limite de 35% por funcionário, contratos duplicados ou encerrados,
// divergência com a folha anterior e gera o checklist de lançamento e
// repasse com trilha de auditoria encadeada por hash.
// Nada aqui lança no eSocial de verdade nem sai da máquina.

export const LIMITES = {
  csvCaracteres: 2_000_000,
  csvLinhas: 5_000,
  campo: 200,
  valorCentavos: 100_000_000_00,
  empresa: 120,
  trilha: 2_000,
  checklist: 30,
} as const;

export const REGRAS = {
  limiteBps: 3_500,
  rubricaEsocial: '9253',
  fonte:
    'Balanço do MTE de 01/12/2026 (Crédito do Trabalhador: mais de R$ 200 bilhões, 26,8 milhões de contratos ativos, taxa média de 3,48% ao mês, inadimplência de 10,80% em outubro/2026) e regra operacional do empregador: arquivo do Emprega Brasil, rubrica eSocial 9253, limite de 35% da remuneração disponível',
  conferidaEm: '2026-12-15',
  validadeAte: '2027-03-31',
} as const;

export function regraVencida(hojeIso: string): boolean {
  return hojeIso > REGRAS.validadeAte;
}

export type SituacaoContrato = 'ativo' | 'encerrado';

export interface Contrato {
  matricula: string;
  nome: string;
  contrato: string;
  instituicao: string;
  parcelaCentavos: number;
  remuneracaoDisponivelCentavos: number;
  competencia: string;
  situacao: SituacaoContrato;
  parcelasRestantes: number;
}

export type Severidade = 'bloqueante' | 'atencao';

export interface Excecao {
  tipo:
    | 'excede-limite'
    | 'duplicado'
    | 'encerrado'
    | 'novo'
    | 'saiu'
    | 'valor-alterado'
    | 'competencia-divergente'
    | 'sem-remuneracao'
    | 'remuneracao-divergente';
  severidade: Severidade;
  matricula: string;
  contrato: string;
  detalhe: string;
}

export type SituacaoLinha = 'ok' | 'no-limite' | 'excede' | 'sem-remuneracao' | 'sem-desconto';

export interface LinhaConferencia {
  matricula: string;
  nome: string;
  contratosAtivos: number;
  remuneracaoDisponivelCentavos: number;
  limiteCentavos: number;
  totalParcelasCentavos: number;
  excedenteCentavos: number;
  percentualBps: number | null;
  situacao: SituacaoLinha;
}

export interface ResultadoConferencia {
  linhas: LinhaConferencia[];
  excecoes: Excecao[];
  totalFuncionarios: number;
  totalContratosAtivos: number;
  totalDescontoCentavos: number;
  bloqueantes: number;
  atencoes: number;
}

export interface ItemChecklist {
  id: string;
  descricao: string;
  responsavel: string;
  feito: boolean;
}

export const CHECKLIST_PADRAO: ItemChecklist[] = [
  { id: 'baixar-arquivo', descricao: 'Baixar o arquivo de contratos do Emprega Brasil da competência', responsavel: '', feito: false },
  { id: 'conferir-excecoes', descricao: 'Conferir as exceções: limite de 35%, duplicados e encerrados', responsavel: '', feito: false },
  { id: 'lancar-rubrica', descricao: 'Lançar cada parcela na folha com rubrica de natureza 9253 no eSocial', responsavel: '', feito: false },
  { id: 'conferir-holerite', descricao: 'Conferir o holerite: desconto igual à parcela do contrato', responsavel: '', feito: false },
  { id: 'gerar-repasse', descricao: 'Gerar a guia de repasse às instituições financeiras', responsavel: '', feito: false },
  { id: 'pagar-repasse', descricao: 'Pagar o repasse no vencimento e guardar o comprovante', responsavel: '', feito: false },
  { id: 'arquivar-trilha', descricao: 'Arquivar a trilha de auditoria desta conferência', responsavel: '', feito: false },
];

export interface EventoTrilha {
  seq: number;
  quando: string;
  acao: string;
  detalhe: string;
  hashAnterior: string;
  hash: string;
}

export interface Estado {
  versao: 1;
  empresa: string;
  competencia: string;
  contratos: Contrato[];
  anteriores: Contrato[];
  checklist: ItemChecklist[];
  trilha: EventoTrilha[];
}

export function formatarBRL(centavos: number): string {
  const sinal = centavos < 0 ? '-' : '';
  const abs = Math.abs(Math.trunc(centavos));
  const reais = Math.floor(abs / 100);
  const cent = abs % 100;
  const agrupado = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sinal}R$ ${agrupado},${String(cent).padStart(2, '0')}`;
}

export function formatarPercentualBps(bps: number | null): string {
  if (bps === null) return '—';
  return `${(bps / 100).toFixed(2).replace('.', ',')}%`;
}

export function parseValorCentavos(texto: string): number | null {
  if (typeof texto !== 'string') return null;
  const limpo = texto.trim().replace(/^R\$\s*/i, '');
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$|^\d+\.\d{1,2}$/.test(limpo)) return null;
  // Milhar pt-BR sem centavos ("1.234", "12.345", "1.234.567"): o ponto é
  // separador de milhar, não decimal — regressão da auditoria 17/12, em que
  // "1.234" era lido como R$ 1,23 (123 centavos) em vez de R$ 1.234,00.
  if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) {
    const centavosMilhar = Number(limpo.replace(/\./g, '')) * 100;
    return centavosMilhar > LIMITES.valorCentavos ? null : centavosMilhar;
  }
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  const valor = Number(normalizado);
  if (!Number.isFinite(valor) || valor < 0) return null;
  const centavos = Math.round(valor * 100);
  return centavos > LIMITES.valorCentavos ? null : centavos;
}

export function competenciaValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(valor)) return false;
  const mes = Number(valor.slice(5, 7));
  const ano = Number(valor.slice(0, 4));
  return ano >= 2025 && ano <= 2100 && mes >= 1 && mes <= 12;
}

export function dataValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor;
}

function semAcento(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

const ALIASES: Record<string, keyof Contrato> = {
  matricula: 'matricula',
  nome: 'nome',
  funcionario: 'nome',
  contrato: 'contrato',
  instituicao: 'instituicao',
  banco: 'instituicao',
  parcela: 'parcelaCentavos',
  valor_parcela: 'parcelaCentavos',
  remuneracao_disponivel: 'remuneracaoDisponivelCentavos',
  remuneracao: 'remuneracaoDisponivelCentavos',
  competencia: 'competencia',
  situacao: 'situacao',
  status: 'situacao',
  parcelas_restantes: 'parcelasRestantes',
};

const OBRIGATORIAS: (keyof Contrato)[] = [
  'matricula', 'nome', 'contrato', 'parcelaCentavos',
  'remuneracaoDisponivelCentavos', 'competencia', 'situacao',
];

function dividirLinhaCsv(linha: string, delimitador: string): string[] {
  const campos: string[] = [];
  let atual = '';
  let emAspas = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (emAspas) {
      if (c === '"') {
        if (linha[i + 1] === '"') { atual += '"'; i++; } else { emAspas = false; }
      } else { atual += c; }
    } else if (c === '"') { emAspas = true; }
    else if (c === delimitador) { campos.push(atual); atual = ''; }
    else { atual += c; }
  }
  campos.push(atual);
  return campos.map((campo) => campo.trim());
}

// Registros CSV respeitando aspas: campo entre aspas pode conter quebra
// de linha (exportacao de planilha), entao dividir por linha antes de
// olhar as aspas corrompia o registro (auditoria quintupla 17/12).
function dividirRegistrosCsv(texto: string): string[] | null {
  const registros: string[] = [];
  let atual = '';
  let emAspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (emAspas) {
      atual += c;
      if (c === '"') {
        if (texto[i + 1] === '"') { atual += texto[++i]; } else { emAspas = false; }
      }
    } else if (c === '"') { emAspas = true; atual += c; }
    else if (c === '\n') { registros.push(atual.replace(/\r$/, '')); atual = ''; }
    else { atual += c; }
  }
  if (emAspas) return null;
  if (atual.trim() !== '') registros.push(atual.replace(/\r$/, ''));
  return registros.filter((r) => r.trim() !== '');
}

export interface ResultadoImportacao {
  contratos: Contrato[];
  erros: string[];
}

export function parseContratosCsv(texto: string): ResultadoImportacao {
  const erros: string[] = [];
  const contratos: Contrato[] = [];
  if (typeof texto !== 'string' || texto.length === 0) {
    return { contratos, erros: ['Arquivo vazio: nenhuma linha para importar.'] };
  }
  if (texto.length > LIMITES.csvCaracteres) {
    return { contratos, erros: [`Arquivo grande demais (limite de ${LIMITES.csvCaracteres} caracteres). Divida por competência.`] };
  }
  if (texto.includes('\0')) {
    return { contratos, erros: ['Arquivo contém byte nulo: não é um CSV de texto válido.'] };
  }
  const linhas = dividirRegistrosCsv(texto.replace(/^\uFEFF/, ''));
  if (linhas === null) {
    return { contratos, erros: ['Arquivo com aspas não fechadas: confira os campos entre aspas.'] };
  }
  if (linhas.length === 0) return { contratos, erros: ['Arquivo vazio: nenhuma linha para importar.'] };
  if (linhas.length > LIMITES.csvLinhas + 1) {
    return { contratos, erros: [`Arquivo com linhas demais (limite de ${LIMITES.csvLinhas} contratos por importação).`] };
  }
  const cabecalhoBruto = linhas[0];
  const delimitador = (cabecalhoBruto.match(/;/g) ?? []).length >= (cabecalhoBruto.match(/,/g) ?? []).length ? ';' : ',';
  const colunas = dividirLinhaCsv(cabecalhoBruto, delimitador).map(
    (nome) => ALIASES[semAcento(nome).replace(/\s+/g, '_')],
  );
  const mapeadas = colunas.filter((campo) => campo !== undefined);
  if (new Set(mapeadas).size !== mapeadas.length) {
    return { contratos, erros: ['Cabeçalho com coluna duplicada: cada coluna pode aparecer uma só vez.'] };
  }
  const faltantes = OBRIGATORIAS.filter((campo) => !colunas.includes(campo));
  if (faltantes.length > 0) {
    return {
      contratos,
      erros: ['Cabeçalho não reconhecido. Colunas obrigatórias: matricula;nome;contrato;instituicao;parcela;remuneracao_disponivel;competencia;situacao;parcelas_restantes.'],
    };
  }
  for (let i = 1; i < linhas.length; i++) {
    const numero = i + 1;
    const campos = dividirLinhaCsv(linhas[i], delimitador);
    if (campos.length !== colunas.length) {
      erros.push(`Linha ${numero}: esperadas ${colunas.length} colunas, encontradas ${campos.length}.`);
      continue;
    }
    if (campos.some((campo) => campo.length > LIMITES.campo)) {
      erros.push(`Linha ${numero}: campo longo demais (limite de ${LIMITES.campo} caracteres).`);
      continue;
    }
    const bruto: Partial<Record<keyof Contrato, string>> = {};
    colunas.forEach((campo, indice) => { if (campo) bruto[campo] = campos[indice]; });
    const parcela = parseValorCentavos(bruto.parcelaCentavos ?? '');
    const remuneracao = parseValorCentavos(bruto.remuneracaoDisponivelCentavos ?? '');
    const situacaoBruta = semAcento(bruto.situacao ?? '');
    const situacao: SituacaoContrato | null =
      situacaoBruta === 'ativo' || situacaoBruta === 'vigente'
        ? 'ativo'
        : situacaoBruta === 'encerrado' || situacaoBruta === 'quitado' || situacaoBruta === 'cancelado'
          ? 'encerrado'
          : null;
    const restantesBruto = bruto.parcelasRestantes ?? '0';
    const restantes = /^\d{1,3}$/.test(restantesBruto) ? Number(restantesBruto) : null;
    if (!bruto.matricula || !bruto.nome || !bruto.contrato) {
      erros.push(`Linha ${numero}: matrícula, nome e contrato são obrigatórios.`);
    } else if (parcela === null || parcela <= 0) {
      erros.push(`Linha ${numero}: parcela inválida ("${bruto.parcelaCentavos ?? ''}"). Use o formato 1.234,56.`);
    } else if (remuneracao === null) {
      erros.push(`Linha ${numero}: remuneração disponível inválida ("${bruto.remuneracaoDisponivelCentavos ?? ''}").`);
    } else if (!competenciaValida(bruto.competencia ?? '')) {
      erros.push(`Linha ${numero}: competência inválida ("${bruto.competencia ?? ''}"). Use AAAA-MM.`);
    } else if (situacao === null) {
      erros.push(`Linha ${numero}: situação inválida ("${bruto.situacao ?? ''}"). Use ativo ou encerrado.`);
    } else if (restantes === null) {
      erros.push(`Linha ${numero}: parcelas restantes inválidas ("${restantesBruto}").`);
    } else {
      contratos.push({
        matricula: bruto.matricula,
        nome: bruto.nome,
        contrato: bruto.contrato,
        instituicao: bruto.instituicao ?? '',
        parcelaCentavos: parcela,
        remuneracaoDisponivelCentavos: remuneracao,
        competencia: bruto.competencia ?? '',
        situacao,
        parcelasRestantes: restantes,
      });
    }
  }
  return { contratos, erros };
}

export function csvExemplo(): string {
  return [
    'matricula;nome;contrato;instituicao;parcela;remuneracao_disponivel;competencia;situacao;parcelas_restantes',
    '1001;Ana Souza (fictícia);CT-9001;Banco Exemplo;450,00;3.000,00;2026-12;ativo;18',
    '1002;Bruno Lima (fictício);CT-9002;Banco Exemplo;700,00;2.000,00;2026-12;ativo;12',
    '1003;Carla Reis (fictícia);CT-9003;Financeira Exemplo;800,00;2.000,00;2026-12;ativo;24',
  ].join('\n');
}

export function limiteCentavos(remuneracaoDisponivelCentavos: number): number {
  return Math.floor((remuneracaoDisponivelCentavos * REGRAS.limiteBps) / 10_000);
}

export function conferir(contratos: Contrato[], competencia: string, anteriores: Contrato[]): ResultadoConferencia {
  const excecoes: Excecao[] = [];
  const vistos = new Set<string>();
  const validos: Contrato[] = [];

  for (const contrato of contratos) {
    // Duplicado é contrato+competência, nunca o número do contrato sozinho
    // em qualquer competência (auditoria 17/12).
    const chaveDuplicado = `${contrato.contrato}\u0000${contrato.competencia}`;
    if (vistos.has(chaveDuplicado)) {
      excecoes.push({
        tipo: 'duplicado', severidade: 'bloqueante',
        matricula: contrato.matricula, contrato: contrato.contrato,
        detalhe: `Contrato ${contrato.contrato} aparece mais de uma vez na competência ${contrato.competencia} — contado uma só vez. Confira antes de lançar.`,
      });
      continue;
    }
    vistos.add(chaveDuplicado);
    if (contrato.situacao === 'encerrado') {
      excecoes.push({
        tipo: 'encerrado', severidade: 'atencao',
        matricula: contrato.matricula, contrato: contrato.contrato,
        detalhe: `Contrato ${contrato.contrato} está encerrado e veio no arquivo — não lançar desconto.`,
      });
      continue;
    }
    if (contrato.competencia !== competencia) {
      // Outra competência NÃO entra no total a descontar desta folha e
      // bloqueia o carimbo "Conferido" até sair do arquivo (auditoria 17/12).
      excecoes.push({
        tipo: 'competencia-divergente', severidade: 'bloqueante',
        matricula: contrato.matricula, contrato: contrato.contrato,
        detalhe: `Contrato ${contrato.contrato} é da competência ${contrato.competencia}, não de ${competencia} — fora do total a descontar. Retire do arquivo ou troque a competência em conferência.`,
      });
      continue;
    }
    validos.push(contrato);
  }

  if (anteriores.length > 0) {
    const chaveAnterior = (c: Contrato) => `${c.matricula}\u0000${c.contrato}`;
    const anteriorPorContrato = new Map(
      anteriores.filter((c) => c.situacao === 'ativo').map((c) => [chaveAnterior(c), c]),
    );
    const atualPorContrato = new Map(validos.map((c) => [chaveAnterior(c), c]));
    for (const contrato of validos) {
      const anterior = anteriorPorContrato.get(chaveAnterior(contrato));
      if (!anterior) {
        excecoes.push({
          tipo: 'novo', severidade: 'atencao',
          matricula: contrato.matricula, contrato: contrato.contrato,
          detalhe: `Contrato ${contrato.contrato} é novo em relação à folha anterior (${formatarBRL(contrato.parcelaCentavos)}/mês).`,
        });
      } else if (anterior.parcelaCentavos !== contrato.parcelaCentavos) {
        excecoes.push({
          tipo: 'valor-alterado', severidade: 'atencao',
          matricula: contrato.matricula, contrato: contrato.contrato,
          detalhe: `Parcela do contrato ${contrato.contrato} mudou de ${formatarBRL(anterior.parcelaCentavos)} para ${formatarBRL(contrato.parcelaCentavos)}.`,
        });
      }
    }
    for (const anterior of anteriorPorContrato.values()) {
      if (!atualPorContrato.has(chaveAnterior(anterior))) {
        excecoes.push({
          tipo: 'saiu', severidade: 'atencao',
          matricula: anterior.matricula, contrato: anterior.contrato,
          detalhe: `Contrato ${anterior.contrato} estava na folha anterior e saiu — confirmar quitação ou portabilidade antes de parar o desconto.`,
        });
      }
    }
  }

  const porMatricula = new Map<string, Contrato[]>();
  for (const contrato of validos) {
    const lista = porMatricula.get(contrato.matricula) ?? [];
    lista.push(contrato);
    porMatricula.set(contrato.matricula, lista);
  }
  for (const contrato of contratos) {
    if (!porMatricula.has(contrato.matricula)) porMatricula.set(contrato.matricula, []);
  }

  const linhas: LinhaConferencia[] = [];
  for (const [matricula, lista] of [...porMatricula.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const referencia = lista[0] ?? contratos.find((c) => c.matricula === matricula);
    const nome = referencia?.nome ?? '';
    const remuneracoes = [...new Set(lista.map((c) => c.remuneracaoDisponivelCentavos))];
    if (remuneracoes.length > 1) {
      excecoes.push({
        tipo: 'remuneracao-divergente', severidade: 'atencao',
        matricula, contrato: '',
        detalhe: `Remuneração disponível divergente entre os contratos de ${nome} — usada a menor (${formatarBRL(Math.min(...remuneracoes))}), a mais conservadora para o limite.`,
      });
    }
    const remuneracao = lista.length > 0
      ? Math.min(...remuneracoes)
      : (referencia?.remuneracaoDisponivelCentavos ?? 0);
    const total = lista.reduce((soma, c) => soma + c.parcelaCentavos, 0);
    const limite = limiteCentavos(remuneracao);
    const excedente = Math.max(0, total - limite);
    let situacao: SituacaoLinha;
    if (lista.length === 0) {
      situacao = 'sem-desconto';
    } else if (remuneracao <= 0) {
      situacao = 'sem-remuneracao';
      excecoes.push({
        tipo: 'sem-remuneracao', severidade: 'bloqueante',
        matricula, contrato: '',
        detalhe: `${nome} tem desconto de ${formatarBRL(total)} sem remuneração disponível informada — impossível conferir o limite de 35%.`,
      });
    } else if (total > limite) {
      situacao = 'excede';
      excecoes.push({
        tipo: 'excede-limite', severidade: 'bloqueante',
        matricula, contrato: '',
        detalhe: `${nome}: parcelas somam ${formatarBRL(total)}, acima do limite de 35% (${formatarBRL(limite)}). Excedente de ${formatarBRL(excedente)} não pode ser descontado nesta folha.`,
      });
    } else if (total === limite && total > 0) {
      situacao = 'no-limite';
    } else {
      situacao = 'ok';
    }
    linhas.push({
      matricula, nome,
      contratosAtivos: lista.length,
      remuneracaoDisponivelCentavos: remuneracao,
      limiteCentavos: limite,
      totalParcelasCentavos: total,
      excedenteCentavos: excedente,
      percentualBps: remuneracao > 0 ? Math.round((total * 10_000) / remuneracao) : null,
      situacao,
    });
  }

  return {
    linhas, excecoes,
    totalFuncionarios: linhas.length,
    totalContratosAtivos: validos.length,
    totalDescontoCentavos: linhas.reduce((soma, l) => soma + l.totalParcelasCentavos, 0),
    bloqueantes: excecoes.filter((e) => e.severidade === 'bloqueante').length,
    atencoes: excecoes.filter((e) => e.severidade === 'atencao').length,
  };
}

function hashCyrb53(texto: string, semente = 0): string {
  let h1 = 0xdeadbeef ^ semente;
  let h2 = 0x41c6ce57 ^ semente;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

export const ACAO_CHECKPOINT_TRILHA = 'checkpoint-truncamento';

export function registrarEvento(trilha: EventoTrilha[], acao: string, detalhe: string, quando: string): EventoTrilha[] {
  const anterior = trilha[trilha.length - 1];
  const seq = (anterior?.seq ?? 0) + 1;
  const hashAnterior = anterior?.hash ?? 'inicio';
  const hash = hashCyrb53(`${seq}|${quando}|${acao}|${detalhe}|${hashAnterior}`);
  const evento: EventoTrilha = { seq, quando, acao, detalhe, hashAnterior, hash };
  const completa = [...trilha, evento];
  if (completa.length <= LIMITES.trilha) return completa;
  // Truncamento com checkpoint/âncora verificável (auditoria 17/12): o
  // primeiro evento retido é um checkpoint cujo hashAnterior é o hash do
  // último evento descartado (a âncora) e cujo hash é recalculável dos
  // próprios campos. O evento seguinte aponta para a mesma âncora, então
  // verificarTrilha prova a rotação sem declarar a cadeia QUEBRADA.
  const retidos = completa.slice(-(LIMITES.trilha - 1));
  const ultimoDescartado = completa[completa.length - retidos.length - 1];
  const detalheCheckpoint =
    `Trilha truncada por limite de ${LIMITES.trilha} eventos até seq ${ultimoDescartado.seq}; ` +
    `hash âncora ${ultimoDescartado.hash}. Eventos anteriores resumidos neste checkpoint.`;
  const checkpoint: EventoTrilha = {
    seq: ultimoDescartado.seq,
    quando: ultimoDescartado.quando,
    acao: ACAO_CHECKPOINT_TRILHA,
    detalhe: detalheCheckpoint,
    hashAnterior: ultimoDescartado.hash,
    hash: hashCyrb53(
      `${ultimoDescartado.seq}|${ultimoDescartado.quando}|${ACAO_CHECKPOINT_TRILHA}|${detalheCheckpoint}|${ultimoDescartado.hash}`,
    ),
  };
  return [checkpoint, ...retidos];
}

export function trilhaTruncada(trilha: EventoTrilha[]): EventoTrilha | null {
  return trilha[0]?.acao === ACAO_CHECKPOINT_TRILHA ? trilha[0] : null;
}

export function verificarTrilha(trilha: EventoTrilha[]): boolean {
  let indice = 0;
  let hashAnterior = 'inicio';
  let seqAnterior = 0;
  const checkpoint = trilhaTruncada(trilha);
  if (checkpoint) {
    const esperadoCheckpoint = hashCyrb53(
      `${checkpoint.seq}|${checkpoint.quando}|${checkpoint.acao}|${checkpoint.detalhe}|${checkpoint.hashAnterior}`,
    );
    if (esperadoCheckpoint !== checkpoint.hash) return false;
    if (!checkpoint.detalhe.includes(checkpoint.hashAnterior)) return false;
    // O próximo evento tem de continuar exatamente da âncora do checkpoint.
    hashAnterior = checkpoint.hashAnterior;
    seqAnterior = checkpoint.seq;
    indice = 1;
  }
  for (; indice < trilha.length; indice++) {
    const evento = trilha[indice];
    if (evento.hashAnterior !== hashAnterior) return false;
    if (evento.seq !== seqAnterior + 1) return false;
    const esperado = hashCyrb53(`${evento.seq}|${evento.quando}|${evento.acao}|${evento.detalhe}|${evento.hashAnterior}`);
    if (esperado !== evento.hash) return false;
    hashAnterior = evento.hash;
    seqAnterior = evento.seq;
  }
  return true;
}

export function neutralizarFormula(celula: string): string {
  return /^[=+\-@\t\r]/.test(celula) ? `'${celula}` : celula;
}

function celulaCsv(valor: string): string {
  const seguro = neutralizarFormula(valor);
  return /[";\r\n]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
}

export function exportarConferenciaCsv(resultado: ResultadoConferencia, competencia: string): string {
  const cabecalho = 'matricula;nome;competencia;contratos_ativos;remuneracao_disponivel;limite_35;total_parcelas;excedente;percentual;situacao;rubrica_esocial';
  const linhas = resultado.linhas.map((linha) =>
    [
      linha.matricula, linha.nome, competencia, String(linha.contratosAtivos),
      (linha.remuneracaoDisponivelCentavos / 100).toFixed(2).replace('.', ','),
      (linha.limiteCentavos / 100).toFixed(2).replace('.', ','),
      (linha.totalParcelasCentavos / 100).toFixed(2).replace('.', ','),
      (linha.excedenteCentavos / 100).toFixed(2).replace('.', ','),
      formatarPercentualBps(linha.percentualBps),
      linha.situacao, REGRAS.rubricaEsocial,
    ].map(celulaCsv).join(';'),
  );
  return [cabecalho, ...linhas].join('\n');
}

export function relatorioTexto(estado: Estado, resultado: ResultadoConferencia): string {
  const partes: string[] = [
    `Folha Consignado — conferência da competência ${estado.competencia}`,
    `Empresa: ${estado.empresa || '(não informada)'}`,
    `Funcionários: ${resultado.totalFuncionarios} · Contratos ativos: ${resultado.totalContratosAtivos} · Total a descontar: ${formatarBRL(resultado.totalDescontoCentavos)}`,
    `Exceções bloqueantes: ${resultado.bloqueantes} · Atenções: ${resultado.atencoes}`,
    '',
    'Grade de conferência (limite de 35% da remuneração disponível, rubrica eSocial 9253):',
    ...resultado.linhas.map(
      (l) => `- ${l.matricula} ${l.nome}: parcelas ${formatarBRL(l.totalParcelasCentavos)} de limite ${formatarBRL(l.limiteCentavos)} (${formatarPercentualBps(l.percentualBps)}) — ${l.situacao}`,
    ),
    '',
    'Exceções:',
    ...(resultado.excecoes.length > 0
      ? resultado.excecoes.map((e) => `- [${e.severidade}] ${e.detalhe}`)
      : ['- Nenhuma exceção.']),
    '',
    'Checklist de lançamento e repasse:',
    ...estado.checklist.map((item) => `- [${item.feito ? 'x' : ' '}] ${item.descricao}${item.responsavel ? ` (${item.responsavel})` : ''}`),
    '',
    `Trilha de auditoria: ${estado.trilha.length} evento(s), cadeia ${verificarTrilha(estado.trilha) ? (trilhaTruncada(estado.trilha) ? `íntegra (truncada com checkpoint verificável até seq ${trilhaTruncada(estado.trilha)?.seq})` : 'íntegra') : 'QUEBRADA'}.`,
    'Conferência local: este relatório não lança nada no eSocial nem no Emprega Brasil.',
  ];
  return partes.join('\n');
}

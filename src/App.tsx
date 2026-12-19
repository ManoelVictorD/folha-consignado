import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LIMITES, REGRAS, conferir, csvExemplo, exportarConferenciaCsv, formatarBRL,
  formatarPercentualBps, parseContratosCsv, registrarEvento, regraVencida,
  relatorioTexto, trilhaTruncada, verificarTrilha, type Estado,
} from './lib/core';
import { ESTADO_DEMO, ESTADO_VAZIO } from './lib/demo';
import { estadoSchema, importarJSON } from './lib/validate';

declare global {
  interface Window {
    folhaConsignado?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

const CHAVE_LOCAL = 'folha-consignado-estado-v1';
const CHAVE_BACKUP_LOCAL = 'folha-consignado-estado-backup-v1';
const LIMITE_BACKUP_BYTES = 5_000_000;
const ROTULO_SITUACAO: Record<string, string> = {
  ok: 'Dentro do limite',
  'no-limite': 'Exatamente no limite de 35%',
  excede: 'Acima do limite de 35%',
  'sem-remuneracao': 'Sem remuneração informada',
  'sem-desconto': 'Sem desconto nesta folha',
};

function baixar(nome: string, conteudo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [estado, setEstado] = useState<Estado>(ESTADO_DEMO);
  const [csvAtual, setCsvAtual] = useState('');
  const [csvAnterior, setCsvAnterior] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erros, setErros] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(true);
  // Estado salvo ilegível/inválido: erro visível, salvamento bloqueado e
  // backup guardado — nunca substituído pelo exemplo nem sobrescrito em
  // silêncio (auditoria 17/12).
  const [erroCarga, setErroCarga] = useState('');
  const [backupIlegivel, setBackupIlegivel] = useState('');
  const carregou = useRef(false);
  const bloqueadoSalvar = useRef(false);

  const resultado = useMemo(
    () => conferir(estado.contratos, estado.competencia, estado.anteriores),
    [estado],
  );
  const checklistCompleto = estado.checklist.every((item) => item.feito);
  const conferido = estado.contratos.length > 0 && resultado.bloqueantes === 0;
  const vencida = regraVencida(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      try {
        if (window.folhaConsignado) {
          const bruto = await window.folhaConsignado.carregarEstado();
          if (!ativo) return;
          if (bruto === null || bruto === undefined) return; // sem estado salvo: exemplo
          const marcador = bruto as { folhaEstadoIlegivel?: unknown; backup?: unknown };
          if (marcador && typeof marcador === 'object' && marcador.folhaEstadoIlegivel === true) {
            bloqueadoSalvar.current = true;
            setEstado(ESTADO_VAZIO);
            setBackupIlegivel(typeof marcador.backup === 'string' ? marcador.backup : '');
            setErroCarga('O estado salvo neste aparelho está ilegível ou inválido e NÃO foi substituído pelo exemplo nem sobrescrito. Um backup do arquivo original foi guardado. Baixe/guarde esse backup ou comece uma mesa nova de forma explícita abaixo.');
            return;
          }
          const parsed = estadoSchema.safeParse(bruto);
          if (parsed.success) { setEstado(parsed.data); return; }
          bloqueadoSalvar.current = true;
          setEstado(ESTADO_VAZIO);
          setBackupIlegivel(JSON.stringify(bruto));
          setErroCarga('O estado salvo neste aparelho está inválido e NÃO foi substituído pelo exemplo nem sobrescrito. Baixe o backup abaixo ou comece uma mesa nova de forma explícita.');
          return;
        }
        const textoSalvo = localStorage.getItem(CHAVE_LOCAL);
        if (textoSalvo === null) return; // primeira visita: exemplo fictício
        let bruto: unknown;
        try {
          bruto = JSON.parse(textoSalvo);
        } catch {
          bruto = undefined;
        }
        const parsed = bruto === undefined ? null : estadoSchema.safeParse(bruto);
        if (!ativo) return;
        if (parsed?.success) { setEstado(parsed.data); return; }
        // Ilegível/inválido: quarentena em chave de backup, mesa vazia,
        // salvamento bloqueado até decisão explícita da pessoa.
        try { localStorage.setItem(CHAVE_BACKUP_LOCAL, textoSalvo); } catch { /* backup também vai para download */ }
        bloqueadoSalvar.current = true;
        setEstado(ESTADO_VAZIO);
        setBackupIlegivel(textoSalvo);
        setErroCarga('O estado salvo neste aparelho está ilegível ou inválido e NÃO foi substituído pelo exemplo nem sobrescrito. Ele foi guardado em backup. Baixe o backup abaixo ou comece uma mesa nova de forma explícita.');
      } catch {
        if (!ativo) return;
        bloqueadoSalvar.current = true;
        setEstado(ESTADO_VAZIO);
        setErroCarga('Não foi possível ler o estado salvo neste aparelho. Nada foi substituído pelo exemplo nem sobrescrito, e o salvamento automático está bloqueado até você decidir abaixo.');
      } finally {
        carregou.current = true;
        if (ativo) setCarregando(false);
      }
    }
    void carregar();
    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    if (!carregou.current || bloqueadoSalvar.current) return;
    if (window.folhaConsignado) {
      void window.folhaConsignado.salvarEstado(estado);
    } else {
      try { localStorage.setItem(CHAVE_LOCAL, JSON.stringify(estado)); } catch { /* cota cheia: segue em memória */ }
    }
  }, [estado]);

  function aplicar(novo: Estado, acao: string, detalhe: string) {
    setEstado({ ...novo, trilha: registrarEvento(novo.trilha, acao, detalhe, new Date().toISOString()) });
  }

  function importar(texto: string, destino: 'atual' | 'anterior') {
    const { contratos, erros: falhas } = parseContratosCsv(texto);
    setErros(falhas);
    if (contratos.length === 0) {
      setMensagem('Nada foi importado: corrija os erros abaixo e tente de novo.');
      return;
    }
    if (destino === 'atual') {
      aplicar({ ...estado, contratos }, 'importacao', `${contratos.length} contrato(s) importados da competência ${estado.competencia}.`);
      setMensagem(`Contratos importados: ${contratos.length} linha(s) válidas${falhas.length ? `, ${falhas.length} com erro` : ''}.`);
    } else {
      aplicar({ ...estado, anteriores: contratos }, 'importacao-anterior', `${contratos.length} contrato(s) da folha anterior importados para comparação.`);
      setMensagem(`Folha anterior importada: ${contratos.length} contrato(s) para comparar divergências.`);
    }
  }

  async function importarArquivo(arquivo: File | undefined, destino: 'atual' | 'anterior') {
    if (!arquivo) return;
    if (arquivo.size > LIMITES.csvCaracteres) {
      setErros([`Arquivo grande demais (limite de ${LIMITES.csvCaracteres} caracteres). Divida por competência.`]);
      setMensagem('Nada foi importado: arquivo acima do limite.');
      return;
    }
    importar(await arquivo.text(), destino);
  }

  function guardarBackupAtual(motivo: string) {
    const conteudo = JSON.stringify(estado, null, 2);
    try { localStorage.setItem(CHAVE_BACKUP_LOCAL, conteudo); } catch { /* download abaixo é o backup */ }
    baixar(`backup-folha-consignado-${estado.competencia}-${motivo}.json`, conteudo, 'application/json');
  }

  // Ação destrutiva: confirmação + backup baixado + trilha preservada com o
  // evento registrado (auditoria 17/12). Cancelar não muda nada.
  function substituirMesa(novo: Estado, acao: string, detalhe: string, pergunta: string, mensagemOk: string) {
    if (!window.confirm(pergunta)) {
      setMensagem('Ação cancelada: a mesa atual foi mantida, sem apagar nada.');
      return;
    }
    guardarBackupAtual(acao);
    aplicar({ ...novo, trilha: estado.trilha }, acao, `${detalhe} Backup JSON da mesa anterior baixado antes da substituição.`);
    setMensagem(mensagemOk);
    setErros([]);
  }

  async function importarBackupJson(arquivo: File | undefined) {
    if (!arquivo) return;
    if (arquivo.size > LIMITE_BACKUP_BYTES) {
      setErros(['Backup JSON grande demais (limite de 5 MB). Nada foi importado.']);
      return;
    }
    const importado = importarJSON(await arquivo.text());
    if (!importado) {
      setErros(['Backup JSON inválido ou de versão incompatível. Nada foi importado e a mesa atual foi mantida.']);
      setMensagem('Importação de backup recusada: mesa atual mantida.');
      return;
    }
    substituirMesa(
      importado, 'estado-importado',
      `Estado restaurado de backup JSON (${importado.contratos.length} contrato(s), competência ${importado.competencia}).`,
      'Restaurar este backup substitui a mesa atual. Um backup JSON da mesa atual será baixado antes. Continuar?',
      'Backup restaurado: confira a grade e as exceções antes de lançar.',
    );
  }

  function comecarMesaNovaAposErro() {
    if (!window.confirm('Começar uma mesa nova? O estado ilegível continua guardado em backup e só será substituído a partir de agora, por esta decisão explícita.')) return;
    bloqueadoSalvar.current = false;
    setErroCarga('');
    aplicar(
      { ...ESTADO_VAZIO, trilha: [] }, 'mesa-nova-apos-estado-ilegivel',
      'Mesa nova começada por decisão explícita após estado salvo ilegível; backup do original preservado.',
    );
    setMensagem('Mesa nova começada. O backup do estado ilegível foi preservado.');
  }

  return (
    <main className="mesa" aria-busy={carregando}>
      <header className="holerite-topo">
        <div>
          <p className="rubrica">Departamento pessoal · Crédito do Trabalhador · rubrica eSocial 9253</p>
          <h1>Folha Consignado</h1>
          <p className="subtitulo">
            Confira o arquivo de contratos antes de lançar: limite de 35% da remuneração
            disponível, duplicados, encerrados e divergência com a folha anterior.
            Tudo local — nada sai desta máquina e nada é lançado no eSocial por aqui.
          </p>
        </div>
        <div className={`carimbo ${conferido ? 'carimbo-ok' : 'carimbo-pendente'}`} aria-live="polite">
          {conferido ? (checklistCompleto ? 'Conferido e repassado' : 'Conferido') : 'A conferir'}
        </div>
      </header>

      {carregando && (
        <p className="carregando-mesa" role="status" aria-live="polite">
          Carregando a mesa salva neste aparelho… enquanto isso, o exemplo
          fictício fica visível e nada é gravado por cima.
        </p>
      )}

      {erroCarga && (
        <div className="alerta" role="alert">
          <p>{erroCarga}</p>
          <div className="acoes">
            {backupIlegivel && (
              <button type="button" onClick={() => baixar('backup-estado-ilegivel-folha-consignado.json', backupIlegivel, 'application/json')}>
                Baixar backup do estado ilegível
              </button>
            )}
            <button type="button" className="secundario" onClick={comecarMesaNovaAposErro}>
              Começar mesa nova (backup preservado)
            </button>
          </div>
        </div>
      )}

      {vencida && (
        <p className="alerta" role="alert">
          As regras conferidas em {REGRAS.conferidaEm} venceram em {REGRAS.validadeAte}:
          confirme limite e rubrica na fonte oficial antes de lançar.
        </p>
      )}

      <fieldset disabled={carregando || erroCarga !== ''} className="mesa-campos">
      <section className="folha" aria-labelledby="titulo-empresa">
        <h2 id="titulo-empresa">Competência em conferência</h2>
        <div className="campos">
          <label>
            Empresa
            <input
              value={estado.empresa}
              maxLength={120}
              onChange={(e) => setEstado({ ...estado, empresa: e.target.value })}
              placeholder="Nome da empresa"
            />
          </label>
          <label>
            Competência (AAAA-MM)
            <input
              value={estado.competencia}
              pattern="\d{4}-\d{2}"
              onChange={(e) => setEstado({ ...estado, competencia: e.target.value })}
            />
          </label>
          <div className="acoes">
            <button type="button" onClick={() => substituirMesa(ESTADO_DEMO, 'exemplo-carregado', 'Exemplo fictício carregado substituindo a mesa.', 'Carregar o exemplo fictício substitui a mesa atual. Um backup JSON da mesa atual será baixado antes. Continuar?', 'Exemplo fictício carregado. Backup da mesa anterior baixado.')}>
              Carregar exemplo fictício
            </button>
            <button type="button" className="secundario" onClick={() => substituirMesa(ESTADO_VAZIO, 'mesa-limpa', 'Mesa limpa por decisão explícita.', 'Limpar a mesa apaga os contratos em conferência. Um backup JSON da mesa atual será baixado antes. Continuar?', 'Mesa limpa: importe o arquivo de contratos. Backup da mesa anterior baixado.')}>
              Limpar mesa
            </button>
          </div>
        </div>
        <p className="nota">
          Contexto: o Crédito do Trabalhador passou de R$ 200 bilhões, com 26,8 milhões de
          contratos ativos e inadimplência de 10,80% em outubro/2026 — parte do atraso nasce
          de erro de desconto e repasse na folha. Fonte: {REGRAS.fonte}. Regras conferidas
          em {REGRAS.conferidaEm}, válidas até {REGRAS.validadeAte}.
        </p>
      </section>

      <section className="folha" aria-labelledby="titulo-importar">
        <h2 id="titulo-importar">1 · Importar o arquivo de contratos</h2>
        <p>
          Formato CSV documentado (separador <code>;</code> ou <code>,</code>):
          {' '}<code>matricula;nome;contrato;instituicao;parcela;remuneracao_disponivel;competencia;situacao;parcelas_restantes</code>.
          Valores como <code>1.234,56</code>; situação <code>ativo</code> ou <code>encerrado</code>.
          É o arquivo que você monta a partir do download do Emprega Brasil — o app não acessa o Emprega Brasil.
        </p>
        <label>
          CSV de contratos da competência
          <textarea
            rows={6}
            value={csvAtual}
            onChange={(e) => setCsvAtual(e.target.value)}
            placeholder={csvExemplo()}
          />
        </label>
        <div className="acoes">
          <button type="button" onClick={() => importar(csvAtual, 'atual')}>Importar contratos</button>
          <label className="botao-arquivo">
            Importar de arquivo CSV
            <input type="file" accept=".csv,text/csv,text/plain" onChange={(e) => void importarArquivo(e.target.files?.[0], 'atual')} />
          </label>
          <button type="button" className="secundario" onClick={() => setCsvAtual(csvExemplo())}>Preencher com o CSV de exemplo</button>
        </div>
        <label>
          CSV da folha anterior (opcional, para divergências)
          <textarea rows={3} value={csvAnterior} onChange={(e) => setCsvAnterior(e.target.value)} />
        </label>
        <div className="acoes">
          <button type="button" className="secundario" onClick={() => importar(csvAnterior, 'anterior')}>Importar folha anterior</button>
        </div>
        {mensagem && <p className="sucesso" role="status">{mensagem}</p>}
        {erros.length > 0 && (
          <div className="erros" role="alert">
            <h3>Erros de importação</h3>
            <ul>{erros.map((erro) => <li key={erro}>{erro}</li>)}</ul>
          </div>
        )}
      </section>

      <section className="folha" aria-labelledby="titulo-grade">
        <h2 id="titulo-grade">2 · Grade de conferência — limite de 35%</h2>
        {estado.contratos.length === 0 ? (
          <p className="vazio">Nenhum contrato na mesa. Importe o CSV ou carregue o exemplo fictício para ver a grade.</p>
        ) : (
          <>
            <p className="resumo">
              {resultado.totalFuncionarios} funcionário(s) · {resultado.totalContratosAtivos} contrato(s) ativo(s) ·
              total a descontar {formatarBRL(resultado.totalDescontoCentavos)} ·
              {' '}{resultado.bloqueantes} exceção(ões) bloqueante(s), {resultado.atencoes} atenção(ões)
            </p>
            <div className="tabela-rolavel" tabIndex={0} role="region" aria-label="Grade de conferência, rolável horizontalmente">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Matrícula</th><th scope="col">Funcionário</th>
                    <th scope="col">Remuneração disponível</th><th scope="col">Limite de 35%</th>
                    <th scope="col">Parcelas</th><th scope="col">% da remuneração</th>
                    <th scope="col">Situação</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.linhas.map((linha) => (
                    <tr key={linha.matricula} className={`linha-${linha.situacao}`}>
                      <td>{linha.matricula}</td>
                      <td>{linha.nome}</td>
                      <td>{formatarBRL(linha.remuneracaoDisponivelCentavos)}</td>
                      <td>{formatarBRL(linha.limiteCentavos)}</td>
                      <td>{formatarBRL(linha.totalParcelasCentavos)}</td>
                      <td>{formatarPercentualBps(linha.percentualBps)}</td>
                      <td>{ROTULO_SITUACAO[linha.situacao]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="folha excecoes" aria-labelledby="titulo-excecoes">
        <h2 id="titulo-excecoes">Painel de exceções</h2>
        {resultado.excecoes.length === 0 ? (
          <p className="vazio">Nenhuma exceção: nenhum duplicado, encerrado ou estouro de limite nesta conferência.</p>
        ) : (
          <ul>
            {resultado.excecoes.map((excecao, indice) => (
              <li key={`${excecao.tipo}-${excecao.contrato}-${indice}`} className={`excecao-${excecao.severidade}`}>
                <strong>{excecao.severidade === 'bloqueante' ? 'Bloqueante' : 'Atenção'}:</strong> {excecao.detalhe}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="folha" aria-labelledby="titulo-checklist">
        <h2 id="titulo-checklist">3 · Checklist de lançamento e repasse</h2>
        <ul className="checklist">
          {estado.checklist.map((item) => (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={item.feito}
                  onChange={(e) => aplicar(
                    { ...estado, checklist: estado.checklist.map((i) => (i.id === item.id ? { ...i, feito: e.target.checked } : i)) },
                    e.target.checked ? 'checklist-feito' : 'checklist-desfeito',
                    item.descricao,
                  )}
                />
                {item.descricao}
              </label>
              <input
                aria-label={`Responsável: ${item.descricao}`}
                value={item.responsavel}
                maxLength={80}
                placeholder="Responsável"
                onChange={(e) => setEstado({
                  ...estado,
                  checklist: estado.checklist.map((i) => (i.id === item.id ? { ...i, responsavel: e.target.value } : i)),
                })}
              />
            </li>
          ))}
        </ul>
        <div className="acoes">
          <button type="button" onClick={() => baixar(`conferencia-${estado.competencia}.csv`, exportarConferenciaCsv(resultado, estado.competencia), 'text/csv')}>
            Exportar conferência em CSV
          </button>
          <button type="button" className="secundario" onClick={() => baixar(`relatorio-${estado.competencia}.txt`, relatorioTexto(estado, resultado), 'text/plain')}>
            Exportar relatório com trilha
          </button>
          <button type="button" className="secundario" onClick={() => { guardarBackupAtual('manual'); setMensagem('Backup JSON da mesa atual baixado.'); }}>
              Exportar backup JSON
          </button>
          <label className="botao-arquivo">
              Importar backup JSON
            <input type="file" accept=".json,application/json" onChange={(e) => void importarBackupJson(e.target.files?.[0])} />
          </label>
        </div>
      </section>

      <section className="folha" aria-labelledby="titulo-trilha">
        <h2 id="titulo-trilha">Trilha de auditoria</h2>
        <p className="nota">
          Cada importação e cada item do checklist entra na trilha encadeada por hash
          ({verificarTrilha(estado.trilha)
            ? (trilhaTruncada(estado.trilha)
              ? `cadeia íntegra, truncada com checkpoint verificável até seq ${trilhaTruncada(estado.trilha)?.seq}`
              : 'cadeia íntegra')
            : 'CADEIA QUEBRADA — confira o arquivo de estado'}).
        </p>
        {estado.trilha.length === 0 ? (
          <p className="vazio">Nenhum evento ainda nesta mesa.</p>
        ) : (
          <ol className="trilha">
            {[...estado.trilha].reverse().slice(0, 20).map((evento) => (
              <li key={evento.seq}>
                <span className="trilha-acao">{evento.acao}</span> {evento.detalhe}
                {' '}<span className="trilha-hash">#{evento.seq} · {evento.hash.slice(0, 8)}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      </fieldset>

      <footer className="rodape">
        <p>
          Folha Consignado confere localmente e gera checklist e relatório. Ele não acessa
          Emprega Brasil, eSocial ou banco, não lança desconto e não paga repasse — quem
          lança e repassa é você, no seu sistema de folha. Confirme as regras com o seu
          contador. Grátis, código aberto (MIT).
        </p>
      </footer>
    </main>
  );
}

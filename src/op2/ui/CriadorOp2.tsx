'use client';

import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import {
  aprimoramentosPrincipais,
  calcular,
  catalogo,
  distribuicoes,
  elementos,
  escolhasDePericia,
  materializar,
  melhoriasDe,
  novoProjeto,
  perfis,
  referencias,
  type Projeto,
} from '../regras/criacao';
import { rotuloDe } from '../regras/pericias';
import { ATRIBUTOS_OP2, ROTULO_ATRIBUTO, type FichaOp2 } from '../regras/tipos';

import { PerfisGuiados, AtributosGuiados, PericiasGuiadas } from './EscolhasGuiadas';
import { CatalogoGuiado, equipamentosGuiados } from './CatalogoGuiado';
import { ResumoCriacao, descricao, grausVinculo } from './ResumoCriacao';
const detalheInicial = () => ({ melhorias: [] as string[], alvo: '', especial: false });
const etapas = ['Identidade', 'Atributos', 'Formação', 'Perícias', 'Equipamento', 'Revisão'];
const campo =
  'min-h-11 w-full min-w-0 rounded border border-white/25 bg-neutral-950 px-3 py-2 text-base text-white focus:border-[var(--op2-primary)]';
const grade = 'grid gap-4 sm:grid-cols-2';
function Campo({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 content-start gap-1.5 text-sm text-white/80">
      <span>{nome}</span>
      {children}
    </label>
  );
}
function Lista({
  alvo,
  nome,
  valor,
  opcoes,
  mudar,
}: {
  nome: string;
  valor: string;
  alvo?: string;
  opcoes: readonly string[];
  mudar: (v: string) => void;
}) {
  return (
    <Campo nome={nome}>
      <select
        data-alvo={alvo}
        className={campo}
        value={valor}
        onChange={(e) => mudar(e.target.value)}
      >
        {!opcoes.includes(valor) && <option value={valor}>Escolha…</option>}
        {opcoes.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </Campo>
  );
}
export function CriadorOp2({
  inicial,
  salvar,
  cancelar,
}: {
  inicial?: FichaOp2;
  salvar: (f: FichaOp2) => void;
  cancelar: () => void;
}) {
  const [p, set] = useState<Projeto>(() => inicial?.criacao ?? novoProjeto());
  const [etapa, ir] = useState(0);
  const raiz = useRef<HTMLElement>(null);
  const topo = useRef<HTMLHeadingElement>(null);
  const r = calcular(p);
  const temFormacao = Boolean(
    r.niveisTreino.length || r.marcos.length || r.precisaTalento || r.especiaisAtivos.length,
  );
  const percurso = [0, 1, ...(temFormacao ? [2] : []), 3, 4, 5];
  const posicao = percurso.indexOf(etapa);
  function opcoesFormacao(nomes: string[]) {
    return nomes.map((nome) => {
      const poder = catalogo.poderes.find((o) => o.nome === nome);
      const grupo = nome.startsWith('Afinidade ·')
        ? 'Afinidade'
        : (poder?.tipo ?? (nome.startsWith('Aprimorar') ? 'Aprimorar' : 'Aprender'));
      return {
        nome,
        grupo,
        texto: descricao(nome) || aprimoramentosPrincipais[p.perfil],
        detalhe: poder?.elemento,
      };
    });
  }
  function mudar<K extends keyof Projeto>(k: K, v: Projeto[K]) {
    set((antes) => ({ ...antes, [k]: v }));
  }
  function escolher(k: 'treinos' | 'poderes', i: number, v: string) {
    mudar(
      k,
      Array.from({ length: Math.max(p[k].length, i + 1) }, (_, j) =>
        j === i ? v : (p[k][j] ?? ''),
      ),
    );
  }
  function detalhe(i: number, patch: Partial<Projeto['detalhes'][number]>) {
    mudar(
      'detalhes',
      p.itens.map((_, j) =>
        j === i
          ? { ...(p.detalhes[j] ?? detalheInicial()), ...patch }
          : (p.detalhes[j] ?? detalheInicial()),
      ),
    );
  }
  function navegar(i: number, alvo?: string) {
    ir(i);
    requestAnimationFrame(() => {
      const campo =
        alvo && raiz.current?.querySelector<HTMLElement>('[data-alvo="' + CSS.escape(alvo) + '"]');
      if (!campo) {
        topo.current?.focus();
        return;
      }
      for (let el: HTMLElement | null = campo; el; el = el.parentElement)
        if (el instanceof HTMLDetailsElement) el.open = true;
      const controle = campo.matches('input,select,button,[tabindex]')
        ? campo
        : campo.querySelector<HTMLElement>(
            'input:not(:disabled),select:not(:disabled),button:not(:disabled),summary',
          );
      (controle ?? topo.current)?.focus({ preventScroll: true });
      campo.scrollIntoView({ block: 'center' });
    });
  }
  return (
    <section
      ref={raiz}
      data-perfil={p.perfil}
      className="min-w-0 [&_button]:min-h-11 rounded-lg border border-[var(--op2-border)] bg-[var(--op2-fundo)] text-white"
    >
      <header className="border-b border-white/15 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-3xl">{inicial ? 'Editar ficha' : 'Criar ficha'}</h2>
          <span className="text-sm text-white/65">
            Etapa {posicao + 1} de {percurso.length}
          </span>
        </div>
        <label className="mt-3 grid gap-1 text-sm sm:hidden">
          Ir para a etapa
          <select className={campo} value={etapa} onChange={(e) => navegar(Number(e.target.value))}>
            {percurso.map((i) => (
              <option key={i} value={i}>
                {etapas[i]}
              </option>
            ))}
          </select>
        </label>
        <nav aria-label="Etapas de criação" className="mt-4 hidden flex-wrap gap-1 sm:flex">
          {percurso.map((i) => (
            <button
              key={i}
              type="button"
              aria-current={i === etapa ? 'step' : undefined}
              onClick={() => navegar(i)}
              className={
                'min-h-11 rounded px-3 text-sm ' +
                (i === etapa
                  ? 'bg-[var(--op2-badge)] text-white'
                  : 'text-white/70 hover:bg-white/10')
              }
            >
              {etapas[i]}
            </button>
          ))}
        </nav>
        <details className="rounded border border-white/15 px-3 lg:hidden">
          <summary className="cursor-pointer py-3">Ver minha ficha</summary>
          <ResumoCriacao p={p} />
        </details>
      </header>
      <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_13rem]">
        <div className="grid min-w-0 content-start gap-4">
          <h3 ref={topo} tabIndex={-1} className="font-display text-2xl">
            {etapas[etapa]}
          </h3>
          {etapa === 0 && (
            <>
              <PerfisGuiados perfil={p.perfil} mudar={(v) => mudar('perfil', v)} />
              <Campo nome="Nome">
                <input
                  className={campo}
                  data-alvo="nome"
                  maxLength={100}
                  value={p.nome}
                  onChange={(e) => mudar('nome', e.target.value)}
                />
              </Campo>
              <Campo nome="Quem é seu personagem? (opcional)">
                <textarea
                  className={campo}
                  value={p.conceito}
                  onChange={(e) => mudar('conceito', e.target.value)}
                />
              </Campo>
              <details data-alvo="campanha">
                <summary className="cursor-pointer py-3">
                  Início da campanha · Nível {p.nivel} · NEX {p.nex}%
                </summary>
                <div className={grade}>
                  <Lista
                    nome="Nível"
                    valor={String(p.nivel)}
                    opcoes={Array.from({ length: 10 }, (_, i) => String(i + 1))}
                    mudar={(v) => mudar('nivel', Number(v))}
                  />
                  <Campo nome="NEX (%)">
                    <input
                      type="number"
                      min={0}
                      max={99}
                      className={campo}
                      value={p.nex}
                      onChange={(e) => mudar('nex', Number(e.target.value))}
                    />
                  </Campo>
                </div>
                <details>
                  <summary className="cursor-pointer py-2">
                    Treinamentos concedidos pelo mestre
                  </summary>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="secondary"
                      disabled={!p.treinosDoMestre}
                      onClick={() => mudar('treinosDoMestre', p.treinosDoMestre - 1)}
                    >
                      Remover um
                    </Button>
                    {p.treinosDoMestre}
                    <Button
                      variant="secondary"
                      onClick={() => mudar('treinosDoMestre', p.treinosDoMestre + 1)}
                    >
                      Adicionar um
                    </Button>
                  </div>
                </details>
              </details>
              <div data-alvo="vocacao">
                <CatalogoGuiado
                  titulo="Qual é o seu ofício?"
                  valor={p.vocacao}
                  opcoes={r.vocacoes.map((v) => ({
                    nome: v.nome,
                    grupo: v.fonte === 'Homebrew' ? 'Opções da mesa' : 'Vocações',
                    texto: v.texto,
                    detalhe: v.habilidade,
                  }))}
                  escolher={(v) => mudar('vocacao', v)}
                />
              </div>
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  checked={p.homebrew}
                  onChange={(e) => mudar('homebrew', e.target.checked)}
                />{' '}
                Incluir opções da mesa
              </label>
            </>
          )}
          {etapa === 1 && (
            <>
              <AtributosGuiados
                p={p}
                r={r}
                mudar={(v) => mudar('passos', v)}
                revisar={() => navegar(3)}
              />
              <fieldset>
                <legend className="mb-2 font-display text-xl">Vida e determinação</legend>
                <p className="mb-3 text-sm text-white/70">
                  Escolha como seus pontos de vida (PV) e determinação (PD) crescem por nível.
                </p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {(Object.keys(distribuicoes) as Projeto['distribuicao'][]).map((opcao) => {
                    const previa = calcular({ ...p, distribuicao: opcao });
                    return (
                      <label
                        key={opcao}
                        className={
                          'cursor-pointer rounded border p-3 ' +
                          (opcao === p.distribuicao
                            ? 'border-[var(--op2-primary)]'
                            : 'border-white/20')
                        }
                      >
                        <input
                          type="radio"
                          name="crescimento-op2"
                          checked={opcao === p.distribuicao}
                          onChange={() => mudar('distribuicao', opcao)}
                        />{' '}
                        <strong>{opcao}</strong>
                        <span className="mt-1 block text-sm">
                          {previa.pv} PV · {previa.pd} PD
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {p.nex >= 50 && (
                <div className={grade}>
                  <Lista
                    nome="Afinidade elemental"
                    valor={p.afinidade}
                    opcoes={elementos}
                    mudar={(v) => mudar('afinidade', v)}
                  />
                  <Lista
                    nome="Aumento de atributo por afinidade"
                    valor={ROTULO_ATRIBUTO[p.atributoNex]}
                    opcoes={Object.values(ROTULO_ATRIBUTO)}
                    mudar={(v) =>
                      mudar('atributoNex', ATRIBUTOS_OP2.find((a) => ROTULO_ATRIBUTO[a] === v)!)
                    }
                  />
                </div>
              )}
            </>
          )}
          {etapa === 2 && (
            <>
              <p>
                {p.vocacao} · {descricao(p.vocacao)}
              </p>

              {r.niveisTreino.map((n, i) => (
                <div key={i} data-alvo={'treino-' + i}>
                  <CatalogoGuiado
                    titulo={n ? 'Treinamento · nível ' + n : 'Treinamento do mestre'}
                    valor={p.treinos[i]}
                    opcoes={opcoesFormacao(r.opcoesTreino[i])}
                    escolher={(v) => escolher('treinos', i, v)}
                  />
                </div>
              ))}
              {r.precisaTalento && (
                <Lista
                  alvo="talento"
                  nome="Habilidade de Talentoso"
                  valor={p.talento}
                  opcoes={r.tecnicas.map((x) => x.nome)}
                  mudar={(v) => mudar('talento', v)}
                />
              )}
              {r.conhecidos.includes('Aprimorar · Talentoso') && (
                <Lista
                  alvo="talentoExtra"
                  nome="Habilidade de outro perfil"
                  valor={p.talentoExtra}
                  opcoes={r.talentosExtras.map((t) => t.nome)}
                  mudar={(v) => mudar('talentoExtra', v)}
                />
              )}
              {r.especiaisAtivos.map((n) => (
                <Lista
                  key={n}
                  alvo={'especial-' + n}
                  nome={'Perícia de ' + n}
                  valor={p.especialidades[n] || ''}
                  opcoes={escolhasDePericia(n)}
                  mudar={(v) => mudar('especialidades', { ...p.especialidades, [n]: v })}
                />
              ))}
              {r.marcos.map((n, i) => (
                <div key={i} data-alvo={'poder-' + i}>
                  <CatalogoGuiado
                    titulo={'Poder ou ritual · NEX ' + n + '%'}
                    valor={p.poderes[i]}
                    opcoes={opcoesFormacao(r.opcoesPoder[i])}
                    escolher={(v) => escolher('poderes', i, v)}
                  />
                </div>
              ))}
            </>
          )}
          {etapa === 3 && <PericiasGuiadas p={p} r={r} mudar={(v) => mudar('pericias', v)} />}
          {etapa === 4 && (
            <>
              <CatalogoGuiado
                titulo="Escolha seu equipamento"
                opcoes={equipamentosGuiados}
                inventario
                escolher={(nome) => mudar('itens', [...p.itens, nome])}
              />
              <p
                role="status"
                data-alvo="inventario"
                tabIndex={-1}
                className="sticky top-14 z-10 rounded border border-white/15 bg-neutral-950 p-3"
              >
                Compra {r.custo}/{r.compra} · Carga {r.carga}/{r.atributos.FISICO.slice(1)}
                {r.carga > Number(r.atributos.FISICO.slice(1)) ? ' · Sobrecarregado' : ''}
              </p>
              {p.itens.map((n, i) => {
                const t = catalogo.itens.find((x) => x.nome === n)!;
                const d = p.detalhes[i] ?? detalheInicial();
                const disponiveis = melhoriasDe(t).filter(
                  (m) =>
                    (!d.melhorias.includes(m) ||
                      m === 'Kit médico aprimorado' ||
                      (m === 'Munição extra' && d.melhorias.length < 2)) &&
                    (m !== 'Cruel' || d.melhorias.includes('Afiada')) &&
                    (m !== 'Precisa' || d.melhorias.includes('Certeira')),
                );
                return (
                  <fieldset
                    key={i}
                    data-alvo={'item-' + i}
                    className="grid gap-2 rounded border border-white/20 p-3"
                  >
                    <legend>{n}</legend>
                    <p>{t.texto}</p>
                    {d.melhorias.length < 3 && disponiveis.length > 0 && (
                      <Lista
                        nome="Adicionar melhoria (+1 custo)"
                        valor=""
                        opcoes={disponiveis}
                        mudar={(v) => detalhe(i, { melhorias: [...d.melhorias, v] })}
                      />
                    )}
                    {d.melhorias.length > 0 && (
                      <Button
                        variant="secondary"
                        onClick={() => detalhe(i, { melhorias: d.melhorias.slice(0, -1) })}
                      >
                        Desfazer melhoria · {d.melhorias.join(', ')}
                      </Button>
                    )}
                    {n === 'Utensílio / Vestimenta' && (
                      <Lista
                        alvo={'uso-' + i}
                        nome="Perícia do item"
                        valor={d.alvo}
                        opcoes={referencias.map(rotuloDe)}
                        mudar={(v) => detalhe(i, { alvo: v })}
                      />
                    )}
                    {(n === 'Pacote de Munição' || n === 'Item cotidiano') && (
                      <Campo nome={n === 'Item cotidiano' ? 'Nome do item' : 'Arma abastecida'}>
                        <input
                          className={campo}
                          data-alvo={'uso-' + i}
                          value={d.alvo}
                          onChange={(e) => detalhe(i, { alvo: e.target.value })}
                        />
                      </Campo>
                    )}
                    {r.conhecidos.includes('Engenheiro') && (
                      <label>
                        <input
                          type="checkbox"
                          checked={d.especial}
                          onChange={(e) => detalhe(i, { especial: e.target.checked })}
                        />{' '}
                        Item de Magnum Opus
                      </label>
                    )}
                    <Button
                      variant="secondary"
                      aria-label={'Remover ' + n}
                      onClick={() =>
                        set({
                          ...p,
                          itens: p.itens.filter((_, j) => i !== j),
                          detalhes: p.itens
                            .map((_, j) => p.detalhes[j] ?? detalheInicial())
                            .filter((_, j) => i !== j),
                        })
                      }
                    >
                      Remover item
                    </Button>
                  </fieldset>
                );
              })}
              <h4 className="font-display text-xl">Relações</h4>
              {p.vinculos.map((v, i) => (
                <div key={i} className={grade}>
                  <Campo nome="Pessoa">
                    <input
                      className={campo}
                      data-alvo={'vinculo-' + i}
                      value={v.pessoa}
                      onChange={(e) =>
                        mudar(
                          'vinculos',
                          p.vinculos.map((x, j) =>
                            j === i ? { ...x, pessoa: e.target.value } : x,
                          ),
                        )
                      }
                    />
                  </Campo>
                  <Lista
                    nome="Grau da relação"
                    valor={grausVinculo[v.grau - 1]}
                    opcoes={grausVinculo}
                    mudar={(g) =>
                      mudar(
                        'vinculos',
                        p.vinculos.map((x, j) =>
                          j === i ? { ...x, grau: grausVinculo.indexOf(g) + 1 } : x,
                        ),
                      )
                    }
                  />
                  <Button
                    variant="secondary"
                    onClick={() =>
                      mudar(
                        'vinculos',
                        p.vinculos.filter((_, j) => i !== j),
                      )
                    }
                  >
                    Remover relação
                  </Button>
                </div>
              ))}
              <Button
                variant="secondary"
                onClick={() => mudar('vinculos', [...p.vinculos, { pessoa: '', grau: 1 }])}
              >
                Adicionar relação
              </Button>
              <Campo nome="Anotações e decisões da mesa">
                <textarea
                  className={campo}
                  value={p.notas}
                  onChange={(e) => mudar('notas', e.target.value)}
                />
              </Campo>
            </>
          )}
          {etapa === 5 && (
            <>
              <ResumoCriacao p={p} editar={navegar} temFormacao={temFormacao} />
              {r.falhas.length > 0 && (
                <div role="status" className="rounded border border-amber-400/50 p-3">
                  <strong>Antes de salvar</strong>
                  <ul>
                    {r.pendencias.map((v, i) => (
                      <li key={i}>
                        <button
                          className="py-2 text-left underline underline-offset-4"
                          onClick={() => navegar(v.etapa, v.alvo)}
                        >
                          {v.mensagem} →
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        <aside className="hidden lg:block h-fit space-y-2 border-l-2 border-[var(--op2-border)] pl-4">
          <p className="break-words font-display text-xl">{p.nome || 'Personagem'}</p>
          <p className="text-sm">
            {perfis[p.perfil].nome} · Nível {p.nivel}
          </p>
          <p className="font-dados">
            {r.pv} PV · {r.pd} PD
          </p>
        </aside>
      </div>
      <footer className="flex flex-wrap justify-between gap-2 border-t border-white/15 p-4">
        <Button variant="secondary" onClick={cancelar}>
          Cancelar
        </Button>
        <div className="flex flex-wrap gap-2">
          {etapa > 0 && (
            <Button variant="secondary" onClick={() => navegar(percurso[posicao - 1])}>
              Voltar
            </Button>
          )}
          {etapa < 5 ? (
            <Button onClick={() => navegar(percurso[posicao + 1])}>Continuar</Button>
          ) : (
            <Button
              disabled={!!r.falhas.length}
              onClick={() => salvar(materializar(p, inicial?.id))}
            >
              Salvar ficha
            </Button>
          )}
        </div>
      </footer>
    </section>
  );
}

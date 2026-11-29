'use client';

import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import {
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
import { atributoBaseDe, rotuloDe } from '../regras/pericias';
import { ATRIBUTOS_OP2, ESCALA_PASSOS, ROTULO_ATRIBUTO, type FichaOp2 } from '../regras/tipos';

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
  nome,
  valor,
  opcoes,
  mudar,
}: {
  nome: string;
  valor: string;
  opcoes: readonly string[];
  mudar: (v: string) => void;
}) {
  return (
    <Campo nome={nome}>
      <select className={campo} value={valor} onChange={(e) => mudar(e.target.value)}>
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
  const [item, escolherItem] = useState(catalogo.itens[0].nome);
  const topo = useRef<HTMLHeadingElement>(null);
  const r = calcular(p);
  function mudar<K extends keyof Projeto>(k: K, v: Projeto[K]) {
    set((antes) => ({ ...antes, [k]: v }));
  }
  function escolher(k: 'treinos' | 'poderes', i: number, v: string) {
    mudar(k, [...Array.from({ length: i }, (_, j) => p[k][j] ?? ''), v]);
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
  function navegar(i: number) {
    ir(i);
    requestAnimationFrame(() => topo.current?.focus());
  }
  return (
    <section
      data-perfil={p.perfil}
      className="min-w-0 [&_button]:min-h-11 rounded-lg border border-[var(--op2-border)] bg-[var(--op2-fundo)] text-white"
    >
      <header className="border-b border-white/15 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-3xl">{inicial ? 'Editar ficha' : 'Criar ficha'}</h2>
          <span className="text-sm text-white/65">Playtest · Vigília / IDP</span>
        </div>
        <nav aria-label="Etapas de criação" className="mt-4 flex flex-wrap gap-1">
          {etapas.map((e, i) => (
            <button
              key={e}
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
              {e}
            </button>
          ))}
        </nav>
      </header>
      <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_13rem]">
        <div className="grid min-w-0 content-start gap-4">
          <h3 ref={topo} tabIndex={-1} className="font-display text-2xl">
            {etapas[etapa]}
          </h3>
          {etapa === 0 && (
            <>
              <Campo nome="Nome">
                <input
                  className={campo}
                  maxLength={100}
                  value={p.nome}
                  onChange={(e) => mudar('nome', e.target.value)}
                />
              </Campo>
              <Campo nome="Conceito">
                <textarea
                  className={campo}
                  value={p.conceito}
                  onChange={(e) => mudar('conceito', e.target.value)}
                />
              </Campo>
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
              <div className={grade}>
                <Lista
                  nome="Perfil psicológico"
                  valor={perfis[p.perfil].nome}
                  opcoes={Object.values(perfis).map((x) => x.nome)}
                  mudar={(v) => mudar('perfil', v.toUpperCase() as Projeto['perfil'])}
                />
                <Lista
                  nome="Vocação"
                  valor={p.vocacao}
                  opcoes={r.vocacoes.map((x) => x.nome)}
                  mudar={(v) => mudar('vocacao', v)}
                />
              </div>
              <p>
                {perfis[p.perfil].principal} · {perfis[p.perfil].texto}
              </p>
              <p>
                {r.vocacoes.find((v) => v.nome === p.vocacao)?.fonte} · {descricao(p.vocacao)}
              </p>
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  checked={p.homebrew}
                  onChange={(e) => mudar('homebrew', e.target.checked)}
                />{' '}
                Incluir opções homebrew do documento
              </label>
            </>
          )}
          {etapa === 1 && (
            <>
              <p role="status">Passos de atributo restantes: {r.saldoAtributos}</p>
              <div className={grade}>
                {ATRIBUTOS_OP2.map((a) => (
                  <Lista
                    key={a}
                    nome={ROTULO_ATRIBUTO[a]}
                    valor={'d' + (6 + p.passos[a] * 2)}
                    opcoes={['d6', 'd8', 'd10', 'd12']}
                    mudar={(v) =>
                      mudar('passos', { ...p.passos, [a]: (Number(v.slice(1)) - 6) / 2 })
                    }
                  />
                ))}
              </div>
              <Lista
                nome="Distribuição de PV e PD por nível"
                valor={p.distribuicao}
                opcoes={Object.keys(distribuicoes)}
                mudar={(v) => mudar('distribuicao', v as Projeto['distribuicao'])}
              />
              <p>
                Por nível: +{distribuicoes[p.distribuicao][0]} PV e +
                {distribuicoes[p.distribuicao][1]} PD.
              </p>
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
              {r.niveisTreino.map((n, i) => (
                <div key={i}>
                  <Lista
                    nome={n ? 'Treinamento · nível ' + n : 'Treinamento do mestre'}
                    valor={p.treinos[i] || ''}
                    opcoes={r.opcoesTreino[i]}
                    mudar={(v) => escolher('treinos', i, v)}
                  />
                  <p>{descricao(p.treinos[i] || '')}</p>
                </div>
              ))}
              {r.precisaTalento && (
                <Lista
                  nome="Habilidade de Talentoso"
                  valor={p.talento}
                  opcoes={r.tecnicas.map((x) => x.nome)}
                  mudar={(v) => mudar('talento', v)}
                />
              )}
              {r.conhecidos.includes('Aprimorar · Talentoso') && (
                <Lista
                  nome="Habilidade de outro perfil"
                  valor={p.talentoExtra}
                  opcoes={r.talentosExtras.map((t) => t.nome)}
                  mudar={(v) => mudar('talentoExtra', v)}
                />
              )}
              {r.especiaisAtivos.map((n) => (
                <Lista
                  key={n}
                  nome={'Perícia de ' + n}
                  valor={p.especialidades[n] || ''}
                  opcoes={escolhasDePericia(n)}
                  mudar={(v) => mudar('especialidades', { ...p.especialidades, [n]: v })}
                />
              ))}
              {r.marcos.map((n, i) => (
                <div key={n}>
                  <Lista
                    nome={'Poder ou ritual · NEX ' + n + '%'}
                    valor={p.poderes[i] || ''}
                    opcoes={r.opcoesPoder[i]}
                    mudar={(v) => escolher('poderes', i, v)}
                  />
                  <p>{descricao(p.poderes[i] || '')}</p>
                </div>
              ))}
              {!r.niveisTreino.length && !r.marcos.length && (
                <p>
                  O primeiro treinamento vem no nível 3. O primeiro poder paranormal vem em NEX 10%.
                </p>
              )}
            </>
          )}
          {etapa === 3 && (
            <>
              <p className="sticky top-14 z-10 rounded bg-neutral-900 p-3" role="status">
                Pontos restantes: {r.saldoPericias} · Limite do patamar: {ESCALA_PASSOS[r.patamar]}
              </p>
              {ATRIBUTOS_OP2.map((a) => (
                <fieldset key={a}>
                  <legend className="mb-2 font-bold">{ROTULO_ATRIBUTO[a]}</legend>
                  <div className={grade}>
                    {referencias
                      .filter((ref) => atributoBaseDe(ref) === a)
                      .map((ref) => {
                        const n = rotuloDe(ref),
                          base = r.bases[n] ?? 0;
                        return (
                          <Lista
                            key={n}
                            nome={n}
                            valor={ESCALA_PASSOS[r.graus[n]] ?? ''}
                            opcoes={ESCALA_PASSOS.slice(base, Math.max(base, r.patamar) + 1)}
                            mudar={(v) =>
                              mudar('pericias', {
                                ...p.pericias,
                                [n]:
                                  ESCALA_PASSOS.indexOf(v as (typeof ESCALA_PASSOS)[number]) - base,
                              })
                            }
                          />
                        );
                      })}
                  </div>
                </fieldset>
              ))}
            </>
          )}
          {etapa === 4 && (
            <>
              <Lista
                nome="Equipamento"
                valor={item}
                opcoes={catalogo.itens.map((t) => t.nome)}
                mudar={escolherItem}
              />
              <p>
                {descricao(item)} · Custo {catalogo.itens.find((t) => t.nome === item)?.custo}
              </p>
              <Button variant="secondary" onClick={() => mudar('itens', [...p.itens, item])}>
                Adicionar ao inventário
              </Button>
              <p>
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
                  <fieldset key={i} className="grid gap-2 rounded border border-white/20 p-3">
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
              <ResumoCriacao p={p} />
              {r.falhas.length > 0 && (
                <div role="status" className="rounded border border-amber-400/50 p-3">
                  <strong>Antes de salvar</strong>
                  <ul>
                    {r.falhas.map((v) => (
                      <li key={v}>{v}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
        <aside className="h-fit space-y-2 border-l-2 border-[var(--op2-border)] pl-4">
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
            <Button variant="secondary" onClick={() => navegar(etapa - 1)}>
              Voltar
            </Button>
          )}
          {etapa < 5 ? (
            <Button onClick={() => navegar(etapa + 1)}>Continuar</Button>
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

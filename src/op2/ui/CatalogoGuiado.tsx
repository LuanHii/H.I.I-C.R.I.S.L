'use client';

import { useId, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { catalogo } from '../regras/criacao';

export interface OpcaoGuiada {
  nome: string;
  texto: string;
  grupo: string;
  detalhe?: string;
}
const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
function combina(opcao: OpcaoGuiada, busca: string) {
  const texto = normalizar([opcao.nome, opcao.texto, opcao.grupo, opcao.detalhe].join(' '));
  return normalizar(busca)
    .trim()
    .split(/\s+/)
    .every((palavra) => texto.includes(palavra === 'curar' ? 'cur' : palavra));
}
const botao =
  'min-h-11 shrink-0 rounded border border-[var(--op2-border)] px-3 text-sm hover:bg-white/10 focus-visible:ring-2';
export function CatalogoGuiado({
  titulo,
  opcoes,
  valor,
  escolher,
  inventario = false,
}: {
  titulo: string;
  opcoes: OpcaoGuiada[];
  valor?: string;
  escolher: (nome: string) => void;
  inventario?: boolean;
}) {
  const [busca, buscar] = useState('');
  const [grupo, filtrar] = useState('');
  const [expandido, expandir] = useState(inventario);
  const [quantidade, mostrar] = useState(4);
  const id = useId(),
    acionador = useRef<HTMLButtonElement>(null);
  const selecionada = opcoes.find((o) => o.nome === valor);
  const aberto = expandido;
  const grupos = Array.from(new Set(opcoes.map((o) => o.grupo)));
  const resultados = opcoes.filter((o) => (!grupo || o.grupo === grupo) && combina(o, busca));
  function aplicar(nome: string) {
    escolher(nome);
    if (!inventario) {
      expandir(false);
      buscar('');
      filtrar('');
      mostrar(4);
      requestAnimationFrame(() => acionador.current?.focus());
    }
  }
  return (
    <section
      className="grid min-w-0 gap-3 rounded-lg border border-white/15 p-3 sm:p-4"
      aria-labelledby={id}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 id={id} className="font-display text-lg">
          {titulo}
        </h4>
        {!inventario && (
          <button
            type="button"
            className={botao}
            ref={acionador}
            aria-expanded={aberto}
            onClick={() => expandir(!aberto)}
          >
            {aberto ? 'Fechar opções' : selecionada ? 'Comparar opções' : 'Escolher'}
          </button>
        )}
      </div>
      {selecionada && (
        <div className="border-l-2 border-[var(--op2-primary)] pl-3">
          <strong>{selecionada.nome}</strong>{' '}
          {selecionada.detalhe && <small>· {selecionada.detalhe}</small>}
          <p className="text-sm text-white/80">{selecionada.texto}</p>
        </div>
      )}
      {valor && !selecionada && (
        <p role="status" className="text-amber-300">
          {valor} precisa ser revisto após a mudança nas escolhas anteriores.
        </p>
      )}
      {aberto && (
        <>
          <label className="flex min-h-11 items-center gap-2 rounded border border-white/25 bg-black/40 px-3">
            <Search aria-hidden size={17} />
            <input
              type="search"
              aria-label={'Buscar em ' + titulo}
              placeholder="Buscar por nome ou efeito"
              className="min-w-0 flex-1 bg-transparent py-2 text-base"
              value={busca}
              onChange={(e) => {
                buscar(e.target.value);
                mostrar(4);
              }}
            />
          </label>
          {grupos.length > 1 && (
            <div className="flex flex-wrap gap-1">
              {['', ...grupos].map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={grupo === g}
                  className={botao + (grupo === g ? ' bg-white/10' : '')}
                  onClick={() => {
                    filtrar(g);
                    mostrar(4);
                  }}
                >
                  {g || 'Todos'}
                </button>
              ))}
            </div>
          )}
          <ul className="divide-y divide-white/10">
            {resultados.slice(0, quantidade).map((o) => (
              <li key={o.nome} className="grid gap-1 py-3">
                <div className="flex items-center justify-between gap-2">
                  <strong>{o.nome}</strong>
                  <button
                    type="button"
                    className={botao}
                    aria-label={(inventario ? 'Adicionar ' : 'Escolher ') + o.nome}
                    onClick={() => aplicar(o.nome)}
                  >
                    {inventario ? 'Adicionar' : o.nome === valor ? 'Selecionada' : 'Escolher'}
                  </button>
                </div>
                {o.detalhe && <span className="text-sm text-white/70">{o.detalhe}</span>}
                <p className="text-sm text-white/80">
                  {o.texto.split(/Aprimorado:|Afinidade:|Discente \(/)[0].trim()}
                </p>
                {o.texto.match(/Aprimorado:|Afinidade:|Discente \(/) && (
                  <details>
                    <summary className="cursor-pointer py-2 text-sm">Regra completa</summary>
                    <p className="text-sm">{o.texto}</p>
                  </details>
                )}
              </li>
            ))}
          </ul>
          {!resultados.length && (
            <p role="status">Nenhuma opção encontrada. Tente outro termo ou filtro.</p>
          )}
          {resultados.length > quantidade && (
            <button type="button" className={botao} onClick={() => mostrar(quantidade + 6)}>
              Mostrar mais ({resultados.length - quantidade})
            </button>
          )}
        </>
      )}
    </section>
  );
}
const classes: Record<string, string> = {
  arma: 'Armas',
  armadura: 'Armaduras',
  geral: 'Itens gerais',
};
export const equipamentosGuiados = catalogo.itens.map((t) => ({
  nome: t.nome,
  grupo: classes[t.classe] ?? t.classe,
  detalhe: 'Compra +' + t.custo + ' · Carga +' + t.peso,
  texto:
    (t.classe === 'arma'
      ? 'Bônus de dano: '
      : t.classe === 'armadura'
        ? 'Pontos de armadura: '
        : '') + t.texto,
}));

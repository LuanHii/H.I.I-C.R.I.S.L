'use client';

import { useState } from 'react';
import { Eye, Focus, Zap } from 'lucide-react';
import { calcular, perfis, referencias, type Projeto } from '../regras/criacao';
import {
  atributoBaseDe,
  DESCRICAO_DA_PERICIA,
  DESCRICAO_DO_CAMPO_APTIDAO,
  rotuloDe,
} from '../regras/pericias';
import {
  ATRIBUTOS_OP2,
  ESCALA_PASSOS,
  ROTULO_ATRIBUTO,
  type AtributoOp2,
  type RefPericia,
} from '../regras/tipos';
import { IconeDeDado } from './Dados';
import { IconeDePericia } from './IconesDePericia';

type Resultado = ReturnType<typeof calcular>;
const perfisGuiados = {
  EXECUTOR: {
    icone: Zap,
    frase: 'Eu ajo primeiro.',
    explicacao: 'Suas falhas alimentam o Ímpeto para melhorar testes futuros.',
    exemplo:
      'Você falha ao arrombar a porta. Guarda um espaço de Ímpeto e pode gastá-lo para somar 1d4 em outro teste.',
  },
  ANALISTA: {
    icone: Focus,
    frase: 'Eu observo antes.',
    explicacao: 'Você acumula marcadores para ajustar os dados depois de rolar.',
    exemplo:
      'Você usa uma ação para analisar a situação. Depois de rolar, gasta um marcador para transformar um 4 em 5 num d6.',
  },
  VIGILANTE: {
    icone: Eye,
    frase: 'Eu cuido do grupo.',
    explicacao: 'Você pode ajudar alguém próximo a repetir um dado.',
    exemplo:
      'Uma aliada em alcance curto tira 2 num dado. Com Prontidão, você pode gastar 2 PD para que ela role esse dado de novo.',
  },
};
export function PerfisGuiados({
  perfil,
  mudar,
}: {
  perfil: Projeto['perfil'];
  mudar: (v: Projeto['perfil']) => void;
}) {
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-3 font-display text-2xl">
        Quando algo dá errado, qual é seu primeiro instinto?
      </legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {(Object.keys(perfisGuiados) as Projeto['perfil'][]).map((id) => {
          const opcao = perfisGuiados[id],
            Icone = opcao.icone;
          return (
            <label
              key={id}
              data-perfil={id}
              className={
                'relative grid cursor-pointer content-start gap-2 rounded-lg border p-4 focus-within:ring-2 focus-within:ring-white ' +
                (perfil === id
                  ? 'border-[var(--op2-primary)] bg-[var(--op2-primary)]/10'
                  : 'border-white/20 bg-black/30')
              }
            >
              <input
                className="absolute right-3 top-4 accent-[var(--op2-primary)]"
                type="radio"
                name="perfil-op2"
                checked={id === perfil}
                onChange={() => mudar(id)}
              />
              <Icone aria-hidden size={24} className="text-[var(--op2-primary)]" />
              <strong className="font-display text-xl">{opcao.frase}</strong>
              <span className="text-sm text-[var(--op2-primary)]">{perfis[id].nome}</span>
              <span className="text-sm text-white/75">{opcao.explicacao}</span>
            </label>
          );
        })}
      </div>
      <details
        key={perfil}
        className="rounded border-l-2 border-[var(--op2-primary)] bg-black/25 px-4"
      >
        <summary className="cursor-pointer py-3">Na mesa · {perfis[perfil].principal}</summary>
        <p className="pb-2">{perfisGuiados[perfil].exemplo}</p>
        <p className="pb-4 text-sm text-white/70">{perfis[perfil].texto}</p>
      </details>
    </fieldset>
  );
}
const descricaoAtributo = {
  FISICO: 'Força, agilidade e resistência.',
  MENTE: 'Raciocínio, sentidos e investigação.',
  EMOCAO: 'Presença, intuição e autocontrole.',
};
const controle =
  'min-h-11 min-w-11 rounded border border-white/25 text-xl hover:bg-white/10 focus-visible:ring-2 disabled:opacity-30';
export function AtributosGuiados({
  p,
  r,
  mudar,
  revisar,
}: {
  p: Projeto;
  r: Resultado;
  mudar: (v: Projeto['passos']) => void;
  revisar: () => void;
}) {
  const [mensagem, anunciar] = useState('');
  function ajustar(a: AtributoOp2, delta: number) {
    const passos = { ...p.passos, [a]: p.passos[a] + delta };
    const depois = calcular({ ...p, passos });
    const recurso = a === 'MENTE' ? 'pontos de perícia' : a === 'FISICO' ? 'PV' : 'PD';
    const efeito =
      a === 'MENTE'
        ? depois.saldoPericias - r.saldoPericias
        : a === 'FISICO'
          ? depois.pv - r.pv
          : depois.pd - r.pd;
    anunciar(
      ROTULO_ATRIBUTO[a] +
        ' agora usa ' +
        depois.atributos[a] +
        '. ' +
        (efeito > 0 ? '+' : '') +
        efeito +
        ' ' +
        recurso +
        '.',
    );
    mudar(passos);
  }
  return (
    <div data-alvo="atributos" className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <strong>Passos disponíveis · {r.saldoAtributos}</strong>
        <details className="relative">
          <summary
            aria-label="O que é um passo de atributo?"
            className="grid size-11 cursor-pointer list-none place-items-center rounded-full border border-white/25"
          >
            ?
          </summary>
          <p className="absolute right-0 z-20 mt-1 w-64 rounded border border-white/25 bg-neutral-950 p-4 shadow-xl">
            Um passo troca o dado pelo próximo: d6 → d8 → d10 → d12. No nível 1, distribua dois
            aumentos. Use o botão − para devolver um passo e testar outra combinação.
          </p>
        </details>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {ATRIBUTOS_OP2.map((a) => (
          <div
            key={a}
            data-alvo={'atributo-' + a}
            className="grid content-start gap-2 rounded-lg border border-[var(--op2-border)] bg-gradient-to-b from-white/5 to-transparent p-4"
          >
            <strong className="font-display text-xl">{ROTULO_ATRIBUTO[a]}</strong>
            <span className="text-sm text-white/70">{descricaoAtributo[a]}</span>
            <div className="flex items-center gap-3 py-2 text-[var(--op2-primary)]">
              <IconeDeDado dado={r.atributos[a]} tamanho={48} />
              <b className="font-dados text-2xl">{r.atributos[a]}</b>
            </div>
            <div className="flex gap-2">
              {([-1, 1] as const).map((delta) => (
                <button
                  key={delta}
                  className={controle}
                  type="button"
                  aria-label={(delta > 0 ? 'Aumentar ' : 'Reduzir ') + ROTULO_ATRIBUTO[a]}
                  disabled={
                    delta > 0 ? r.saldoAtributos <= 0 || p.passos[a] >= 3 : p.passos[a] <= 0
                  }
                  onClick={() => ajustar(a, delta)}
                >
                  {delta > 0 ? '+' : '−'}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p role="status" className="text-sm text-white/80">
        {mensagem || 'Cada aumento usa um passo disponível.'}
      </p>
      {r.saldoPericias < 0 && (
        <button className="rounded border border-amber-400 p-2 text-left" onClick={revisar}>
          Devolva {Math.abs(r.saldoPericias)} ponto(s) · Ajustar perícias →
        </button>
      )}
    </div>
  );
}
export function PericiasGuiadas({
  p,
  r,
  mudar,
}: {
  p: Projeto;
  r: Resultado;
  mudar: (v: Projeto['pericias']) => void;
}) {
  function linha(ref: RefPericia) {
    const nome = rotuloDe(ref),
      base = r.bases[nome] ?? 0,
      gasto = p.pericias[nome] ?? 0,
      grau = r.graus[nome];
    const simples = r.patamar === 1 && grau <= 1 && base === 0;
    const origem = r.especiaisAtivos.filter((v) => p.especialidades[v] === nome);
    const aumentar = r.saldoPericias > 0 && grau < r.patamar;
    const ajustar = (delta: number) => mudar({ ...p.pericias, [nome]: gasto + delta });
    return (
      <div
        key={nome}
        data-alvo={'pericia-' + nome}
        className="relative flex items-center justify-between gap-3 border-b border-white/10 py-2"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <IconeDePericia ref_={ref} />
            <strong>{ref.tipo === 'aptidao' ? ref.campo : nome}</strong>
          </div>
          <p className="mt-1 text-sm text-white/65">
            {ref.tipo === 'aptidao'
              ? DESCRICAO_DO_CAMPO_APTIDAO[ref.campo]
              : DESCRICAO_DA_PERICIA[ref.nome]}
          </p>
          {origem.length > 0 && <small>Vocação · {origem.join(', ')}</small>}
        </div>
        {simples ? (
          <button
            type="button"
            aria-label={'Treinar ' + nome}
            aria-pressed={gasto > 0}
            disabled={!gasto && !aumentar}
            onClick={() => ajustar(gasto ? -1 : 1)}
            className={
              "shrink-0 rounded border px-3 text-sm after:absolute after:inset-0 after:content-[''] disabled:opacity-50 " +
              (gasto ? 'border-[var(--op2-primary)] text-[var(--op2-primary)]' : 'border-white/25')
            }
          >
            {gasto ? '✓ Treinada · d6' : 'Treinar · d6'}
          </button>
        ) : (
          <div className="flex shrink-0 items-center gap-1">
            {(gasto > 0 || base < r.patamar) && (
              <button
                aria-label={'Reduzir ' + nome}
                className={controle}
                disabled={gasto <= 0}
                onClick={() => ajustar(-1)}
              >
                −
              </button>
            )}
            <b>{ESCALA_PASSOS[grau] ?? 'Revisar'}</b>
            {(gasto > 0 || base < r.patamar) && (
              <button
                aria-label={'Aumentar ' + nome}
                className={controle}
                disabled={!aumentar}
                onClick={() => ajustar(1)}
              >
                +
              </button>
            )}
          </div>
        )}
      </div>
    );
  }
  return (
    <div data-alvo="pericias" className="grid gap-4">
      <p
        className="sticky top-14 z-10 rounded border border-white/20 bg-neutral-950 p-3"
        role="status"
      >
        Pontos disponíveis · <b>{r.saldoPericias}</b> · Limite {ESCALA_PASSOS[r.patamar]}
      </p>
      <p className="text-sm text-white/75">
        Cada perícia começa em d4. Treinar usa um ponto para passar a d6. Você pode devolver os
        pontos que distribuiu.
      </p>
      {ATRIBUTOS_OP2.map((a) => (
        <section key={a}>
          <h4 className="border-l-2 border-[var(--op2-primary)] pl-2 font-display text-xl">
            {ROTULO_ATRIBUTO[a]}
          </h4>
          {referencias
            .filter((ref) => ref.tipo === 'pericia' && atributoBaseDe(ref) === a)
            .map(linha)}
          {a === 'MENTE' && (
            <details>
              <summary className="cursor-pointer py-3 font-bold">Aptidão · escolher campo</summary>
              {referencias.filter((ref) => ref.tipo === 'aptidao').map(linha)}
            </details>
          )}
        </section>
      ))}
    </div>
  );
}

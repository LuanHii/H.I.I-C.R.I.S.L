'use client';

import {
  calcular,
  catalogo,
  perfis,
  aprimoramentosPrincipais,
  type Projeto,
} from '../regras/criacao';
import { ATRIBUTOS_OP2, ESCALA_PASSOS, ROTULO_ATRIBUTO } from '../regras/tipos';
export const grausVinculo = ['Afinidade (grau 1)', 'Vínculo (grau 2)', 'Devoção (grau 3)'];
export function descricao(nome: string) {
  const base = nome.replace(/^(Aprimorar novamente|Aprimorar|Afinidade) · /, '');
  const item = [
    ...catalogo.vocacoes,
    ...catalogo.treinos,
    ...catalogo.poderes,
    ...catalogo.itens,
  ].find((x) => x.nome === base);
  return item ? ('habilidade' in item ? item.habilidade + ' · ' : '') + item.texto : '';
}
export function ResumoCriacao({ p }: { p: Projeto }) {
  const r = calcular(p);
  const perfil = perfis[p.perfil];
  return (
    <div className="grid gap-4 break-words text-sm leading-relaxed">
      <div>
        <h3 className="font-display text-2xl">{p.nome}</h3>
        <p>
          {perfil.nome} · {p.vocacao} · Nível {p.nivel} · NEX {p.nex}%
        </p>
        <p>{p.conceito}</p>
      </div>
      <p>
        {ATRIBUTOS_OP2.map((a) => ROTULO_ATRIBUTO[a] + ' ' + r.atributos[a]).join(' · ')}
        <br />
        {p.distribuicao} · {r.pv} PV · {r.pd} PD
      </p>
      {p.nex >= 50 && (
        <p>
          Afinidade com {p.afinidade} · aumento em {ROTULO_ATRIBUTO[p.atributoNex]}
          <br />
          {catalogo.afinidades[p.afinidade as keyof typeof catalogo.afinidades]} · Rituais desse
          elemento dispensam componentes e reduzem a PA em 5.
        </p>
      )}
      <div>
        <strong>{perfil.principal}</strong>
        <p>{perfil.texto}</p>
      </div>
      {[...r.conhecidos.slice(1), ...r.poderes].map((nome) => (
        <details key={nome}>
          <summary className="cursor-pointer py-2 font-bold">
            {nome}
            {p.especialidades[nome] && ' · ' + p.especialidades[nome]}
          </summary>
          {descricao(nome) || aprimoramentosPrincipais[p.perfil]}
        </details>
      ))}
      <p>
        <strong>Perícias treinadas</strong>
        <br />
        {Object.entries(r.graus)
          .filter(([, g]) => g > 0)
          .map(([n, g]) => n + ' ' + ESCALA_PASSOS[g])
          .join(' · ') || 'Nenhuma'}
      </p>
      <p>
        <strong>Inventário</strong> · Riqueza {r.riqueza} · Compra {r.custo}/{r.compra}
        <br />
        {p.itens.length === 0 && 'Vazio'}
      </p>
      {p.itens.map((n, i) => (
        <details key={i}>
          <summary className="min-h-11 cursor-pointer py-2 font-bold">
            {n} {p.detalhes[i]?.alvo}
          </summary>
          <p>{descricao(n)}</p>
          <p>{p.detalhes[i]?.melhorias.join(' · ')}</p>
        </details>
      ))}
      {p.vinculos.map((v, i) => (
        <p key={i}>
          {v.pessoa} · {grausVinculo[v.grau - 1]}
        </p>
      ))}
      {p.notas && <p className="whitespace-pre-wrap">{p.notas}</p>}
    </div>
  );
}

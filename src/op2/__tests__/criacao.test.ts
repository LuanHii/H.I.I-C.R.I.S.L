import { describe, expect, it } from 'vitest';
import { calcular, catalogo, materializar, novoProjeto } from '../regras/criacao';
import { criarFichaOp2 } from '../regras/ficha';

describe('criação de Ordem 2', () => {
  it('materializa um iniciante com aptidões e PV/PD conferidos', () => {
    const p = novoProjeto();
    p.nome = 'Teste';
    p.passos.FISICO = 2;
    for (const nome of [
      'Aptidão (Artes)',
      'Luta',
      'Crime',
      'Atletismo',
      'Vigor',
      'Medicina',
      'Pontaria',
      'Ocultismo',
    ])
      p.pericias[nome] = 1;
    const f = materializar(p, 'id');
    expect([f.pvMax, f.pdMax, f.aptidoes.Artes, f.revisaoRegras]).toEqual([
      13,
      9,
      'd6',
      'vigilia-1',
    ]);
    expect(f.criacao?.nome).toEqual(p.nome);
    expect(
      criarFichaOp2({
        nome: 'Anterior',
        nivel: 1,
        ocupacao: 'Professor',
        perfil: 'ANALISTA',
        atributos: f.atributos,
        pvMax: 9,
        pdMax: 9,
        habilidades: [],
      }).revisaoRegras,
    ).toBe('playtest-alpha');
  });
  it('aplica patamar, NEX 99 e afinidade após o limite mundano', () => {
    const p = novoProjeto();
    p.nivel = 8;
    p.nex = 99;
    p.vocacao = 'Resoluto';
    p.passos = { FISICO: 3, MENTE: 1, EMOCAO: 0 };
    p.poderes = ['Sangue de Ferro'];
    const r = calcular(p);
    expect([
      r.saldoAtributos,
      r.atributos.FISICO,
      r.pv,
      r.pd,
      r.marcos.length,
      r.niveisTreino.length,
    ]).toEqual([0, 'd20', 73, 45, 9, 3]);
    expect(r.opcoesPoder[4]).toContain('Afinidade · Sangue de Ferro');
    expect(r.opcoesPoder[3]).not.toContain('Afinidade · Sangue de Ferro');
  });
  it('distingue a perícia gratuita de Dedicado e impede salvar com alocação inválida', () => {
    const p = novoProjeto();
    p.vocacao = 'Dedicado';
    p.especialidades.Dedicado = 'Luta';
    expect(calcular(p).graus.Luta).toBe(3);
    expect(calcular(p).saldoPericias).toBe(8);
    p.pericias.Luta = 1;
    expect(() => materializar(p)).toThrow(/Luta/);
  });
  it('aplica custo e peso de melhorias e mantém as opções caseiras optativas', () => {
    const p = novoProjeto();
    p.itens = ['Montante'];
    p.detalhes = [{ especial: false, alvo: '', melhorias: ['Leve'] }];
    const item = catalogo.itens.find((t) => t.nome === 'Montante')!;
    expect(calcular(p).carga).toBe(1);
    expect(calcular(p).custo).toBe(item.custo + 1);
    expect(calcular(p).vocacoes.some((v) => v.fonte === 'Homebrew')).toBe(false);
  });
});

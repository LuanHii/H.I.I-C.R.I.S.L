import catalogo from './catalogoCriacao.json';
import { criarFichaOp2 } from './ficha';
import { atributoBaseDe, rotuloDe, todasAsReferencias } from './pericias';
import {
  ATRIBUTOS_OP2,
  ESCALA_PASSOS,
  ROTULO_ATRIBUTO,
  type AtributoOp2,
  type DiceStep,
  type FichaOp2,
  type Perfil,
} from './tipos';

export { catalogo };
export const distribuicoes = { Forte: [4, 2], Equilibrado: [3, 3], Resoluto: [2, 4] } as const;
export const elementos = ['Sangue', 'Morte', 'Conhecimento', 'Energia'];
export const perfis = {
  EXECUTOR: {
    nome: 'Executor',
    principal: 'Ímpeto',
    texto:
      'Falhar preenche um dos três espaços. Gaste um para somar 1d4 ou três para elevar um atributo na cena ou ganhar uma ação em conflito.',
  },
  ANALISTA: {
    nome: 'Analista',
    principal: 'Análise',
    texto:
      'Uma ação concede dois marcadores (máximo quatro). Após rolar, cada marcador altera um dado em um ponto. Os marcadores expiram ao fim da cena.',
  },
  VIGILANTE: {
    nome: 'Vigilante',
    principal: 'Prontidão',
    texto:
      'Uma vez por rodada, gaste 2 PD para repetir um dado diferente de 1 em alcance curto. Você pode adiar sua fase de ação.',
  },
};
export const aprimoramentosPrincipais: Record<Perfil, string> = {
  EXECUTOR: 'Acrescenta dois espaços à barra de Ímpeto, até sete.',
  ANALISTA: 'Acrescenta dois marcadores à capacidade de Análise, até oito.',
  VIGILANTE: 'O custo da repetição de dado cai para 1 PD.',
};
export const referencias = todasAsReferencias();
export interface Projeto {
  nome: string;
  conceito: string;
  nivel: number;
  nex: number;
  perfil: Perfil;
  vocacao: string;
  distribuicao: keyof typeof distribuicoes;
  passos: Record<AtributoOp2, number>;
  pericias: Record<string, number>;
  afinidade: string;
  atributoNex: AtributoOp2;
  treinos: string[];
  poderes: string[];
  talento: string;
  especialidades: Record<string, string>;
  itens: string[];
  detalhes: { melhorias: string[]; alvo: string; especial: boolean }[];
  treinosDoMestre: number;
  vinculos: { pessoa: string; grau: number }[];
  talentoExtra: string;
  notas: string;
  homebrew: boolean;
}
export function novoProjeto(): Projeto {
  return {
    nome: '',
    conceito: '',
    nivel: 1,
    nex: 0,
    perfil: 'EXECUTOR',
    vocacao: 'Cientista',
    distribuicao: 'Equilibrado',
    passos: { FISICO: 0, MENTE: 0, EMOCAO: 0 },
    pericias: {},
    afinidade: 'Sangue',
    atributoNex: 'FISICO',
    treinos: [],
    poderes: [],
    talento: '',
    especialidades: {},
    itens: [],
    detalhes: [],
    vinculos: [],
    treinosDoMestre: 0,
    talentoExtra: '',
    notas: '',
    homebrew: false,
  };
}
const especiais: Record<string, { atributo?: AtributoOp2; grau: number }> = {
  Operário: { atributo: 'FISICO', grau: 1 },
  'Profissional de Escritório': { atributo: 'MENTE', grau: 1 },
  Diplomata: { atributo: 'EMOCAO', grau: 1 },
  Dedicado: { grau: 3 },
  Adestrador: { grau: 0 },
};
export function escolhasDePericia(nome: string) {
  const regra = especiais[nome];
  return regra
    ? referencias
        .filter((ref) => !regra.atributo || atributoBaseDe(ref) === regra.atributo)
        .map(rotuloDe)
    : [];
}
export function melhoriasDe(t: (typeof catalogo.itens)[number]): string[] {
  if (t.classe === 'arma')
    return [
      'Afiada',
      'Ameaçadora',
      'Certeira',
      'Cruel',
      'Tática',
      'Precisa',
      ...(t.peso === 2 ? ['Leve'] : []),
      ...(['Pistola', 'Rifle de caça', 'Espingarda', 'Metralhadora', 'Sniper'].includes(t.nome)
        ? ['Mira telescópica']
        : []),
    ];
  if (t.classe === 'armadura')
    return [
      'Resistente',
      ...(t.texto.includes('Pesada') ? ['Leve'] : []),
      ...(t.texto.includes('Barulhenta') ? ['Ajustada'] : []),
    ];
  if (t.nome === 'Kit Médico') return ['Kit médico aprimorado'];
  if (t.nome === 'Pacote de Munição') return ['Munição extra'];
  return [];
}
export function calcular(p: Projeto) {
  const patamar = p.nivel >= 8 ? 4 : p.nivel >= 5 ? 3 : p.nivel >= 2 ? 2 : 1;
  const atributos = {} as Record<AtributoOp2, DiceStep>;
  const pendencias: { etapa: number; alvo: string; mensagem: string }[] = [];
  function pendente(etapa: number, alvo: string, mensagem: string) {
    pendencias.push({ etapa, alvo, mensagem });
  }
  if (!p.nome.trim()) pendente(0, 'nome', 'Informe o nome.');
  if (
    !Number.isInteger(p.nivel) ||
    p.nivel < 1 ||
    p.nivel > 10 ||
    !Number.isInteger(p.nex) ||
    p.nex < 0 ||
    p.nex > 99
  )
    pendente(0, 'campanha', 'Revise nível e NEX.');
  let saldoAtributos = 2 + Number(p.nivel >= 4) + Number(p.nivel >= 8);
  for (const a of ATRIBUTOS_OP2) {
    saldoAtributos -= p.passos[a];
    if (!Number.isInteger(p.passos[a]) || p.passos[a] < 0 || p.passos[a] > 3)
      pendente(1, 'atributo-' + a, 'Passos inválidos em ' + ROTULO_ATRIBUTO[a]);
    atributos[a] = (['d6', 'd8', 'd10', 'd12', 'd20'] as const)[
      p.passos[a] + Number(p.nex >= 50 && a === p.atributoNex)
    ];
  }
  const valor = (a: AtributoOp2) => Number(atributos[a]?.slice(1));
  const perfil = perfis[p.perfil];
  const vocacoes = catalogo.vocacoes.filter((v) => p.homebrew || v.fonte !== 'Homebrew');
  const tecnicas = catalogo.treinos.filter(
    (t) => (p.homebrew || t.fonte !== 'Homebrew') && t.perfil === perfil.nome,
  );
  const voc = vocacoes.find((v) => v.nome === p.vocacao);
  if (!voc) pendente(0, 'vocacao', 'Selecione uma vocação disponível.');
  const conhecidos = [perfil.principal, p.vocacao];
  const niveisTreino = [3, 5, 7, 9].filter((n) => n <= p.nivel);
  for (let i = 0; i < p.treinosDoMestre; i++) niveisTreino.push(0);
  const treinos = p.treinos.slice(0, niveisTreino.length);
  const precisaTalento = p.vocacao === 'Talentoso' || treinos.includes('Talentoso');
  if (precisaTalento) {
    if (tecnicas.some((t) => t.nome === p.talento)) conhecidos.push(p.talento);
    else pendente(2, 'talento', 'Escolha a habilidade de Talentoso.');
  }
  const opcoesTreino: string[][] = [];
  for (let i = 0; i < niveisTreino.length; i++) {
    const n = niveisTreino[i];
    const novas = [...vocacoes.map((v) => v.nome), ...tecnicas.map((t) => t.nome)].filter(
      (x) => !conhecidos.includes(x),
    );
    const melhorias = conhecidos
      .filter((x) => {
        const regra = [...vocacoes, ...tecnicas].find((t) => t.nome === x);
        return (
          (x === perfil.principal || regra?.texto.includes('Aprimorado:')) &&
          !x.startsWith('Aprimorar · ')
        );
      })
      .map((x) => 'Aprimorar · ' + x)
      .filter((x) => !conhecidos.includes(x));
    const segunda = 'Aprimorar novamente · ' + perfil.principal;
    if (
      p.perfil !== 'VIGILANTE' &&
      conhecidos.includes('Aprimorar · ' + perfil.principal) &&
      !conhecidos.includes(segunda)
    )
      melhorias.push(segunda);
    const opcoes = [...novas, ...melhorias];
    opcoesTreino.push(opcoes);
    if (opcoes.includes(treinos[i])) conhecidos.push(treinos[i]);
    else
      pendente(
        2,
        'treino-' + i,
        n
          ? 'Escolha o treinamento do nível ' + n + '.'
          : 'Escolha o treinamento concedido pelo mestre (' + (i + 1) + ').',
      );
  }
  const talentosExtras = catalogo.treinos.filter(
    (t) => (p.homebrew || t.fonte !== 'Homebrew') && t.perfil !== perfil.nome,
  );
  if (conhecidos.includes('Aprimorar · Talentoso')) {
    if (talentosExtras.some((t) => t.nome === p.talentoExtra)) conhecidos.push(p.talentoExtra);
    else pendente(2, 'talentoExtra', 'Escolha a habilidade de outro perfil para Talentoso.');
  }
  const marcos = [10, 20, 30, 40, 60, 70, 80, 90, 99].filter((n) => n <= p.nex);
  const poderes: string[] = [];
  const opcoesPoder = marcos.map((n, i) => {
    const opcoes = catalogo.poderes.map((t) => t.nome).filter((x) => !poderes.includes(x));
    if (n > 50)
      for (const t of catalogo.poderes) {
        const afinado = 'Afinidade · ' + t.nome;
        if (
          t.tipo === 'Poder' &&
          t.elemento === p.afinidade &&
          poderes.includes(t.nome) &&
          !poderes.includes(afinado)
        )
          opcoes.push(afinado);
      }
    if (opcoes.includes(p.poderes[i])) poderes.push(p.poderes[i]);
    else pendente(2, 'poder-' + i, 'Escolha o poder de NEX ' + n + '%.');
    return opcoes;
  });
  const graduacao = (nome: string) =>
    Number(conhecidos.includes(nome)) + Number(conhecidos.includes('Aprimorar · ' + nome));
  const bases: Record<string, number> = {};
  const especiaisAtivos = conhecidos.filter((x) => especiais[x]);
  for (const nome of especiaisAtivos) {
    const alvo = p.especialidades[nome];
    if (!escolhasDePericia(nome).includes(alvo))
      pendente(2, 'especial-' + nome, 'Escolha uma perícia para ' + nome + '.');
    else
      bases[alvo] = Math.max(
        bases[alvo] ?? 0,
        especiais[nome].grau + Number(graduacao(nome) === 2),
      );
  }
  let saldoPericias = valor('MENTE') + 2 * p.nivel;
  const graus: Record<string, number> = {};
  for (const ref of referencias) {
    const nome = rotuloDe(ref);
    const gasto = p.pericias[nome] ?? 0;
    saldoPericias -= gasto;
    graus[nome] = (bases[nome] ?? 0) + gasto;
    if (!Number.isInteger(gasto) || gasto < 0 || graus[nome] > Math.max(patamar, bases[nome] ?? 0))
      pendente(3, 'pericia-' + nome, 'Revise o dado de ' + nome + '.');
  }
  // Pontos dos níveis anteriores continuam sujeitos ao teto do patamar em que foram ganhos.
  for (const [nivelMinimo, tetoAnterior] of [
    [2, 1],
    [5, 2],
    [8, 3],
  ]) {
    if (p.nivel < nivelMinimo) continue;
    const acima = Object.entries(graus).reduce(
      (total, [nome, grau]) => total + Math.max(0, grau - Math.max(tetoAnterior, bases[nome] ?? 0)),
      0,
    );
    if (acima > 2 * (p.nivel - nivelMinimo + 1)) {
      pendente(
        3,
        'pericias',
        'Há mais aumentos acima de ' +
          ESCALA_PASSOS[tetoAnterior] +
          ' do que pontos recebidos desde o nível ' +
          nivelMinimo +
          '.',
      );
    }
  }
  if (saldoAtributos !== 0)
    pendente(1, 'atributos', 'Distribua os passos de atributo (saldo ' + saldoAtributos + ').');
  if (saldoPericias !== 0)
    pendente(3, 'pericias', 'Distribua os pontos de perícia (saldo ' + saldoPericias + ').');
  const [vida, det] = distribuicoes[p.distribuicao];
  const bonusNex = Math.floor(p.nex / 10);
  const pv =
    valor('FISICO') * (poderes.includes('Sangue de Ferro') ? 2 : 1) +
    vida * p.nivel +
    bonusNex +
    graduacao('Guardião') * patamar +
    graduacao('Desgarrado') * 6;
  const pd = valor('EMOCAO') + det * p.nivel + bonusNex + graduacao('Resoluto') * 6;
  const riqueza = patamar + graduacao('Magnata');
  const compra =
    riqueza * 2 +
    (graduacao('Magnata (Patrocinador)') === 2 ? 5 : graduacao('Magnata (Patrocinador)') * 2);
  const itens = p.itens.map((nome) => catalogo.itens.find((t) => t.nome === nome));
  let custo = 0,
    carga = 0,
    especiaisComprados = 0;
  for (let i = 0; i < itens.length; i++) {
    const t = itens[i];
    if (!t) {
      pendente(4, 'inventario', 'Item desconhecido.');
      continue;
    }
    const det = p.detalhes[i];
    const mods = det?.melhorias ?? [];
    const preco = t.custo + mods.length;
    if (mods.length > 3 || mods.some((m) => !melhoriasDe(t).includes(m)))
      pendente(4, 'item-' + i, 'Revise as melhorias de ' + t.nome + '.');
    if (det?.especial) {
      especiaisComprados++;
      if (!graduacao('Engenheiro') || (graduacao('Engenheiro') === 1 && preco > 3))
        pendente(4, 'item-' + i, 'Revise o item de Magnum Opus.');
    } else custo += preco;
    carga += t.peso === 2 && mods.includes('Leve') ? 1 : t.peso;
    if (
      (t.nome === 'Utensílio / Vestimenta' ||
        t.nome === 'Pacote de Munição' ||
        t.nome === 'Item cotidiano') &&
      !det?.alvo.trim()
    )
      pendente(4, 'uso-' + i, 'Indique o uso de ' + t.nome + '.');
  }
  if (especiaisComprados > 1) pendente(4, 'inventario', 'Escolha apenas um item de Magnum Opus.');
  if (p.vinculos.some((v) => !v.pessoa.trim()))
    pendente(
      4,
      'vinculo-' + p.vinculos.findIndex((v) => !v.pessoa.trim()),
      'Informe o nome de cada vínculo.',
    );
  if (custo > compra || carga > valor('FISICO') * 2)
    pendente(4, 'inventario', 'Revise o custo e a capacidade do inventário.');
  return {
    talentosExtras,
    atributos,
    saldoAtributos,
    saldoPericias,
    patamar,
    bases,
    graus,
    pv,
    pd,
    riqueza,
    compra,
    custo,
    carga,
    pendencias,
    falhas: pendencias.map((p) => p.mensagem),
    vocacoes,
    tecnicas,
    especiaisAtivos,
    precisaTalento,
    niveisTreino,
    opcoesTreino,
    marcos,
    opcoesPoder,
    conhecidos,
    poderes,
  };
}
export function materializar(p: Projeto, id?: string): FichaOp2 {
  const r = calcular(p);
  if (r.falhas.length) throw Error(r.falhas.join(' '));
  const ficha = criarFichaOp2({
    id,
    nome: p.nome.trim(),
    nivel: p.nivel,
    ocupacao: p.vocacao,
    perfil: p.perfil,
    atributos: r.atributos,
    pvMax: r.pv,
    pdMax: r.pd,
    habilidades: [],
    anotacoes: p.notas,
  });
  for (const ref of referencias) {
    const dado = ESCALA_PASSOS[r.graus[rotuloDe(ref)]];
    if (ref.tipo === 'aptidao') ficha.aptidoes[ref.campo] = dado;
    else ficha.pericias[ref.nome] = dado;
  }
  return {
    ...ficha,
    revisaoRegras: 'vigilia-1',
    criacao: { ...p, treinos: p.treinos.slice(0, r.niveisTreino.length), poderes: r.poderes },
  };
}

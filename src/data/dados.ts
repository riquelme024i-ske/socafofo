/*
 * dados.ts: SÓ dados (e os tipos deles). Nenhuma lógica aqui.
 * Porte fiel de socafofo/js/dados.js. Fonte única: _info/atletas.md.
 * Desconhecido = null (ou []). Nunca inventar.
 * O nome da equipe existe UMA única vez em todo o código: EQUIPE.nome.
 */

/** Resultado de uma luta. 'pendente' = resultado ainda não confirmado (vira o selo EM BREVE). */
export type Resultado = 'vitoria' | 'derrota' | 'empate' | 'pendente'

export type RedeSocial = 'x' | 'instagram'

export interface Rede {
  rede: RedeSocial
  usuario: string
  /** Sempre https:// (o site ignora qualquer outro esquema). */
  url: string
}

export interface Foto {
  /** Caminho relativo à pasta public/ (ex.: 'img/gatti.jpg'). */
  src: string
  alt: string
  largura: number
  altura: number
  /** Ponto focal para object-position (ex.: '50% 25%'). */
  foco: string | null
}

export interface Cartel {
  vitorias: number
  derrotas: number
  empates: number
  tipo: string | null
  nota: string | null
}

export interface Luta {
  evento: string | null
  /** 'AAAA-MM-DD', 'AAAA-MM' ou null. */
  data: string | null
  local: string | null
  categoria: string | null
  adversario: string | null
  resultado: Resultado
  metodo: string | null
  round: number | null
  /** 'M:SS' */
  tempo: string | null
  nota: string | null
  fonte: string | null
}

export interface Atleta {
  id: string
  nome: string
  apelido: string | null
  alcunha: string | null
  lider: boolean
  foto: Foto
  cidade: string | null
  uf: string | null
  alturaCm: number | null
  /** Categoria de peso (ex.: 'Peso-leve (70 kg)'). Opcional: só quando verificada. */
  categoria?: string | null
  /** Link (https) da fonte da categoria. */
  categoriaFonte?: string | null
  estilos: string[]
  anosTreino: Record<string, number> | null
  cartel: Cartel | null
  /** Cartel em outras modalidades (ex.: Kickboxing), separado do MMA. */
  outrosCarteis?: { modalidade: string; cartel: string }[]
  bio: string | null
  titulos: string[]
  destaque: string | null
  revanche: string | null
  /** Título da equipe: o site completa com EQUIPE.nome ('O maior' + nome). */
  tituloEquipe: string | null
  redes: Rede[]
  lutas: Luta[]
}

export interface EventoAgenda {
  evento: string
  /** 'AAAA-MM-DD', 'AAAA-MM' ou null (= em breve). */
  data: string | null
}

export interface PessoaMidia {
  id: string
  nome: string
  funcao: string
  /** Cidade e UF. Opcionais: só quando verificadas. */
  cidade?: string | null
  uf?: string | null
  nota: string | null
  foto: Foto
  redes: Rede[]
}

export interface Equipe {
  nome: string
  slogan: string
  descricao: string
  /** id do atleta líder. */
  lider: string
  eventos: string[]
  agenda: EventoAgenda[]
  midia: PessoaMidia[]
}

export const EQUIPE: Equipe = {
  nome: 'SOCA FOFO',
  slogan: 'Metade do nome é fofo. A outra metade bate.',
  descricao: 'A nossa equipe no Money Moicano MMA, no Contender Crimes e onde mais tiver cage.',
  lider: 'riquelme',
  eventos: ['Money Moicano MMA', 'Contender Crimes'],
  // Agenda do ticker (atletas.md, "Contexto dos eventos"). data: 'AAAA-MM-DD', 'AAAA-MM' ou null (= em breve).
  agenda: [
    { evento: 'Money Moicano MMA 1', data: '2026-05' },
    { evento: 'Contender Crimes 1', data: '2026-07-28' },
    { evento: 'Contender Crimes 2', data: '2026-12-02' },
    { evento: 'Money Moicano MMA 2', data: '2026-12-05' },
    { evento: 'Money Moicano MMA 3', data: null },
    { evento: 'Contender Crimes 3', data: null },
  ],
  midia: [
    {
      id: 'lemmos',
      nome: 'Lemos',
      funcao: 'Repórter de MMA',
      // Cidade confirmada pelo dono em 12/12/2026 (_info/atletas.md).
      cidade: 'Curitiba',
      uf: 'PR',
      nota: 'O cinturão é réplica. A marra é original.',
      foto: {
        src: 'img/lemmos.jpg',
        alt: 'Lemos, repórter da equipe, segurando um cinturão réplica do UFC',
        largura: 1016,
        altura: 1600,
        foco: '45% 40%',
      },
      redes: [{ rede: 'instagram', usuario: 'lemosmma', url: 'https://www.instagram.com/lemosmma/' }],
    },
  ],
}

export const ATLETAS: Atleta[] = [
  {
    id: 'riquelme',
    nome: 'Riquelme Andrade',
    apelido: 'Fofo',
    alcunha: 'Nada Fofo',
    lider: true,
    foto: {
      src: 'img/riquelme.jpg',
      alt: 'Riquelme "Fofo" Andrade de perfil na arena, com camisa preta e vermelha',
      largura: 810, // recortada: sem a seta do carrossel do Instagram
      altura: 843,
      foco: '55% 35%',
    },
    cidade: 'Guarulhos',
    uf: 'SP',
    alturaCm: 190,
    estilos: ['Jiu-jítsu', 'Muay Thai'],
    anosTreino: null,
    cartel: { vitorias: 1, derrotas: 0, empates: 0, tipo: 'amador', nota: null },
    bio: null,
    titulos: [],
    destaque: null,
    revanche: null,
    tituloEquipe: null,
    redes: [
      { rede: 'x', usuario: 'Riquelme_fofo', url: 'https://x.com/Riquelme_fofo' },
      { rede: 'instagram', usuario: 'riquelme.fofo', url: 'https://www.instagram.com/riquelme.fofo/' },
    ],
    lutas: [
      {
        evento: 'Money Moicano MMA 1',
        data: '2026-05',
        local: 'Academia Cornerman, São Paulo',
        categoria: null,
        adversario: 'Kauã Rosemberg',
        resultado: 'vitoria',
        metodo: 'TKO (desistência do córner)',
        round: 2,
        tempo: '3:00',
        nota: null,
        fonte: 'https://www.sherdog.com/events/Money-Moicano-MMA-Money-Moicano-MMA-1-112988',
      },
    ],
  },
  {
    id: 'gatti',
    nome: 'Henrique Gatti',
    apelido: 'Mortal',
    alcunha: 'o Pavanato',
    lider: false,
    foto: {
      src: 'img/gatti.jpg',
      alt: 'Henrique "Mortal" Gatti gritando no cage, de cabelo platinado e calção vermelho',
      largura: 631,
      altura: 898,
      foco: '50% 25%',
    },
    cidade: 'São Paulo',
    uf: 'SP',
    alturaCm: 175,
    // Sherdog: Lightweight, 155 lb / 70,31 kg (_info/pesquisa-atletas-2.md).
    categoria: 'Peso-leve (70 kg)',
    categoriaFonte: 'https://www.sherdog.com/fighter/Henrique-Gatti-Bargmann-512557',
    estilos: ['Judô', 'Sumô', 'Boxe', 'Jiu-jítsu', 'Muay Thai'],
    anosTreino: { 'Judô': 15, 'Sumô': 5, 'Boxe': 2, 'Jiu-jítsu': 2, 'Muay Thai': 1 },
    cartel: { vitorias: 1, derrotas: 0, empates: 0, tipo: null, nota: 'no Money Moicano MMA (sem contar o Contender Crimes)' },
    bio: null,
    titulos: [],
    destaque: 'A vitória mais rápida da equipe.',
    revanche: null,
    // Título da equipe (pedido do dono, 11/12/2026). O site completa com EQUIPE.nome: 'O maior' + nome.
    tituloEquipe: 'O maior',
    redes: [{ rede: 'instagram', usuario: 'gattibargmann', url: 'https://www.instagram.com/gattibargmann/' }],
    lutas: [
      {
        evento: 'Money Moicano MMA 2',
        data: '2026-12-05',
        local: 'Barra Funda, São Paulo',
        categoria: 'Peso-leve',
        adversario: 'Alefe "Arma X"',
        resultado: 'vitoria',
        metodo: 'TKO (socos)',
        round: 1,
        tempo: '0:11',
        nota: null,
        fonte: 'https://www.sherdog.com/events/Money-Moicano-MMA-Money-Moicano-MMA-2-115660',
      },
      {
        evento: 'Contender Crimes',
        data: null,
        local: null,
        categoria: null,
        adversario: null,
        resultado: 'pendente',
        metodo: null,
        round: null,
        tempo: null,
        nota: 'Ele jura que foi a melhor luta do Contender Crimes.',
        fonte: null,
      },
    ],
  },
  {
    id: 'dobrake',
    nome: "Lucca O'Donnell",
    apelido: 'DoBrake',
    alcunha: 'o Irlandês',
    lider: false,
    foto: {
      src: 'img/dobrake.jpg',
      alt: "Lucca \"DoBrake\" O'Donnell fantasiado de duende irlandês, com a bandeira da Irlanda, numa academia de boxe",
      largura: 739,
      altura: 1600,
      foco: '45% 30%',
    },
    cidade: 'São Paulo',
    uf: 'SP',
    alturaCm: 179,
    estilos: ['Muay Thai', 'Boxe', 'Jiu-jítsu'],
    anosTreino: null,
    cartel: { vitorias: 1, derrotas: 1, empates: 0, tipo: null, nota: null }, // confirmado pelo dono 11/12/2026
    bio: 'Fruto de uma vontade irlandesa e último herói da Vila Matilde.',
    titulos: [],
    destaque: null,
    revanche: null,
    tituloEquipe: null,
    redes: [{ rede: 'instagram', usuario: 'dobrake_mma', url: 'https://www.instagram.com/dobrake_mma/' }],
    lutas: [],
  },
  {
    id: 'billy',
    nome: 'Billy Boxta',
    apelido: null,
    alcunha: null,
    lider: false,
    foto: {
      src: 'img/billy.jpg',
      alt: 'Billy Boxta no vestiário, sendo preparado por alguém de luva preta',
      largura: 666,
      altura: 861, // recortada: sem o ícone do Instagram no canto
      foco: '40% 35%',
    },
    cidade: 'Curitiba',
    uf: 'PR',
    alturaCm: 185,
    estilos: ['Muay Thai'],
    anosTreino: null,
    cartel: { vitorias: 0, derrotas: 1, empates: 0, tipo: null, nota: 'contando o Contender Crimes' },
    bio: null,
    titulos: ['Campeão de Just Dance 2015', 'Campeão da Escola Municipal de Xadrez 2008'],
    destaque: null,
    revanche: null,
    tituloEquipe: null,
    redes: [{ rede: 'instagram', usuario: 'billyboxta', url: 'https://www.instagram.com/billyboxta/' }],
    // Dono, 12/12/2026: Billy e Strickland lutaram entre si no Contender Crimes 2. Vitória do Strickland (confirmada pelo dono).
    lutas: [
      {
        evento: 'Contender Crimes 2',
        data: '2026-12-02',
        local: null,
        categoria: null,
        adversario: 'Strickland "Surdo"',
        resultado: 'derrota',
        metodo: 'KO',
        round: null,
        tempo: null,
        nota: 'Luta entre colegas de equipe.',
        fonte: null,
      },
    ],
  },
  {
    id: 'renan',
    nome: 'Renan',
    apelido: 'Petista',
    alcunha: null,
    lider: false,
    foto: {
      src: 'img/renan.jpg',
      alt: 'Renan "Petista" no cage, tatuado e de luvas',
      largura: 748, // recortada: sem a seta do carrossel do Instagram
      altura: 867,
      foco: '50% 35%',
    },
    cidade: 'Votorantim',
    uf: 'SP',
    alturaCm: null, // A CONFIRMAR (atletas.md): o perfil diz 1,70 m, o dono acha ~1,85 m. Não mostrar até confirmar.
    estilos: [],
    anosTreino: null,
    cartel: { vitorias: 0, derrotas: 2, empates: 0, tipo: null, nota: 'contando o Contender Crimes' },
    bio: null,
    titulos: [],
    destaque: 'Sangue nos olhos, atrás da revanche.',
    revanche: 'equipe do Poço',
    tituloEquipe: null,
    redes: [{ rede: 'instagram', usuario: 'renan_petista', url: 'https://www.instagram.com/renan_petista/' }],
    // Dono, 12/12/2026 (por voz): as duas derrotas do cartel 0-2-0 foram no Contender Crimes 1 (adversário que ele não lembra) e no 2 (contra o Kazzu, por decisão).
    lutas: [
      {
        evento: 'Contender Crimes 2',
        data: '2026-12-02',
        local: null,
        categoria: null,
        adversario: 'Kazzu',
        resultado: 'derrota',
        metodo: 'Decisão',
        round: null,
        tempo: null,
        nota: null,
        fonte: null,
      },
      {
        evento: 'Contender Crimes 1',
        data: '2026-07-28',
        local: null,
        categoria: null,
        adversario: null,
        resultado: 'derrota',
        metodo: null,
        round: null,
        tempo: null,
        nota: null,
        fonte: null,
      },
    ],
  },
  {
    id: 'strickland',
    nome: 'Strickland',
    apelido: 'Surdo',
    alcunha: null,
    lider: false,
    foto: {
      src: 'img/strickland.jpg',
      alt: 'Strickland "Surdo" sorrindo com protetor bucal, sem camisa e com luvas de MMA',
      largura: 261,
      altura: 457,
      foco: '50% 30%',
    },
    cidade: 'São Paulo', // informado pelo dono 11/12/2026
    uf: 'SP',
    alturaCm: null,
    estilos: [],
    anosTreino: null,
    cartel: { vitorias: 1, derrotas: 0, empates: 0, tipo: null, nota: 'contando o Contender Crimes' },
    bio: null,
    titulos: [],
    destaque: null,
    revanche: null,
    tituloEquipe: null,
    redes: [{ rede: 'instagram', usuario: 'stricklandsurdo', url: 'https://www.instagram.com/stricklandsurdo/' }],
    // Dono, 12/12/2026: Strickland e Billy lutaram entre si no Contender Crimes 2. Vitória do Strickland (confirmada pelo dono).
    lutas: [
      {
        evento: 'Contender Crimes 2',
        data: '2026-12-02',
        local: null,
        categoria: null,
        adversario: 'Billy Boxta',
        resultado: 'vitoria',
        metodo: 'KO',
        round: null,
        tempo: null,
        nota: 'Luta entre colegas de equipe.',
        fonte: null,
      },
    ],
  },
  {
    // Adicionado pelo dono em 12/12/2026. Dados do perfil oficial (moneymoicanomma.com.br/lutadores/guilherme-alemao-ribeiro).
    id: 'alemao',
    nome: 'Guilherme Ribeiro',
    apelido: 'Alemão',
    alcunha: null,
    lider: false,
    foto: {
      src: 'img/alemao.jpg',
      alt: 'Guilherme "Alemão" Ribeiro de pé, de quimono preto, numa luta de jiu-jítsu diante do árbitro',
      largura: 800,
      altura: 1201,
      foco: '62% 45%',
    },
    cidade: 'São Paulo',
    uf: 'SP',
    alturaCm: 184,
    estilos: ['Jiu-jítsu', 'Muay Thai'],
    anosTreino: null,
    cartel: { vitorias: 0, derrotas: 0, empates: 0, tipo: null, nota: null }, // confirmado pelo dono 12/12/2026
    bio: 'Estreante no MMA e amante da resenha. Quer bater em cachorro morto e morrer no gás.',
    titulos: [],
    destaque: null,
    revanche: null,
    tituloEquipe: null,
    redes: [{ rede: 'instagram', usuario: '_alemaomma', url: 'https://www.instagram.com/_alemaomma/' }],
    lutas: [],
  },
  {
    // Adicionado pelo dono em 12/12/2026. Dados do perfil oficial (moneymoicanomma.com.br/lutadores/breu-o-juridico-andrade).
    id: 'breu',
    nome: 'Breu Andrade',
    apelido: 'O Jurídico',
    alcunha: null,
    lider: false,
    foto: {
      src: 'img/breu.jpg',
      alt: 'Breu "O Jurídico" Andrade de rosto machucado, numa montagem com auréola e asas de anjo',
      largura: 770,
      altura: 895,
      foco: '50% 35%',
    },
    cidade: 'Niterói',
    uf: 'RJ',
    alturaCm: 181,
    estilos: ['Judô', 'Jiu-jítsu', 'Muay Thai', 'Boxe'],
    anosTreino: null,
    cartel: { vitorias: 0, derrotas: 1, empates: 0, tipo: null, nota: 'contando o Contender Crimes' }, // confirmado pelo dono 12/12/2026
    bio: 'O defunto dos tribunais.',
    titulos: [],
    destaque: null,
    revanche: null,
    tituloEquipe: null,
    redes: [{ rede: 'instagram', usuario: 'breuandrademma', url: 'https://www.instagram.com/breuandrademma/' }],
    // Dono, 12/12/2026: a derrota do cartel foi no Contender Crimes 2, contra Ian Viking (nome digitado pelo dono).
    lutas: [
      {
        evento: 'Contender Crimes 2',
        data: '2026-12-02',
        local: null,
        categoria: null,
        adversario: 'Ian Viking',
        resultado: 'derrota',
        metodo: 'KO',
        round: null,
        tempo: null,
        nota: null,
        fonte: null,
      },
    ],
  },
  {
    // Adicionado pelo dono em 15/12/2026 (nome, Instagram e carteis). Luta: Sherdog. Cidade: Tapology.
    id: 'gabriel',
    nome: 'Gabriel Nunes',
    apelido: 'The Hunter',
    alcunha: null,
    lider: false,
    foto: {
      src: 'img/gabriel.jpg',
      alt: 'Gabriel "The Hunter" Nunes no cage, de luvas pretas e calção preto',
      largura: 960,
      altura: 1299,
      foco: '50% 15%',
    },
    cidade: 'Fortaleza',
    uf: 'CE',
    alturaCm: null,
    estilos: ['Kickboxing'],
    anosTreino: null,
    cartel: { vitorias: 0, derrotas: 1, empates: 0, tipo: 'amador', nota: 'no MMA' },
    outrosCarteis: [{ modalidade: 'Kickboxing', cartel: '2-1' }],
    bio: null,
    titulos: [],
    destaque: null,
    revanche: null,
    tituloEquipe: null,
    redes: [{ rede: 'instagram', usuario: 'gabzftr', url: 'https://www.instagram.com/gabzftr/' }],
    lutas: [
      {
        evento: 'Acesso MMA 15',
        data: '2026-11-07',
        local: 'Complexo Crocobeach, Fortaleza',
        categoria: 'Peso-pena',
        adversario: 'Caio "Machine"',
        resultado: 'derrota',
        metodo: 'Finalização (guilhotina)',
        round: 1,
        tempo: '0:40',
        nota: null,
        fonte: 'https://www.sherdog.com/events/Acesso-MMA-Acesso-MMA-15-115309',
      },
    ],
  },
]

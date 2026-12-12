/* Textos de interface (fallbacks e microtextos). Porte de TEXTOS/VAZIOS do socafofo/js/app.js. */

export const TEXTOS = {
  emBreve: 'Em breve',
  cartelPendente: 'Cartel a atualizar.',
  // Não afirmar luta futura sem dado (revisão do juiz, OBRIGATÓRIO 1).
  lutasAtualizar: 'Lutas a atualizar',
  cartelCard: 'Cartel a atualizar',
  cartelLinha: 'A atualizar',
  ultimaLuta: 'Última luta: ',
  estiloPrincipal: 'Estilo principal: ',
  pausar: 'Pausar a faixa de eventos',
  verFicha: 'Ver ficha',
  voltar: 'Voltar aos atletas',
  lider: 'Líder da equipe',
  atleta: 'Atleta',
  legendaCartel: 'vitórias · derrotas · empates',
  anosTreino: 'anos de treino',
  fonte: 'Fonte',
  novaAba: ' (abre em nova aba)',
  impactoSegundos: 'Segundos',
  impactoPiada: 'Nem deu tempo de estourar a pipoca.',
  revanche: 'Revanche',
  revancheNota: 'Ainda não marcada. Mas ele já está esperando.',
  construcaoTitulo: 'Ficha em construção',
  construcaoFaixa: 'Em breve no card',
  construcaoNota: 'Os dados dele ainda estão na pesagem.',
  reporter: 'Repórter',
  daEquipe: ' da equipe.',
  rodapeEquipe: 'Equipe de lutas do Money Moicano MMA',
  abrirMenu: 'Abrir menu',
  fecharMenu: 'Fechar menu',
  piadaMenu: 'Sem luva de pelica.',
  tarjaHero: 'Equipe de MMA',
  botaoAtletas: 'Conheça os atletas',
  botaoFichas: 'Tale of the tape',
  pular: 'Pular para o conteúdo',
  sobretituloAtletas: ' lutadores. Zero medo.',
  tituloAtletas: 'O card',
  sobretituloFichas: 'Ficha por ficha',
  tituloFichas: 'Tale of the tape',
  tituloMidia: 'Equipe de mídia · Na beira do cage',
  credito: 'Dados: perfis oficiais do evento, Sherdog e a própria equipe. Atualizado em dez/2026.',
  piadaRodape: 'Nenhum Fofo foi machucado na construção deste site.',
  privacidade: 'Política de Privacidade',
  voltarTopo: 'Voltar ao topo',
} as const

// Mensagens para estados vazios (uma por bloco, sem repetir em fichas seguidas).
// Sem frases que afirmem luta marcada (não há dado para isso em atletas.md).
export const VAZIOS = [
  'O córner ainda está preenchendo a ficha.',
  'Em breve. Segura a ansiedade.',
  'Os dados ainda estão na pesagem.',
] as const

export const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
  'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
] as const

export const NOMES_REDE = { x: 'X', instagram: 'Instagram' } as const

export const RESULTADOS = {
  vitoria: 'Vitória',
  derrota: 'Derrota',
  empate: 'Empate',
  pendente: 'Em breve',
} as const

/*
 * regras.ts: formatadores e regras derivadas dos dados (porte das funções do socafofo/js/app.js).
 * Funções puras: nada de DOM aqui.
 */
import { ATLETAS, EQUIPE, type Atleta, type Cartel, type Luta, type Resultado } from '../data/dados'
import { MESES, RESULTADOS, TEXTOS, VAZIOS } from './textos'

/* ---------- Helpers ---------- */
export function vazio(valor: readonly unknown[] | null | undefined): boolean {
  return valor === null || valor === undefined || valor.length === 0
}

export function ouEmBreve(valor: string | null | undefined): string {
  return valor ? valor : TEXTOS.emBreve
}

/** Só aceita https:// (links externos). */
export function urlSegura(url: string | null | undefined): string | null {
  return typeof url === 'string' && url.startsWith('https://') ? url : null
}

/** Nome curto do site de uma fonte: 'https://www.sherdog.com/...' -> 'Sherdog'. Sem URL válida: 'Fonte'. */
export function nomeDaFonte(url: string | null | undefined): string {
  const segura = urlSegura(url)
  if (!segura) return TEXTOS.fonte
  const host = segura.slice('https://'.length).split('/')[0].replace(/^www\./, '')
  const nome = host.split('.')[0] ?? ''
  return nome ? nome.charAt(0).toUpperCase() + nome.slice(1) : TEXTOS.fonte
}

/** Só aceita caminhos dentro de img/ (sem ".."), servidos de public/. */
export function srcSeguro(src: string | null | undefined): string | null {
  if (typeof src !== 'string' || !src.startsWith('img/') || src.includes('..')) return null
  return import.meta.env.BASE_URL + src
}

export function plural(n: number, singular: string, varios: string): string {
  return `${n} ${n === 1 ? singular : varios}`
}

/* ---------- Formatadores ---------- */
export function formatarAltura(cm: number | null): string | null {
  if (typeof cm !== 'number') return null
  return (cm / 100).toFixed(2).replace('.', ',') + ' m'
}

export function formatarLocal(cidade: string | null, uf: string | null): string | null {
  if (!cidade && !uf) return null
  return [cidade, uf].filter(Boolean).join(' / ')
}

/** 'AAAA-MM-DD' -> 'DD/MM/AAAA'; 'AAAA-MM' -> 'mês de AAAA'. Sem new Date() (fuso). */
export function formatarData(data: string | null): string | null {
  if (!data) return null
  const partes = data.split('-')
  if (partes.length === 2) {
    const mes = MESES[parseInt(partes[1], 10) - 1]
    return mes ? `${mes} de ${partes[0]}` : null
  }
  if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`
  return null
}

export function numerosCartel(cartel: Cartel): string {
  return `${cartel.vitorias}-${cartel.derrotas}-${cartel.empates}`
}

export function formatarCartel(cartel: Cartel | null): string {
  if (!cartel) return TEXTOS.cartelPendente
  return cartel.tipo ? `${numerosCartel(cartel)} ${cartel.tipo}` : numerosCartel(cartel)
}

export function rotuloResultado(resultado: Resultado): string {
  return RESULTADOS[resultado] ?? RESULTADOS.pendente
}

export function formatarRound(round: number | null): string | null {
  return typeof round === 'number' ? `R${round}` : null
}

/** 'M:SS' -> segundos */
export function segundos(tempo: string | null): number | null {
  if (!tempo) return null
  const p = tempo.split(':')
  if (p.length !== 2) return null
  return parseInt(p[0], 10) * 60 + parseInt(p[1], 10)
}

/** 'TKO (socos)' -> 'TKO' */
export function metodoCurto(metodo: string | null): string {
  return metodo ? metodo.split(' ')[0] : ''
}

/** 'TKO no 1º round' */
export function descreverVitoria(luta: Luta): string {
  return `${metodoCurto(luta.metodo)} no ${luta.round}º round`
}

/** Grito de torcida derivado do nome: cada palavra partida ao meio ("SO-CA FO-FO!"). */
export function partesGrito(nome: string): [string, string][] {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .map((palavra) => {
      const meio = Math.ceil(palavra.length / 2)
      return [palavra.slice(0, meio), palavra.slice(meio)]
    })
}

export function textoGrito(nome: string): string {
  return partesGrito(nome).map(([a, b]) => (b ? `${a}-${b}` : a)).join(' ') + '!'
}

/** Nome da equipe em duas partes: primeira palavra e o resto. */
export function partesNome(nome: string): { primeira: string; resto: string } {
  const palavras = nome.split(/\s+/).filter(Boolean)
  return { primeira: palavras[0] ?? '', resto: palavras.slice(1).join(' ') }
}

/* ---------- Regras derivadas dos dados ---------- */
/** Riquelme: a alcunha "Nada Fofo" já contém o apelido "Fofo". */
export function alcunhaContemApelido(atleta: Atleta): boolean {
  return !!(atleta.apelido && atleta.alcunha && atleta.alcunha.includes(atleta.apelido))
}

export function rotuloApelido(atleta: Atleta): string | null {
  const itens: string[] = []
  if (atleta.apelido && !alcunhaContemApelido(atleta)) itens.push(atleta.apelido)
  if (atleta.alcunha) itens.push(atleta.alcunha)
  return itens.length ? itens.join(' · ') : null
}

export interface Relampago {
  luta: Luta
  segundos: number
}

/** Vitória-relâmpago: vitória no 1º round com menos de 1 minuto (dado confirmado). */
export function vitoriaRelampago(atleta: Atleta): Relampago | null {
  let melhor: Relampago | null = null
  for (const luta of atleta.lutas) {
    const s = segundos(luta.tempo)
    if (luta.resultado === 'vitoria' && luta.round === 1 && s !== null && s < 60) {
      if (!melhor || s < melhor.segundos) melhor = { luta, segundos: s }
    }
  }
  return melhor
}

/** A vitória-relâmpago mais rápida da equipe inteira. */
export function vitoriaMaisRapida(): { atleta: Atleta; rel: Relampago } | null {
  let melhor: { atleta: Atleta; rel: Relampago } | null = null
  for (const atleta of ATLETAS) {
    const rel = vitoriaRelampago(atleta)
    if (rel && (!melhor || rel.segundos < melhor.rel.segundos)) melhor = { atleta, rel }
  }
  return melhor
}

/**
 * Frases do texto gigante vazado que passa atrás das seções: o nome da equipe e a vitória mais rápida
 * ("SOCA FOFO", "11 SEGUNDOS"). Tudo derivado dos dados; sem vitória-relâmpago, só o nome e o grito.
 * `comecaPeloRelampago` alterna a ordem entre seções.
 */
export function textosFaixaVazada(comecaPeloRelampago = false): string[] {
  const melhor = vitoriaMaisRapida()
  const segundo = melhor ? `${melhor.rel.segundos} ${TEXTOS.impactoSegundos}` : textoGrito(EQUIPE.nome)
  const par = comecaPeloRelampago ? [segundo, EQUIPE.nome] : [EQUIPE.nome, segundo]
  return [...par, ...par]
}

export function tituloEquipe(atleta: Atleta): string | null {
  return atleta.tituloEquipe ? `${atleta.tituloEquipe} ${EQUIPE.nome}` : null
}

/** Peça principal do site: o atleta com título da equipe (hoje o Gatti, "O maior" + nome). */
export function ehEstrela(atleta: Atleta | null | undefined): boolean {
  return !!atleta?.tituloEquipe
}

export function semDados(atleta: Atleta): boolean {
  return !atleta.cidade && !atleta.alturaCm && vazio(atleta.estilos) && !atleta.cartel && vazio(atleta.lutas)
}

/** Mais recente primeiro; sem data por último. */
export function ordenarLutas(lutas: Luta[]): Luta[] {
  return lutas.slice().sort((a, b) => {
    if (!a.data && !b.data) return 0
    if (!a.data) return 1
    if (!b.data) return -1
    return a.data < b.data ? 1 : a.data > b.data ? -1 : 0
  })
}

/** Última luta com resultado confirmado (a mais recente); null se não houver. */
export function ultimaLutaConfirmada(atleta: Atleta): Luta | null {
  return ordenarLutas(atleta.lutas).find((l) => l.resultado !== 'pendente') ?? null
}

/** Nome curto para o ticker: última palavra do nome ("Henrique Gatti" -> "Gatti"). */
export function nomeCurto(atleta: Atleta): string {
  const partes = atleta.nome.split(/\s+/).filter(Boolean)
  return partes[partes.length - 1] ?? atleta.nome
}

export function idFicha(atleta: Atleta): string {
  return `atleta-${atleta.id}`
}

/** Precisa do card de luta "fantasma" com mensagem de vazio? (tem cartel, sem lutas, sem revanche: DoBrake etc.) */
export function precisaLutaVazia(atleta: Atleta): boolean {
  return !atleta.revanche && atleta.lutas.length === 0 && !!atleta.cartel
}

/**
 * Mensagem de estado vazio de cada atleta, em rodízio pela ordem das fichas
 * (mesmo efeito do proximoVazio() do app.js, mas sem estado global).
 */
export function mensagensVazias(atletas: Atleta[]): Record<string, string> {
  const mapa: Record<string, string> = {}
  let i = 0
  for (const atleta of atletas) {
    if (semDados(atleta) || !precisaLutaVazia(atleta)) continue
    mapa[atleta.id] = VAZIOS[i % VAZIOS.length]
    i += 1
  }
  return mapa
}

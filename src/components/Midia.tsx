/* Equipe de mídia ("Na beira do cage"): o repórter Lemos. Sem cartel nem selos de resultado. */
import { m } from 'motion/react'
import { EQUIPE, type PessoaMidia } from '../data/dados'
import { useEntrada } from '../hooks/useEntrada'
import { formatarLocal } from '../lib/regras'
import { TEXTOS } from '../lib/textos'
import { CorteAnimado, Formas, LetrasEmSequencia } from './grafismos'
import { FotoTratada, ListaRedes, TextoOculto } from './pecas'

function CardMidia({ pessoa }: { pessoa: PessoaMidia }) {
  const entradaFoto = useEntrada(0, 24)
  const entradaTexto = useEntrada(0.1, 24)
  const local = formatarLocal(pessoa.cidade ?? null, pessoa.uf ?? null)?.replace(' / ', '/') ?? null
  return (
    <li className="grid items-center gap-8 tablet:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <m.div {...entradaFoto} className="w-[calc(100%-8px)] max-w-[420px]">
        <FotoTratada foto={pessoa.foto} tamanhos="(min-width: 37.5rem) 420px, 100vw" className="aspect-square w-full shadow-[6px_6px_0_var(--color-rosa)]" />
      </m.div>
      <m.div {...entradaTexto} className="flex flex-col items-start gap-4">
        <h3 className="font-display text-display-l tracking-[0.01em] uppercase">
          <LetrasEmSequencia texto={pessoa.nome} />
        </h3>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="etiqueta etiqueta--rosa">{TEXTOS.reporter}</span>
          {local && (
            <span className="rotulo text-fumaca">
              <TextoOculto>Cidade: </TextoOculto>
              {local}
            </span>
          )}
        </p>
        <p>{pessoa.funcao + TEXTOS.daEquipe}</p>
        {pessoa.nota && <p className="micro">{pessoa.nota}</p>}
        <ListaRedes redes={pessoa.redes} />
      </m.div>
    </li>
  )
}

export default function Midia() {
  if (!EQUIPE.midia.length) return null
  return (
    <section className="secao midia com-malha z-[6]" id="midia" aria-labelledby="midia-titulo">
      <CorteAnimado cor="neon" />
      <Formas
        formas={[
          { tipo: 'losango', className: 'top-[20%] right-[8%] size-28 desktop:size-44', vel: 100, giro: 20 },
          { tipo: 'corte', className: 'bottom-[calc(var(--corte)+1rem)] right-[-6%] h-1.5 w-[40%]', vel: 70 },
        ]}
      />
      <div className="container-site">
        <h2 className="sobretitulo mb-6" id="midia-titulo">
          {TEXTOS.tituloMidia}
        </h2>
        <ul className="grid gap-8">
          {EQUIPE.midia.map((pessoa) => (
            <CardMidia key={pessoa.id} pessoa={pessoa} />
          ))}
        </ul>
      </div>
    </section>
  )
}

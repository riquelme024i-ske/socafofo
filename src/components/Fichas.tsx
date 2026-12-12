/* Seção "Tale of the tape": uma ficha por atleta, na mesma ordem da grade. */
import { ATLETAS } from '../data/dados'
import { mensagensVazias, textosFaixaVazada } from '../lib/regras'
import { TEXTOS } from '../lib/textos'
import FichaAtleta from './FichaAtleta'
import { CorteAnimado, FaixaVazada, Formas, LetrasEmSequencia } from './grafismos'

// Rodízio das mensagens de estado vazio (sem repetir a mesma frase em fichas seguidas).
const VAZIAS = mensagensVazias(ATLETAS)

export default function Fichas() {
  return (
    <section className="secao z-[5]" id="fichas" aria-labelledby="fichas-titulo">
      <CorteAnimado />
      <FaixaVazada textos={textosFaixaVazada(true)} inverso className="top-[calc(var(--corte)+1rem)]" />
      <FaixaVazada textos={textosFaixaVazada()} className="top-[48%]" />
      <Formas
        formas={[
          { tipo: 'corte', className: 'top-[8%] left-[-8%] h-1.5 w-[45%]', vel: 90 },
          { tipo: 'losango', className: 'top-[26%] left-[2%] size-20 desktop:size-32', vel: 160, giro: -30 },
          { tipo: 'cruz', className: 'top-[40%] right-[4%] size-10', vel: 220, giro: 120 },
          { tipo: 'barras', className: 'top-[62%] right-[-1rem] h-32 w-24', vel: 140 },
          { tipo: 'losango-cheio', className: 'top-[80%] left-[8%] size-5', vel: 260, giro: 180 },
        ]}
      />
      <div className="container-site">
        <p className="sobretitulo">{TEXTOS.sobretituloFichas}</p>
        <h2 className="titulo-secao" id="fichas-titulo">
          <LetrasEmSequencia texto={TEXTOS.tituloFichas} />
        </h2>
        <div className="flex flex-col gap-16 desktop:gap-24 desktop:pt-6">
          {ATLETAS.map((atleta, i) => (
            <FichaAtleta key={atleta.id} atleta={atleta} indice={i} mensagemVazia={VAZIAS[atleta.id] ?? null} />
          ))}
        </div>
      </div>
    </section>
  )
}

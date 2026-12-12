/* Seção "O card": grade com todos os atletas. O Gatti (estrela) abre a grade; o resto segue a ordem de dados.ts. */
import { ATLETAS } from '../data/dados'
import { ehEstrela } from '../lib/regras'
import { TEXTOS } from '../lib/textos'
import CardAtleta from './CardAtleta'
import { CorteAnimado, FaixaVazada, Formas, LetrasEmSequencia } from './grafismos'
import { textosFaixaVazada } from '../lib/regras'

export default function GradeAtletas() {
  return (
    <section className="secao z-[4]" id="atletas" aria-labelledby="atletas-titulo">
      <CorteAnimado />
      <FaixaVazada textos={textosFaixaVazada()} className="top-[calc(var(--corte)+1rem)]" />
      <Formas
        formas={[
          { tipo: 'losango', className: 'top-[18%] right-[6%] size-24 desktop:size-40', vel: 120, giro: 25 },
          { tipo: 'barras', className: 'top-[46%] -left-6 h-28 w-20 desktop:h-40 desktop:w-28', vel: 80 },
          { tipo: 'corte', className: 'bottom-[12%] right-[-10%] h-1.5 w-[60%]', vel: 60 },
          { tipo: 'losango-cheio', className: 'bottom-[30%] left-[45%] size-4', vel: 200, giro: 90 },
        ]}
      />
      <div className="container-site">
        <p className="sobretitulo">
          {ATLETAS.length}
          {TEXTOS.sobretituloAtletas}
        </p>
        <h2 className="titulo-secao" id="atletas-titulo">
          <LetrasEmSequencia texto={TEXTOS.tituloAtletas} />
        </h2>
        <ul className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-12 desktop:gap-6">
          {[...ATLETAS.filter(ehEstrela), ...ATLETAS.filter((a) => !ehEstrela(a))].map((atleta, i) => (
            <CardAtleta key={atleta.id} atleta={atleta} indice={i} />
          ))}
        </ul>
      </div>
    </section>
  )
}

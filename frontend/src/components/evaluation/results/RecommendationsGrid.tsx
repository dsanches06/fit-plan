/**
 * @fileoverview Cartões de recomendações com ícones por palavras-chave.
 */

import { Lightbulb } from 'lucide-react'
import { getRecommendationIcon } from '../../../utils'

type RecommendationsGridProps = {
  recommendations: string[]
}

// Mostra cada recomendação num cartão com ícone escolhido por palavras-chave.
export function RecommendationsGrid({
  recommendations,
}: RecommendationsGridProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 shadow-sm">
      <header className="flex items-center gap-3 bg-teal-800 px-4 py-3 text-white">
        <Lightbulb className="h-6 w-6" aria-hidden="true" />
        <h1 className="text-xl font-bold">Recomendações</h1>
      </header>

      <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
        {recommendations.map((recommendation, index) => {
          const RecommendationIcon =
            getRecommendationIcon(recommendation)

          return (
            <article
              className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-teal-100 bg-teal-50/60 px-4 py-5 text-center"
              key={`${recommendation}-${index}`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                <RecommendationIcon
                  className="h-7 w-7"
                  aria-hidden="true"
                />
              </span>
              <p className="mt-3 text-sm font-medium leading-relaxed text-slate-800">
                {recommendation}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

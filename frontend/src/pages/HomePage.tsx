/**
 * @fileoverview Página inicial do FitPlan.
 * Apresenta o propósito da aplicação e ligações para a avaliação e sobre.
 */

import {
  BrainCircuit,
  CirclePlay,
  Dumbbell,
  Info,
  ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router'
import fitnessImage from '../assets/fitness.png'

const highlights = [
  { label: 'Planos personalizados', Icon: Dumbbell },
  { label: 'Com IA avançada', Icon: BrainCircuit },
  { label: 'A sua privacidade em primeiro lugar', Icon: ShieldCheck },
]

function HomePage() {
  // Apresenta a proposta da aplicação e os atalhos principais.
  return (
    <section className="relative isolate mt-2 flex min-h-0 flex-none flex-col overflow-hidden bg-gradient-to-br from-sky-50 via-white to-blue-50 sm:mt-0 sm:min-h-[60vh] sm:flex-1">
      <div className="relative flex flex-none flex-col justify-center pt-9 pb-6 pl-[42px] pr-4 sm:flex-1 sm:py-10 sm:pl-12 sm:pr-0">
        <img
          src={fitnessImage}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 z-0 h-[85%] w-[55%] -translate-y-1/2 object-contain object-right opacity-20 sm:w-[45%] sm:opacity-70 lg:w-[42%]"
        />

        <div className="relative z-10 max-w-3xl lg:max-w-[62%]">
          <span className="inline-flex rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-900">
            Seu bem-estar, nosso foco
          </span>

          <h1 className="mt-4 max-w-[620px] text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Avaliação Inteligente para uma vida mais{' '}
            <span className="text-emerald-700">saudável</span>
          </h1>

          <p className="mt-4 max-w-xl text-justify text-sm leading-relaxed text-slate-700 sm:text-base">
            Responda a alguns questionários sobre os seus dados corporais,
            atividade física, saúde, objetivos e preferências alimentares.
            Escolha uma avaliação corporal, alimentar ou ambas. A IA combina
            o Groq e o Gemini: o Groq analisa e revê as respostas, enquanto o
            Gemini cria planos personalizados de treino e alimentação.
          </p>

          <div className="mt-6 flex w-full flex-nowrap items-center justify-between gap-4 sm:w-auto sm:justify-start sm:gap-3 max-[390px]:gap-2">
            <Link
              aria-label="Começar avaliação"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-700 px-3 text-xs font-semibold text-white shadow-md transition-colors hover:bg-emerald-800 sm:h-auto sm:gap-2 sm:px-5 sm:py-3 sm:text-sm max-[390px]:h-10 max-[390px]:gap-1 max-[390px]:px-2 max-[390px]:text-[10px] lg:hidden"
              title="Começar avaliação"
              to="/questionario"
            >
              <CirclePlay className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
              <span>Começar avaliação</span>
            </Link>
            <Link
              aria-label="Começar avaliação"
              className="hidden h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-emerald-700 px-5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-emerald-800 lg:inline-flex"
              to="/questionario"
              title="Começar avaliação"
            >
              <CirclePlay className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span>Começar avaliação</span>
            </Link>
            <Link
              aria-label="Saber mais"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-900/30 bg-white/70 px-3 text-xs font-semibold text-emerald-950 transition-colors hover:bg-white sm:h-auto sm:gap-2 sm:px-5 sm:py-3 sm:text-sm max-[390px]:h-10 max-[390px]:gap-1 max-[390px]:px-2 max-[390px]:text-[10px]"
              to="/sobre"
              title="Saber mais"
            >
              <Info className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
              <span>Saber mais</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="relative z-10 grid w-full grid-cols-3 justify-items-center gap-0 border-t border-emerald-950/10 bg-white/75 px-4 pt-8 pb-4 text-xs font-semibold text-slate-800 sm:items-center sm:justify-items-center sm:gap-3 sm:px-8 sm:py-5">
        {highlights.map(({ label, Icon }) => (
          <div
            className="flex items-center gap-2 sm:justify-self-start"
            key={label}
            title={label}
          >
            <Icon className="h-7 w-7 shrink-0 text-emerald-700 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="sr-only sm:hidden">{label}</span>
            <span className="hidden sm:inline">{label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HomePage

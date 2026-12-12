/**
 * @fileoverview Página sobre o FitPlan e a tecnologia usada.
 */

import {
  BrainCircuit,
  ClipboardCheck,
  Dumbbell,
  ShieldCheck,
} from 'lucide-react'
import fitnessImage from '../assets/fitness_haltere.png'

const features = [
  {
    title: 'Avaliação completa',
    description: 'Corporal, alimentar ou ambas',
    Icon: ClipboardCheck,
  },
  {
    title: 'Planos personalizados',
    description: 'Treino e nutrição',
    Icon: Dumbbell,
  },
  {
    title: 'Tecnologia de IA',
    description: 'Groq + Gemini',
    Icon: BrainCircuit,
  },
  {
    title: 'Privacidade garantida',
    description: 'Sem base de dados',
    Icon: ShieldCheck,
  },
]

function AboutPage() {
  // Apresenta o propósito, fluxo e tecnologia do FitPlan.
  return (
    <section className="relative isolate flex min-h-[60vh] flex-1 flex-col justify-center overflow-hidden bg-gradient-to-br from-sky-50 via-white to-blue-50 py-7 pl-[42px] pr-4 font-sans sm:py-8 sm:pl-12 sm:pr-0">
      <img
        src={fitnessImage}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 z-0 hidden h-[90%] w-[46%] -translate-y-1/2 object-contain object-right opacity-20 lg:block"
      />

      <div className="relative w-full">
        <img
          src={fitnessImage}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-[-15%] top-0 z-0 h-full w-[85%] object-contain object-right opacity-20 sm:right-0 sm:w-[60%] lg:hidden"
        />

        <div className="relative z-10 max-w-3xl lg:max-w-[62%]">
          <span className="inline-flex rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-900">
            Sobre o FitPlan AI
          </span>

          <h1 className="mt-4 max-w-none text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">
            O seu parceiro para uma vida{' '}
            <span className="text-emerald-700">saudável</span>
          </h1>

          <div className="mt-4 max-w-2xl space-y-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
            <p className="text-justify">
              O FitPlan AI é uma aplicação que utiliza Inteligência Artificial
              para criar planos personalizados de treino e alimentação, com
              base nas suas informações, preferências e objetivos.
            </p>
            <p className="text-justify">
              Através de três questionários simples, recolhemos informações
              sobre os seus dados corporais, atividade física, saúde e
              objetivos, permitindo gerar avaliações adaptadas às suas
              necessidades.
            </p>
            <p className="text-justify">
              A IA combina o Groq e o Gemini: o Groq analisa e revê as
              respostas, enquanto o Gemini cria planos personalizados de
              treino e alimentação. Pode consultar e imprimir o resultado.
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-7 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {features.map(({ title, description, Icon }) => (
          <article
            className="flex items-center gap-3 rounded-xl bg-white/40 px-4 py-4 shadow-sm ring-1 ring-slate-200/70 backdrop-blur-sm transition-[transform,border-color] duration-[160ms] hover:-translate-y-0.5 hover:border-teal-700/40 sm:bg-white/85"
            key={title}
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-900">
              <Icon size={23} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs font-semibold text-slate-900 sm:text-sm">
                {title}
              </span>
              <span className="mt-1 block text-[11px] text-slate-600 sm:text-xs">
                {description}
              </span>
            </span>
          </article>
        ))}
      </div>
    </section>
  )
}

export default AboutPage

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
    description: 'Com tecnologia Groq',
    Icon: BrainCircuit,
  },
  {
    title: 'Privacidade garantida',
    description: 'Sem base de dados',
    Icon: ShieldCheck,
  },
]

function SobrePage() {
  return (
    <section className="relative isolate flex min-h-[60vh] flex-1 flex-col justify-center overflow-hidden bg-gradient-to-br from-sky-50 via-white to-blue-50 px-6 py-7 sm:px-10 sm:py-8 lg:px-14">
      <img
        src={fitnessImage}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-[35%] z-0 h-[55%] w-1/2 object-contain object-right opacity-20 sm:top-[30%] sm:h-[65%] sm:w-[45%] lg:top-1/2 lg:h-[90%] lg:w-[46%] lg:-translate-y-1/2"
      />

      <div className="relative z-10 max-w-3xl lg:max-w-[62%]">
        <span className="inline-flex rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-900">
          Sobre o FitPlan AI
        </span>

        <h1 className="mt-4 max-w-none text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">
          O seu parceiro para uma vida saudável
        </h1>

        <p className="mt-4 max-w-2xl text-justify text-xs leading-relaxed text-slate-700 sm:text-sm">
          A proposta do FitPlan AI é usar inteligência artificial da Groq para
          organizar as suas respostas sobre dados corporais, atividade física,
          saúde e objetivos. A partir delas, a aplicação poderá criar uma
          avaliação corporal, um plano de treino, um plano alimentar ou uma
          combinação dos dois, considerando também as suas preferências. Na
          primeira versão, as respostas ficam guardadas no navegador, sem conta
          ou base de dados.
        </p>

        <div className="mt-7 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
          {features.map(({ title, description, Icon }) => (
            <article
              className="flex items-center gap-3 rounded-xl bg-white/40 px-4 py-4 shadow-sm ring-1 ring-slate-200/70 backdrop-blur-sm sm:bg-white/85"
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
      </div>
    </section>
  )
}

export default SobrePage

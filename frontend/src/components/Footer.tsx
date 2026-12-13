/**
 * @fileoverview Rodapé mínimo usado pelo layout principal.
 */

import {
  BrainCircuit,
  Dumbbell,
  HeartPulse,
  Salad,
  ShieldCheck,
} from 'lucide-react'

const benefits = [
  { label: 'Treinos personalizados', Icon: Dumbbell },
  { label: 'Planos alimentares', Icon: Salad },
  { label: 'Com IA avançada', Icon: BrainCircuit },
  { label: 'A sua privacidade em primeiro lugar', Icon: ShieldCheck },
  { label: 'Recomendações inteligentes', Icon: HeartPulse },
]

export default function Footer() {
  return (
    <footer aria-label="Rodapé" className="site-footer">
      <div className="footer-benefits" aria-label="Sobre o FitPlan AI">
        {benefits.map(({ label, Icon }) => (
          <div className="footer-benefit" key={label}>
            <Icon aria-hidden="true" size={18} />
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <p className="footer-copy">FitPlan AI © 2026. Todos os direitos reservados.</p>
          <div className="social-links" aria-label="Redes sociais">
            <a
              aria-label="LinkedIn"
              href="https://www.linkedin.com/in/danilson-sanches/"
              rel="noreferrer"
              target="_blank"
            >
              <i aria-hidden="true" className="fab fa-linkedin-in" />
            </a>
            <a
              aria-label="GitHub"
              href="https://github.com/dsanches06/fit-plan"
              rel="noreferrer"
              target="_blank"
            >
              <i aria-hidden="true" className="fab fa-github" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

/**
 * @fileoverview Cabeçalho desktop com logótipo e navegação principal.
 */

import { Link, NavLink } from 'react-router'
import logo from '../assets/logo.png'
import navigationItems from './navigationItems'

export default function Header() {
  // Apresenta o logótipo e a navegação desktop.
  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-950 text-white">
      <div className="mx-auto flex h-14 w-[calc(100%_-_2rem)] max-w-[1160px] items-center justify-between sm:h-[78px] sm:w-[calc(100%_-_3rem)] sm:grid-cols-3">
        <Link
          className="flex shrink-0 items-center gap-1.5 sm:justify-self-start sm:gap-2"
          to="/"
          aria-label="FitPlan AI, início"
        >
          <img className="h-8 w-9 object-contain sm:h-9 sm:w-10" src={logo} alt="" />
          <span className="text-[11px] font-semibold sm:text-sm">FitPlan AI</span>
        </Link>

        <nav
          className="hidden items-center gap-2.5 whitespace-nowrap font-sans text-[11px] sm:flex sm:justify-self-center sm:gap-4 sm:text-xs sm:font-[650]"
          aria-label="Navegação principal"
        >
          {navigationItems.map(({ to, label, Icon }) => (
            <NavLink
              className={({ isActive }) =>
                `inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 transition-colors sm:min-h-[38px] sm:gap-[7px] sm:px-3 sm:py-0 ${
                  isActive
                    ? 'bg-emerald-500 text-white'
                    : 'text-emerald-50 hover:bg-white/10 hover:text-white'
                }`
              }
              end={to === '/'}
              key={label}
              to={to}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <span className="hidden sm:block" aria-hidden="true" />
      </div>
    </header>
  )
}

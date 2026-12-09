import { Link, NavLink } from 'react-router'
import logo from '../assets/logo.png'
import navigationItems from './navigationItems'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-950 text-white">
      <div className="flex h-14 w-full items-center justify-between px-2.5 sm:grid sm:grid-cols-3 sm:px-5">
        <Link
          className="flex shrink-0 items-center gap-1.5 sm:justify-self-start sm:gap-2"
          to="/"
          aria-label="FitPlan AI, início"
        >
          <img className="h-8 w-9 object-contain sm:h-9 sm:w-10" src={logo} alt="" />
          <span className="text-[11px] font-semibold sm:text-sm">FitPlan AI</span>
        </Link>

        <nav
          className="flex items-center gap-2.5 whitespace-nowrap text-[11px] sm:justify-self-center sm:gap-8 sm:text-xs"
          aria-label="Navegação principal"
        >
          {navigationItems.map(({ to, label, Icon }) => (
            <NavLink
              className={({ isActive }) =>
                `inline-flex items-center gap-1 border-b py-1 sm:gap-1.5 ${
                  isActive
                    ? 'border-emerald-300 text-white'
                    : 'border-transparent text-emerald-50 hover:text-white'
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

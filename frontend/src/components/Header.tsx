import { Link, NavLink } from 'react-router'
import logo from '../assets/logo.png'
import navigationItems from './navigationItems'

export default function Header() {
  return (
    <header className="w-full bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-950 text-white">
      <div className="grid h-14 w-full grid-cols-3 items-center px-5">
        <Link
          className="flex items-center gap-2 justify-self-start"
          to="/"
          aria-label="FitPlan AI, início"
        >
          <img className="h-9 w-10 object-contain" src={logo} alt="" />
          <span className="text-sm font-semibold">FitPlan AI</span>
        </Link>

        <nav
          className="flex items-center justify-self-center gap-8 text-xs"
          aria-label="Navegação principal"
        >
          {navigationItems.map(({ to, label, Icon }) => (
            <NavLink
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 border-b py-1 ${
                  isActive
                    ? 'border-emerald-300 text-white'
                    : 'border-transparent text-emerald-50 hover:text-white'
                }`
              }
              end={to === '/'}
              key={label}
              to={to}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <span aria-hidden="true" />
      </div>
    </header>
  )
}

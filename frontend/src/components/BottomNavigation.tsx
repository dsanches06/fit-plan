/**
 * @fileoverview Navegação fixa apresentada em dispositivos mobile.
 */

import { NavLink } from 'react-router'
import navigationItems from './navigationItems'

export default function BottomNavigation() {
  // Apresenta a navegação fixa em dispositivos mobile.
  return (
    <nav
      aria-label="Navegação mobile"
      className="fixed inset-x-0 bottom-0 z-50 flex h-[68px] items-stretch justify-around gap-1 border-t border-emerald-950/10 bg-white/95 px-2 pt-2 pb-[env(safe-area-inset-bottom)] font-sans shadow-[0_-6px_22px_rgb(15_23_42_/_0.12)] backdrop-blur-md sm:hidden"
    >
      {navigationItems.map(({ to, label, Icon }) => (
        <NavLink
          className={({ isActive }) =>
            `flex min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-xl text-[10px] font-medium transition-colors ${
              isActive
                ? 'bg-emerald-100 text-emerald-900'
                : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-800'
            }`
          }
          end={to === '/'}
          key={label}
          to={to}
        >
          <Icon size={21} strokeWidth={2.2} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

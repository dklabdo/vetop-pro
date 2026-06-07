import { LogOut } from 'lucide-react'
import Icon from './Icon'

export default function Topbar({ onMenuClick, session, onLogout }) {
  const rawEmail = session?.user?.email || 'petty@128'
  const compactEmail = rawEmail.includes('@') ? rawEmail : `${rawEmail}@vetop.app`
  const profileName = compactEmail.split('@')[0]
  const role = session?.user?.role || 'Manager'
  const initials = profileName.slice(0, 2).toUpperCase()

  return (
    <header className="flex items-center justify-between gap-3 px-5 md:px-7 py-4 flex-shrink-0">
      <button
        className="md:hidden w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-card border-none cursor-pointer text-gray-500"
        onClick={onMenuClick}
      >
        <Icon name="menu" size={18} />
      </button>

      <div className="ml-auto flex items-center gap-3">
        <a href="https://vetop.space/" target="_blank" className="w-11 h-11 bg-white rounded-full flex items-center justify-center cursor-pointer shadow-card text-gray-500 border-none hover:text-teal transition-colors">
          <Icon name="help" size={18} />
        </a>

       
        <div className="bg-white rounded-full px-3 py-1.5 flex items-center gap-2 shadow-card">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-bold text-[#312263] leading-tight max-w-[120px] truncate">{profileName}@128</div>
            <div className="text-xs text-gray-500 font-semibold">{String(role).charAt(0).toUpperCase() + String(role).slice(1)}</div>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#f0c987] to-[#b5742f] flex items-center justify-center text-white font-bold text-sm">
            {initials}
          </div>
        </div>

        {onLogout && (
          <button
            className="w-11 h-11 bg-white rounded-full flex items-center justify-center cursor-pointer shadow-card text-gray-500 border-none hover:text-teal transition-colors"
            onClick={onLogout}
            title="Logout"
          >
            <LogOut name="" size={15} />
          </button>
        )}
      </div>
    </header>
  )
}

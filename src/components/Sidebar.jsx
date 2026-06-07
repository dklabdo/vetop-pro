import Icon from './Icon'

const navItems = [
  { id: 'dashboard', icon: 'home', label: 'Dashboard' },
  { id: 'customers', icon: 'clinic', label: 'Customers' },
  { id: 'appointments', icon: 'calendar', label: 'Appointments' },
  { id: 'community', icon: 'users', label: 'Community' },
  { id: 'settings', icon: 'settings', label: 'Settings' },
]

export default function Sidebar({ page, setPage, mobileOpen, setMobileOpen }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-white z-20 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed bottom-4 md:relative z-30 md:z-auto
          flex  items-center  
          transition-transform scale-90 duration-300 h-12 py-2  
          w-full
        `}
      >
        <div className=" flex-1 py-2 rounded-[34px] border border-white/70 bg-white shadow-card flex justify-evenly  items-center  ">

          {navItems.map(item => (
            <button
              key={item.id}
              title={item.label}
              onClick={() => {
                setPage(item.id)
                setMobileOpen(false)
              }}
              className={`w-12 h-12 scale-95 rounded-[16px] border-none cursor-pointer flex items-center justify-center transition-all duration-200  ${
                page === item.id
                  ? 'bg-teal text-white shadow-teal'
                  : 'bg-transparent text-green-900 hover:bg-white/70'
              }`}
            >
              <Icon name={item.icon} size={20} />
            </button>
          ))}
        </div>

        
      </aside>
    </>
  )
}

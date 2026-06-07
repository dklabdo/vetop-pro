import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import Topbar  from './components/Topbar'
import AuthPage           from './pages/AuthPage'
import DashboardPage      from './pages/DashboardPage'
import CustomersListPage  from './pages/CustomersListPage'
import CustomerDetailPage from './pages/CustomerDetailPage'
import AppointmentsPage   from './pages/AppointmentsPage'
import CommunityPage      from './pages/CommunityPage'
import SettingsPage       from './pages/SettingsPage'
import VetOnboardingPage  from './pages/VetOnboardingPage'
import { authApi, extractMessage, getSession, veterinairesApi } from './logic'

const PAGE_TITLES = {
  dashboard:    'Overview',
  customers:    'Customers management',
  appointments: 'Appointment Management',
  community:    'Community',
  settings:     'Settings',
}

export default function App() {
  const [session,          setSession]          = useState(() => getSession())
  const [page,             setPage]             = useState('dashboard')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [mobileOpen,       setMobileOpen]       = useState(false)
  const [checkingVetProfile, setCheckingVetProfile] = useState(() => {
    const role = String(getSession()?.user?.role || '').toLowerCase()
    return role === 'vet'
  })
  const [requiresVetProfile, setRequiresVetProfile] = useState(false)
  const [vetProfileMessage, setVetProfileMessage] = useState('')
  const authed = Boolean(session?.token)
  const userRole = String(session?.user?.role || '').toLowerCase()

  const handlePageChange = p => {
    setPage(p)
    setSelectedCustomer(null)
  }

  const handleLogout = () => {
    authApi.logout()
    setSession(null)
    setSelectedCustomer(null)
    setPage('dashboard')
    setRequiresVetProfile(false)
    setVetProfileMessage('')
    setCheckingVetProfile(false)
  }

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const onVetProfileRequired = event => {
      if (userRole !== 'vet') return
      setRequiresVetProfile(true)
      setVetProfileMessage(event?.detail?.message || 'Vet profile not found')
    }

    window.addEventListener('vet-profile-required', onVetProfileRequired)
    return () => window.removeEventListener('vet-profile-required', onVetProfileRequired)
  }, [userRole])

  useEffect(() => {
    let active = true

    const checkVetProfile = async () => {
      if (!authed || userRole !== 'vet') {
        setRequiresVetProfile(false)
        setCheckingVetProfile(false)
        return
      }

      try {
        setCheckingVetProfile(true)
        await veterinairesApi.getDashboardStats()
        if (!active) return
        setRequiresVetProfile(false)
        setVetProfileMessage('')
      } catch (error) {
        if (!active) return
        const message = extractMessage(error?.payload) || error?.message || ''
        if (message.toLowerCase().includes('vet profile not found')) {
          setRequiresVetProfile(true)
          setVetProfileMessage(message)
        } else {
          setRequiresVetProfile(false)
        }
      } finally {
        if (active) setCheckingVetProfile(false)
      }
    }

    checkVetProfile()

    return () => {
      active = false
    }
  }, [authed, userRole, session?.token])

  if (!authed) {
    return (
      <AuthPage
        onLogin={nextSession => {
          const role = String(nextSession?.user?.role || '').toLowerCase()
          setCheckingVetProfile(role === 'vet')
          setSession(nextSession)
        }}
      />
    )
  }

  if (checkingVetProfile) {
    return (
      <div className="min-h-screen bg-teal-light flex items-center justify-center p-6">
        <div className="card text-center max-w-md">
          <h2 className="text-xl font-extrabold text-navy mb-2">Checking Vet Profile</h2>
          <p className="text-sm text-gray-500">
            Please wait while we verify your clinic setup.
          </p>
        </div>
      </div>
    )
  }

  if (requiresVetProfile) {
    return (
      <VetOnboardingPage
        initialMessage={vetProfileMessage}
        onLogout={handleLogout}
        onComplete={() => {
          setRequiresVetProfile(false)
          setVetProfileMessage('')
        }}
      />
    )
  }

  const showTitle = !selectedCustomer

  const renderContent = () => {
    if (page === 'customers') {
      if (selectedCustomer) return (
        <CustomerDetailPage
          customer={selectedCustomer}
          onBack={() => setSelectedCustomer(null)}
        />
      )
      return <CustomersListPage onSelectCustomer={c => { setSelectedCustomer(c) }} />
    }
    if (page === 'dashboard')    return <DashboardPage />
    if (page === 'appointments') return <AppointmentsPage />
    if (page === 'community')    return <CommunityPage />
    if (page === 'settings')     return <SettingsPage session={session} onLogout={handleLogout} />
    return null
  }

  return (
    <div className="flex h-screen overflow-hidden bg-teal-light font-nunito">
      <Sidebar
        page={page}
        setPage={handlePageChange}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 pt-8 bg-white flex flex-col overflow-hidden">

        <main className="flex-1  overflow-y-auto px-2 md:px-7 pb-22">
          {showTitle && PAGE_TITLES[page] && (
            <h1 className="text-2xl md:text-[26px] font-extrabold text-navy mb-5 tracking-tight">
              {PAGE_TITLES[page]}
            </h1>
          )}
          {renderContent()}
        </main>
      </div>
    </div>
  )
}

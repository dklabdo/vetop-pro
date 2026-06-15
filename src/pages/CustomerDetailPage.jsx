import { useEffect, useMemo, useState } from 'react'
import Icon from '../components/Icon'
import PetDetailPage from './PetDetailPage'
import { bookingsApi, extractMessage, petsApi } from '../logic'
import { getUserPets } from '@/logic/pets'
import PetCard from '@/components/Petcard'

const formatDate = value => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB')
}

const formatMoney = value => {
  const num = Number(value)
  if (Number.isNaN(num) || num <= 0) return '3 000 000 đ'
  return `${new Intl.NumberFormat('en-US').format(num).replaceAll(',', ' ')} đ`
}

const normalizeStatus = status => {
  const lower = String(status || '').toLowerCase()
  if (lower.includes('cancel')) return 'cancelled'
  if (lower.includes('reject')) return 'cancelled'
  if (lower.includes('reschedule')) return 'reschedule'
  if (lower.includes('arriv') || lower.includes('confirm')) return 'arrived'
  return 'new'
}

const statusLabel = status => {
  if (status === 'cancelled') return 'Cancelled'
  if (status === 'reschedule') return 'Reschedule'
  if (status === 'arrived') return 'Arrived'
  return 'New'
}

const statusClass = status => {
  if (status === 'cancelled') return 'cm-status-chip cm-status-cancelled'
  if (status === 'reschedule') return 'cm-status-chip cm-status-reschedule'
  if (status === 'arrived') return 'cm-status-chip cm-status-arrived'
  return 'cm-status-chip cm-status-new'
}

const toSlugId = value => String(value || '').replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase()

function extractBookingOwner(booking = {}) {
  return (
    booking.user ||
    booking.customer ||
    booking.owner ||
    booking.requestedBy ||
    booking.pet?.owner ||
    {}
  )
}

function matchBookingToCustomer(booking, customer) {
  const owner = extractBookingOwner(booking)
  const customerId = String(customer?.id || '')
  const ownerId = String(
    owner.id ||
      booking.userId ||
      booking.ownerId ||
      booking.customerId ||
      ''
  )

  const customerEmail = String(customer?.email || '').toLowerCase()
  const ownerEmail = String(
    owner.email ||
      booking.userEmail ||
      booking.customerEmail ||
      booking.ownerEmail ||
      ''
  ).toLowerCase()

  const customerName = String(customer?.owner || customer?.name || '').toLowerCase().trim()
  const ownerName = String(
    owner.fullName ||
      owner.name ||
      booking.userName ||
      booking.customerName ||
      booking.ownerName ||
      ''
  ).toLowerCase().trim()

  return Boolean(
    (customerId && ownerId && customerId === ownerId) ||
      (customerEmail && ownerEmail && customerEmail === ownerEmail) ||
      (customerName && ownerName && customerName === ownerName)
  )
}



// Normalize a pet coming directly from the /pets API


function OwnerField({ label, value, multiline = false }) {
  return (
    <div className={`flex gap-2 md:gap-3 mb-2.5 ${multiline ? 'items-start flex-col sm:flex-row' : 'items-center'}`}>
      <div className="text-[13px] md:text-[14px] font-bold text-[#312263] min-w-[120px] md:min-w-[150px]">{label}</div>
      <div className={`text-[13px] md:text-[14px] ${multiline ? 'text-gray-600 leading-6' : 'text-gray-700'}`}>{value}</div>
    </div>
  )
}

// Add-pet form fields definition — mirrors normalizePetPayload from pets.js



function AppointmentSkeleton() {
  return (
    <div className="overflow-x-auto animate-pulse">
      <table className="w-full border-collapse min-w-[760px]">
        <thead>
          <tr>
            {['Date', 'Time', 'Doctor', 'Reason for visit', 'Status', 'Comment', 'Action'].map(header => (
              <th key={header} className="cm-table-head">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3].map(i => (
            <tr key={i}>
              {Array.from({ length: 7 }).map((_, j) => (
                <td key={j} className="cm-table-cell">
                  <div className="h-3 bg-gray-200 rounded w-[80%]" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PetCardSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      {[1, 2].map(i => (
        <div key={i} className="rounded-[24px] border border-gray-200 bg-gray-100 p-4 h-[300px]">
          <div className="h-2 bg-gray-200 rounded w-24 mb-3" />
          <div className="h-5 bg-gray-200 rounded w-20 mb-2" />
          <div className="h-2 bg-gray-200 rounded w-16 mb-3" />
          <div className="h-2 bg-gray-200 rounded w-full mb-1" />
          <div className="h-2 bg-gray-200 rounded w-[80%]" />
        </div>
      ))}
    </div>
  )
}

export default function CustomerDetailPage({ customer, onBack }) {
  const [tab, setTab] = useState('owner')
  const [appointments, setAppointments] = useState(customer?.bookings || [])
  const [loadingAppointments, setLoadingAppointments] = useState(true)
  const [appointmentsError, setAppointmentsError] = useState(false)
  const [selectedPetId, setSelectedPetId] = useState(null)
  const [openedPet, setOpenedPet] = useState(null)

  // Pet management state
  const [apiPets, setApiPets] = useState([])
  const [loadingPets, setLoadingPets] = useState(true)
  const [petsError, setPetsError] = useState('')
  const [showAddPetForm, setShowAddPetForm] = useState(false)
  const [addPetLoading, setAddPetLoading] = useState(false)
  const [addPetError, setAddPetError] = useState('')

  const ownerName = customer?.owner || customer?.name || 'Customer'
  const ownerEmail = customer?.email || 'spongydesign77@gmail.com'

  // Load bookings for this customer
  const loadAppointments = async () => {
    try {
      setLoadingAppointments(true)
      setAppointmentsError('')
      const data = await bookingsApi.getVetBookings()
      const filtered = data
        .filter(booking => matchBookingToCustomer(booking, customer))
        .map(normalizeBooking)
        .sort((a, b) => {
          const aDate = new Date(a?.date || 0).getTime()
          const bDate = new Date(b?.date || 0).getTime()
          return bDate - aDate
        })
      setAppointments(filtered)
    } catch (error) {
      setAppointmentsError(extractMessage(error?.payload) || error?.message || 'Unable to load booking requests.')
    } finally {
      setLoadingAppointments(false)
    }
  }

  useEffect(() => {
    let active = true
    const run = async () => {
      try {
        setLoadingAppointments(true)
        setAppointmentsError('')
        const data = await bookingsApi.getVetBookings()
        if (!active) return
        const filtered = data
          .filter(booking => matchBookingToCustomer(booking, customer))
          .map(normalizeBooking)
          .sort((a, b) => new Date(b?.date || 0) - new Date(a?.date || 0))
        setAppointments(filtered)
      } catch (error) {
        if (!active) return
        setAppointmentsError(extractMessage(error?.payload) || error?.message || 'Unable to load booking requests.')
      } finally {
        if (active) setLoadingAppointments(false)
      }
    }
    run()
    return () => { active = false }
  }, [customer])

  // Load pets directly from the /pets API
  const loadPets = async () => {
    try {
      setLoadingPets(true)
      setPetsError('')
      const data = await petsApi.getUserPets()
      setApiPets((Array.isArray(data) ? data : []).map((p, i) => normalizePetFromApi(p, i, customer, ownerName)))
    } catch (error) {
      setPetsError(extractMessage(error?.payload) || error?.message || 'Unable to load pets.')
    } finally {
      setLoadingPets(false)
    }
  }

  useEffect(() => {
    let active = true
    const run = async () => {
      try {
        setLoadingPets(true)
        setPetsError('')
        const data = await petsApi.getUserPets()
        if (!active) return
        setApiPets((Array.isArray(data) ? data : []).map((p, i) => normalizePetFromApi(p, i, customer, ownerName)))
      } catch (error) {
        if (!active) return
        setPetsError(extractMessage(error?.payload) || error?.message || 'Unable to load pets.')
      } finally {
        if (active) setLoadingPets(false)
      }
    }
    run()
    return () => { active = false }
  }, [customer])

  // Derive pets from bookings as fallback / supplement
  

  // Merge: prefer API pets, fall back to booking-derived pets
  useEffect(() => {
    if(customer.id && !apiPets.length) {
      console.log(customer.id);
      
      getUserPets(customer.id).then((pets) => {
        console.log(pets);
        setApiPets(pets)
        
      })
      console.log(apiPets);
      
      
    }
  } , [customer])

 

  

  

  const handleAddPet = async values => {
    try {
      setAddPetLoading(true)
      setAddPetError('')
      const created = await petsApi.addPet(values)
      const normalized = normalizePetFromApi(created || values, apiPets.length, customer, ownerName)
      setApiPets(prev => [...prev, normalized])
      setShowAddPetForm(false)
    } catch (error) {
      setAddPetError(extractMessage(error?.payload) || error?.message || 'Unable to add pet.')
    } finally {
      setAddPetLoading(false)
    }
  }

  if (openedPet) {
    return (
      <PetDetailPage
        pet={{
          ...openedPet,
          ownerName,
          createdAt: openedPet.createdAt,
          description: openedPet.description,
        }}
        onBack={() => setOpenedPet(null)}
        onDeleted={() => {
          setApiPets(prev => prev.filter(p => String(p.id) !== String(openedPet.id)))
          setOpenedPet(null)
        }}
      />
    )
  }

  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[15px] text-gray-700">
        <button
          className="border-none bg-transparent cursor-pointer text-[#1c1c1c] p-1 rounded-md hover:bg-black/5"
          onClick={onBack}
        >
          <Icon name="arrow_left" size={20} />
        </button>
        <span className="font-semibold cursor-pointer hover:text-teal" onClick={onBack}>
          Customers management
        </span>
        <span className="text-gray-400">/</span>
        <span className="font-semibold">{ownerName}</span>
      </div>

      <h1 className="text-[14px] md:text-[24px] leading-none font-extrabold text-black tracking-tight">{ownerName}</h1>

      {/* Tab strip */}
      <div className="flex items-center justify-start gap-2 flex-wrap overflow-x-auto">
        {[
          ['owner', 'Owner information'],
          ['appointment', 'Appointment'],
        ].map(([id, label]) => (
          <button
            key={id}
            className={`cm-action-pill ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_420px] gap-4">
        {/* Left panel */}
        <div className="cm-soft-card p-4 md:p-6 pb-16 md:pb-20 min-h-[400px] md:min-h-[580px]">
          {/* Bookings error — dismissible + retryable */}
          {appointmentsError == true && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-600 px-4 py-3 text-sm flex items-start gap-3">
              <span className="flex-1">{appointmentsError}</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  className="text-xs font-semibold underline underline-offset-2 hover:text-red-800"
                  onClick={loadAppointments}
                >
                  Retry
                </button>
                <button
                  className="text-red-400 hover:text-red-600 leading-none"
                  onClick={() => setAppointmentsError('')}
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Owner information tab */}
          {tab === 'owner' && (
            <div className="h-full flex flex-col">
              <div className="flex gap-4 md:gap-6 flex-wrap pb-5 border-b border-[#eceff3]">
                <div className="w-[90px] h-[90px] md:w-[130px] md:h-[130px] rounded-[20px] md:rounded-[24px] bg-gradient-to-br from-[#d8e2ea] to-[#a3c9d4] flex items-center justify-center flex-shrink-0">
                  <Icon name="user" size={42} color="#ffffff" />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <div className="flex items-center justify-between flex-wrap gap-2 text-[14px] text-gray-400 mb-6">
                    <span>Record ID: {toSlugId(customer?.id || ownerName) || 'D2303L'}</span>
                    <span>Creation date : {formatDate(customer?.date || appointments[0]?.date)}</span>
                  </div>
                  <OwnerField label="Name:" value={ownerName} />
                  <OwnerField label="Phone #:" value={customer?.phone || '+28 (128 128 128 )'} />
                  <OwnerField label="E-mail:" value={ownerEmail} />
                </div>
              </div>

              <div className="pt-5">
                <OwnerField label="Address:" value={customer?.address || '110 Tran Phu, Ha Dong, Ha Noi'} />
                <OwnerField label="Customer Resource:" value="Advertisement" />
                <OwnerField label="Customer Segment:" value="Advertisement" />
                <OwnerField label="Discount Segment:" value="Advertisement" />
                <OwnerField
                  label="Note:"
                  multiline
                  value={
                    customer?.service ||
                    "The clinic's regular customer lives far away so it takes a long time to get to the clinic. You need to proactively remind her to schedule an appointment at least 1 hour in advance."
                  }
                />
              </div>

              <div className="mt-auto pt-6 flex justify-end" />
            </div>
          )}

          {/* Appointment tab */}
          {tab === 'appointment' && (
            <>
              {loadingAppointments ? (
                <AppointmentSkeleton />
              ) : !appointments.length ? (
                <div className="py-12 text-center text-gray-500">
                  No booking requests found for this customer.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse min-w-[760px]">
                    <thead>
                      <tr>
                        {['Date', 'Time', 'Doctor', 'Reason for visit', 'Status', 'Comment', 'Action'].map(header => (
                          <th key={header} className="cm-table-head">{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((appointment, index) => (
                        <tr key={appointment.id || index} className="hover:bg-[#f8fbff] transition-colors">
                          <td className="cm-table-cell whitespace-nowrap">{formatDate(appointment.date)}</td>
                          <td className="cm-table-cell whitespace-nowrap">{appointment.time || '10:00'}</td>
                          <td className="cm-table-cell">{appointment.doctor}</td>
                          <td className="cm-table-cell max-w-[220px] truncate">{appointment.reason}</td>
                          <td className="cm-table-cell">
                            <span className={statusClass(appointment.status)}>
                              {statusLabel(appointment.status)}
                              <Icon name="chevron_down" size={12} />
                            </span>
                          </td>
                          <td className="cm-table-cell">{appointment.comment || 'Note'}</td>
                          <td className="cm-table-cell">
                            <button className="op-btn text-gray-300 hover:text-gray-500">
                              <Icon name="trash" size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* Bills tab */}
          {tab === 'bills' && (
            <>
              {loadingAppointments ? (
                <div className="overflow-x-auto animate-pulse">
                  <table className="w-full border-collapse min-w-[760px]">
                    <thead>
                      <tr>
                        {['Date', 'Transaction ID', 'Total', 'Paid', 'Payment status', 'Action'].map(header => (
                          <th key={header} className="cm-table-head">{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[1, 2, 3].map(i => (
                        <tr key={i}>
                          {Array.from({ length: 6 }).map((_, j) => (
                            <td key={j} className="cm-table-cell">
                              <div className="h-3 bg-gray-200 rounded w-[80%]" />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : !bills.length ? (
                <div className="py-12 text-center text-gray-500">No bills found for this customer.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse min-w-[760px]">
                    <thead>
                      <tr>
                        {['Date', 'Transaction ID', 'Total', 'Paid', 'Payment status', 'Action'].map(header => (
                          <th key={header} className="cm-table-head">{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {bills.map((bill, index) => (
                        <tr key={bill.id || index} className="hover:bg-[#f8fbff] transition-colors">
                          <td className="cm-table-cell whitespace-nowrap">{formatDate(bill.date)}</td>
                          <td className="cm-table-cell">{bill.transactionId}</td>
                          <td className="cm-table-cell whitespace-nowrap">{bill.total}</td>
                          <td className="cm-table-cell whitespace-nowrap">{bill.paid}</td>
                          <td className="cm-table-cell">
                            <span className="cm-status-chip cm-status-arrived">{bill.paymentStatus}</span>
                          </td>
                          <td className="cm-table-cell">
                            <div className="flex items-center gap-1">
                              <button className="op-btn text-teal">
                                <Icon name="print" size={15} />
                              </button>
                              <button className="op-btn text-gray-500">
                                <Icon name="card" size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right panel — pet records */}
        <div className="cm-soft-card p-4 min-h-[400px] xl:min-h-[620px]">
          <div className="flex items-center justify-between mb-4">
            <div className="text-center text-teal font-bold text-[22px] md:text-[18px]">
              User Pet&apos;s :
            </div>
            
          </div>

          {/* Add-pet form */}
          {showAddPetForm && (
            <AddPetForm
              onSubmit={handleAddPet}
              onCancel={() => { setShowAddPetForm(false); setAddPetError('') }}
              loading={addPetLoading}
              error={addPetError}
            />
          )}

          {/* Pets load error — dismissible + retryable */}
          {petsError && apiPets.length === 0 && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 text-red-600 px-3 py-2 text-sm flex items-start gap-2">
              <span className="flex-1">{petsError}</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  className="text-xs font-semibold underline underline-offset-2 hover:text-red-800"
                  onClick={loadPets}
                >
                  Retry
                </button>
                <button className="text-red-400 hover:text-red-600 leading-none" onClick={() => setPetsError('')}>
                  ✕
                </button>
              </div>
            </div>
          )}

          {loadingPets ? (
            <PetCardSkeleton />
          ) : !apiPets.length && !petsError ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 text-sm gap-2 py-12">
              <Icon name="paw" size={48} color="#c0c0c0" />
              <span>No pets registered for this customer.</span>
              <button
                className="cm-action-pill active mt-2"
                onClick={() => setShowAddPetForm(true)}
              >
                <Icon name="plus" size={14} />
                Add first pet
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col">
                {apiPets.map((pet, index) => {
                  
                  return (
                    <PetCard fnc={setOpenedPet} data={pet} />
                  )
                })}
              </div>

              <div className="text-xs text-gray-400 mt-3">
                Click once to select, click again to open the full medical record.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

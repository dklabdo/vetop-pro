import { useEffect, useMemo, useState } from 'react'
import Icon from '../components/Icon'
import PetDetailPage from './PetDetailPage'
import { bookingsApi, extractMessage } from '../logic'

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

function normalizeBooking(booking = {}, index = 0) {
  const dateValue = booking.date || booking.bookingDate || booking.createdAt
  const totalAmount = booking.totalAmount || booking.amount || booking.consultationFee || booking.fee || 3000000
  const paidAmount = booking.paidAmount || booking.paid || totalAmount

  return {
    ...booking,
    id: booking.id || booking.bookingId || `BKG-${index + 1}`,
    date: dateValue,
    time: booking.startTime || booking.time || '10:00',
    doctor: booking.doctorName || booking.veterinarian || booking.vetName || 'Dr. John',
    reason: booking.reason || booking.visitReason || 'Re-exam',
    status: normalizeStatus(booking.status),
    comment: booking.note || booking.comment || 'Note',
    transactionId: booking.transactionId || toSlugId(booking.id || booking.bookingId || index + 1),
    totalAmount,
    paidAmount,
    paymentStatus: booking.paymentStatus || (paidAmount >= totalAmount ? 'Paid' : 'Pending'),
    petId: booking.petId || booking.pet?.id || booking.petName || `pet-${index + 1}`,
    petName: booking.petName || booking.pet?.name || `Pet ${index + 1}`,
    petSpecies: booking.petSpecies || booking.pet?.species || 'Dog',
    petBreed: booking.petBreed || booking.pet?.breed || 'Corgy',
    petGender: booking.petGender || booking.pet?.gender || 'male',
    petAge: booking.petAge ?? booking.pet?.age ?? '18 months',
    petWeight:
      booking.petWeight ||
      booking.pet?.weight ||
      booking.examinationMeta?.weight ||
      '8kg',
    petDescription:
      booking.petDescription ||
      booking.pet?.description ||
      'A small Chiba was hospitalized with a broken leg, needed special care.',
  }
}

function OwnerField({ label, value, multiline = false }) {
  return (
    <div className={`flex gap-3 mb-2.5 ${multiline ? 'items-start' : 'items-center'}`}>
      <div className="text-[14px] font-bold text-[#312263] min-w-[150px]">{label}</div>
      <div className={`text-[14px] ${multiline ? 'text-gray-600 leading-6' : 'text-gray-700'}`}>{value}</div>
    </div>
  )
}

export default function CustomerDetailPage({ customer, onBack }) {
  const [tab, setTab] = useState('owner')
  const [appointments, setAppointments] = useState(customer?.bookings || [])
  const [loadingAppointments, setLoadingAppointments] = useState(true)
  const [appointmentsError, setAppointmentsError] = useState('')
  const [selectedPetId, setSelectedPetId] = useState(null)
  const [openedPet, setOpenedPet] = useState(null)

  useEffect(() => {
    let active = true

    const loadAppointments = async () => {
      try {
        setLoadingAppointments(true)
        setAppointmentsError('')
        const data = await bookingsApi.getVetBookings()
        if (!active) return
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
        if (!active) return
        setAppointmentsError(extractMessage(error?.payload) || error?.message || 'Unable to load booking requests.')
      } finally {
        if (active) setLoadingAppointments(false)
      }
    }

    loadAppointments()
    return () => {
      active = false
    }
  }, [customer])

  const ownerName = customer?.owner || customer?.name || 'Customer'
  const ownerEmail = customer?.email || 'spongydesign77@gmail.com'

  const pets = useMemo(() => {
    const grouped = new Map()
    appointments.forEach((booking, index) => {
      const key = String(booking.petId || `pet-${index + 1}`)
      if (!grouped.has(key)) {
        grouped.set(key, {
          id: key,
          name: booking.petName || `Pet ${index + 1}`,
          species: booking.petSpecies || 'Dog',
          breed: booking.petBreed || 'Corgy',
          gender: String(booking.petGender || 'male').toLowerCase(),
          age: booking.petAge || '18 months',
          weight: booking.petWeight || '8kg',
          description: booking.petDescription || 'No note',
          createdAt: booking.date,
          bookings: [booking],
          fileId: `${toSlugId(customer?.id || ownerName)}-PET${String(index + 1).padStart(2, '0')}`,
        })
      } else {
        const existing = grouped.get(key)
        existing.bookings.push(booking)
        if (!existing.description || existing.description === 'No note') {
          existing.description = booking.petDescription || existing.description
        }
        if (!existing.createdAt || new Date(booking.date).getTime() < new Date(existing.createdAt).getTime()) {
          existing.createdAt = booking.date
        }
      }
    })
    return [...grouped.values()]
  }, [appointments, customer?.id, ownerName])

  const selectedPet = useMemo(() => {
    if (!pets.length) return null
    return pets.find(pet => String(pet.id) === String(selectedPetId)) || pets[0]
  }, [pets, selectedPetId])

  useEffect(() => {
    if (!pets.length) {
      setSelectedPetId(null)
      return
    }
    setSelectedPetId(prev => (prev && pets.some(item => String(item.id) === String(prev)) ? prev : String(pets[0].id)))
  }, [pets])

  const bills = useMemo(
    () =>
      appointments.map((appointment, index) => ({
        id: appointment.id || index,
        date: appointment.date,
        transactionId: appointment.transactionId || `${toSlugId(appointment.id)}${index}`,
        total: formatMoney(appointment.totalAmount),
        paid: formatMoney(appointment.paidAmount),
        paymentStatus: String(appointment.paymentStatus || 'Paid'),
      })),
    [appointments]
  )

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
        onDeleted={() => setOpenedPet(null)}
      />
    )
  }

  return (
    <div className="space-y-4   ">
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

      <h1 className="text-[44px] leading-none font-extrabold text-[#2d186f] tracking-tight">{ownerName}</h1>

      <div className="flex  items-center justify-center lg:justify-start gap-2 flex-wrap">
        {[
          ['owner', 'Owner information'],
          ['appointment', 'Appointment'],
          ['bills', 'Bills'],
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

      <div className="grid  grid-cols-1 xl:grid-cols-[minmax(0,1fr)_420px] gap-4">
        <div className="cm-soft-card pb-20 p-6 min-h-[580px]">
          {appointmentsError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-600 px-4 py-3 text-sm">
              {appointmentsError}
            </div>
          )}

          {tab === 'owner' && (
            <div className="h-full flex flex-col">
              <div className="flex gap-6 flex-wrap pb-5 border-b border-[#eceff3]">
                <div className="w-[130px] h-[130px] rounded-[24px] bg-gradient-to-br from-[#d8e2ea] to-[#a3c9d4] flex items-center justify-center flex-shrink-0">
                  <Icon name="user" size={52} color="#ffffff" />
                </div>
                <div className="flex-1 min-w-[280px]">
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
                <OwnerField label="DisDiscount Segment:" value="Advertisement" />
                <OwnerField
                  label="Note:"
                  multiline
                  value={
                    customer?.service ||
                    "The clinic's regular customer lives far away so it takes a long time to get to the clinic. You need to proactively remind her to schedule an appointment at least 1 hour in advance."
                  }
                />
              </div>

              <div className="mt-auto pt-6 flex justify-end">
                <button className="cm-action-pill active">
                  <Icon name="edit" size={14} />
                  Update
                </button>
              </div>
            </div>
          )}

          {tab === 'appointment' && (
            <>
              {loadingAppointments ? (
                <div className="py-12 text-center text-gray-500">Loading booking requests...</div>
              ) : !appointments.length ? (
                <div className="py-12 text-center text-gray-500">No booking requests found for this customer.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse min-w-[760px]">
                    <thead>
                      <tr>
                        {['Date', 'Time', 'Doctor', 'Reason for visit', 'Status', 'Comment', 'Action'].map(header => (
                          <th key={header} className="cm-table-head">
                            {header}
                          </th>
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

          {tab === 'bills' && (
            <>
              {loadingAppointments ? (
                <div className="py-12 text-center text-gray-500">Loading bills...</div>
              ) : !bills.length ? (
                <div className="py-12 text-center text-gray-500">No bills found for this customer.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse min-w-[760px]">
                    <thead>
                      <tr>
                        {['Date', 'Transaction ID', 'Total', 'Paid', 'Payment status', 'Action'].map(header => (
                          <th key={header} className="cm-table-head">
                            {header}
                          </th>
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

        <div className="cm-soft-card p-4 min-h-[620px]">
          <div className="text-center text-teal font-bold text-[30px] mb-4">Pet&apos;s medical record books</div>

          {!pets.length ? (
            <div className="h-full flex items-center justify-center text-gray-500 text-sm">
              No pet records available for this customer.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-[24px] border border-[#d4d7dc] bg-[#f3f3f5] h-[192px] flex flex-col items-center justify-center text-gray-400">
                  <Icon name="plus" size={40} color="#b6b6b6" />
                  <span className="text-xl font-semibold">Add form</span>
                </div>

                {pets.map((pet, index) => {
                  const isSelected = String(selectedPet?.id) === String(pet.id)
                  return (
                    <button
                      key={`${pet.id}-${index}`}
                      className={`rounded-[24px] border p-4 text-left h-[192px] transition-colors ${
                        isSelected
                          ? 'bg-[#e8ddfb] border-[#d5c5f7]'
                          : 'bg-white border-[#d4d7dc] hover:border-teal'
                      }`}
                      onClick={() => {
                        if (isSelected) {
                          setOpenedPet(pet)
                          return
                        }
                        setSelectedPetId(String(pet.id))
                      }}
                    >
                      <div className="text-[12px] text-gray-400 mb-3">
                        Creation date : {formatDate(pet.createdAt)}
                      </div>
                      <div className="text-[44px] leading-none font-semibold text-[#151515] mb-1 max-w-full truncate">
                        {pet.name}
                      </div>
                      <div className="text-[34px] leading-tight text-gray-500 mb-3 truncate">({pet.breed})</div>
                      <div className="text-[15px] text-gray-500 leading-5 line-clamp-2">
                        {pet.description}
                      </div>
                      <div className="mt-2">
                        <Icon
                          name={pet.gender === 'female' ? 'female' : 'male'}
                          size={20}
                          color={pet.gender === 'female' ? '#ff5ca8' : '#43b8ec'}
                        />
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="text-xs text-gray-400 mt-3">
                Click once to select a pet card, click again to open its full medical record screen.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

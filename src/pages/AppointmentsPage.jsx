import { useEffect, useMemo, useState, useRef } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Icon from '../components/Icon'
import { bookingsApi, extractMessage } from '../logic'

const eventColors = {
  confirmed: '#4caf50',
  arrived:   '#4caf50',
  cancelled: '#ff5252',
  rejected:  '#ff5252',
  reschedule:'#ff9800',
  pending:   '#2196f3',
}

const normalizeStatus = status => {
  const lower = String(status || '').toLowerCase()
  if (lower.includes('confirm')) return 'confirmed'
  if (lower.includes('arriv')) return 'arrived'
  if (lower.includes('reject')) return 'rejected'
  if (lower.includes('cancel')) return 'cancelled'
  if (lower.includes('reschedule')) return 'reschedule'
  return 'pending'
}

const toLabel = status => status.charAt(0).toUpperCase() + status.slice(1)

const formatDate = value => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function toBooking(booking = {}, index = 0) {
  return {
    id: booking.id || booking.bookingId || `BKG-${index + 1}`,
    date: booking.date || booking.bookingDate || booking.createdAt,
    time: booking.startTime || booking.time || '',
    pet: booking.petName || booking.pet?.name || 'Unknown pet',
    customer:
      booking.user?.fullName ||
      booking.customer?.fullName ||
      booking.ownerName ||
      booking.customerName ||
      'Unknown customer',
    reason: booking.reason || booking.visitReason || '—',
    status: normalizeStatus(booking.status),
  }
}

function sortBookings(bookings = []) {
  return [...bookings].sort((a, b) => {
    const dateA = new Date(`${a.date || ''}T${a.time || '00:00'}`).getTime()
    const dateB = new Date(`${b.date || ''}T${b.time || '00:00'}`).getTime()
    return dateA - dateB
  })
}

function toCalendarEvents(bookings) {
  return bookings.map(booking => {
    const dateStr = booking.date ? new Date(booking.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    const start = booking.time ? `${dateStr}T${booking.time}` : dateStr
    const status = booking.status

    return {
      id: booking.id,
      title: booking.pet,
      start,
      allDay: !booking.time,
      backgroundColor: eventColors[status] || eventColors.pending,
      borderColor: eventColors[status] || eventColors.pending,
      textColor: '#fff',
      extendedProps: {
        customer: booking.customer,
        reason: booking.reason,
        status,
        time: booking.time,
      },
    }
  })
}

function renderEventContent(eventInfo) {
  return (
    <div className="fc-custom-event">
      <div className="fc-custom-event-title">{eventInfo.event.title}</div>
      <div className="fc-custom-event-customer">{eventInfo.event.extendedProps.customer}</div>
    </div>
  )
}

export default function AppointmentsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const calendarRef = useRef(null)

  const loadBookings = async () => {
    try {
      setLoading(true)
      setError('')
      const vetBookings = await bookingsApi.getVetBookings()
      setBookings(sortBookings(vetBookings.map(toBooking)))
    } catch (err) {
      setError(extractMessage(err?.payload) || err?.message || 'Unable to load booking requests.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBookings()
  }, [])

  const calendarEvents = useMemo(() => toCalendarEvents(bookings), [bookings])

  const stats = useMemo(() => {
    const base = { total: bookings.length, pending: 0, confirmed: 0, cancelled: 0, reschedule: 0 }
    bookings.forEach(booking => {
      if (booking.status === 'confirmed' || booking.status === 'arrived') base.confirmed += 1
      else if (booking.status === 'cancelled' || booking.status === 'rejected') base.cancelled += 1
      else if (booking.status === 'reschedule') base.reschedule += 1
      else base.pending += 1
    })
    return base
  }, [bookings])

  const upcoming = useMemo(() => bookings.slice(0, 8), [bookings])

  const handlePrev = () => {
    const api = calendarRef.current?.getApi()
    api?.prev()
  }

  const handleNext = () => {
    const api = calendarRef.current?.getApi()
    api?.next()
  }

  const handleToday = () => {
    const api = calendarRef.current?.getApi()
    api?.today()
  }

  const handleViewChange = viewName => {
    const api = calendarRef.current?.getApi()
    api?.changeView(viewName)
  }

  return (
    <div className="flex pb-12 flex-col  lg:flex-row gap-5 h-full">
      <div className="flex-1 min-h-[460px] min-w-0 overflow-hidden flex flex-col">
        <div className="bg-white rounded-2xl p-4 md:p-5 shadow-card overflow-auto flex-1">
          {/* Top bar with stats and controls */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Navigation */}
              <div className="flex items-center gap-1">
                <button
                  className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center cursor-pointer text-gray-500 hover:border-teal hover:text-teal transition-colors"
                  onClick={handlePrev}
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-bold text-navy cursor-pointer hover:border-teal hover:text-teal transition-colors"
                  onClick={handleToday}
                >
                  Today
                </button>
                <button
                  className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center cursor-pointer text-gray-500 hover:border-teal hover:text-teal transition-colors"
                  onClick={handleNext}
                >
                  <ChevronRight size={14} />
                </button>
              </div>

              {/* View switcher */}
              <div className="flex bg-gray-100 rounded-full py-1 p-0.5 gap-0.5">
                {[
                  ['timeGridDay', 'Day'],
                  ['timeGridWeek', 'Week'],
                  ['dayGridMonth', 'Month'],
                ].map(([view, label]) => (
                  <button
                    key={view}
                    onClick={() => handleViewChange(view)}
                    className="tab-btn"
                    style={{ padding: '5px 14px', fontSize: 12 }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-4 flex-wrap text-sm text-gray-400">
              <span>Pending: <strong className="text-navy">{stats.pending}</strong></span>
              <span>Confirmed: <strong className="text-navy">{stats.confirmed}</strong></span>
              <span>Cancelled: <strong className="text-navy">{stats.cancelled}</strong></span>
              </div>
          </div>

          {error && (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 text-red-600 px-3 py-2 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-10 text-center text-gray-500">Loading booking requests...</div>
          ) : (
            <div className="fc-vetop-wrapper  " >
              <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="timeGridWeek"
                events={calendarEvents}
                eventContent={renderEventContent}
                headerToolbar={false}
                height="auto"
                slotMinTime="07:00:00"
                slotMaxTime="20:00:00"
                slotDuration="00:30:00"
                allDaySlot={false}
                nowIndicator={true}
                dayMaxEvents={3}
                eventDisplay="block"
                slotLabelFormat={{
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                }}
                dayHeaderFormat={{
                  weekday: 'short',
                  day: 'numeric',
                }}
                editable={false}
                selectable={true}
              />
            </div>
          )}
        </div>
      </div>

      {/* Right sidebar — Booking Requests */}
      <div className="lg:w-[320px] pb-26 flex-shrink-0 flex flex-col gap-3.5 pb-2 overflow-y-auto">
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <div className="font-bold text-sm text-navy">Booking Requests</div>
            <button className="btn btn-outline !px-3 !py-1.5 !text-xs" onClick={loadBookings}>
              Refresh
            </button>
          </div>
          {!upcoming.length ? (
            <div className="text-sm text-gray-500 py-4">No requests found.</div>
          ) : (
            <div className="space-y-2">
              {upcoming.map((booking, index) => (
                <div key={booking.id || index} className="rounded-xl border border-gray-200 p-3 bg-white">
                  <div className="flex justify-between gap-2 mb-1">
                    <div className="text-xs font-semibold text-teal">{formatDate(booking.date)}</div>
                    <span className={`status-badge ${booking.status === 'pending' ? 'badge-new' : booking.status === 'reschedule' ? 'badge-reschedule' : booking.status === 'cancelled' || booking.status === 'rejected' ? 'badge-cancelled' : 'badge-arrived'}`}>
                      {toLabel(booking.status)}
                    </span>
                  </div>
                  <div className="text-base font-extrabold text-navy">{booking.time || '—'}</div>
                  <div className="text-sm text-gray-700">{booking.pet}</div>
                  <div className="text-xs text-gray-500">{booking.customer}</div>
                  <div className="text-xs text-gray-500 mt-1 line-clamp-2">{booking.reason}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

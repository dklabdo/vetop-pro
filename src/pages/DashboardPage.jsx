import { useEffect, useMemo, useState } from 'react'
import Icon from '../components/Icon'
import { bookingsApi, extractMessage, veterinairesApi } from '../logic'

const StatCard = ({ label, value, subtitle, teal = false }) => (
  <div className={`rounded-2xl p-[18px] shadow-card ${teal ? 'bg-teal text-white' : 'bg-white'}`}>
    <div className={`text-sm font-semibold ${teal ? 'text-white/80' : 'text-gray-500'}`}>{label}</div>
    <div className={`text-2xl font-extrabold mt-1 ${teal ? 'text-white' : 'text-navy'}`}>{value}</div>
    {subtitle && <div className={`text-xs mt-1 ${teal ? 'text-white/75' : 'text-gray-400'}`}>{subtitle}</div>}
  </div>
)

const formatMoney = value => {
  const num = Number(value)
  if (Number.isNaN(num)) return value || '—'
  return `${new Intl.NumberFormat('en-US').format(num)} DZD`
}

function normalizeStatus(status) {
  const lower = String(status || '').toLowerCase()
  if (lower.includes('confirm') || lower.includes('arriv')) return 'confirmed'
  if (lower.includes('cancel') || lower.includes('reject')) return 'cancelled'
  if (lower.includes('reschedule')) return 'reschedule'
  return 'pending'
}

function toBooking(booking = {}, index = 0) {
  return {
    id: booking.id || booking.bookingId || `BKG-${index + 1}`,
    date: booking.date || booking.bookingDate || booking.createdAt,
    time: booking.startTime || booking.time || '',
    petName: booking.petName || booking.pet?.name || 'Unknown pet',
    ownerName:
      booking.user?.fullName ||
      booking.customer?.fullName ||
      booking.ownerName ||
      booking.customerName ||
      'Unknown customer',
    reason: booking.reason || booking.visitReason || '—',
    status: normalizeStatus(booking.status),
  }
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB')
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dashboardStats, setDashboardStats] = useState({})
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        setLoading(true)
        setError('')

        const [statsResult, bookingsResult] = await Promise.allSettled([
          veterinairesApi.getDashboardStats(),
          bookingsApi.getVetBookings(),
        ])

        if (!active) return

        if (statsResult.status === 'fulfilled') {
          setDashboardStats(statsResult.value || {})
        }
        if (bookingsResult.status === 'fulfilled') {
          const normalized = (Array.isArray(bookingsResult.value) ? bookingsResult.value : []).map(toBooking)
          setBookings(normalized)
        }

        if (statsResult.status === 'rejected' && bookingsResult.status === 'rejected') {
          throw statsResult.reason || bookingsResult.reason
        }
      } catch (err) {
        if (!active) return
        setError(extractMessage(err?.payload) || err?.message || 'Unable to load dashboard data.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const requestSummary = useMemo(() => {
    const summary = { pending: 0, confirmed: 0, cancelled: 0, reschedule: 0, total: bookings.length }
    bookings.forEach(booking => {
      if (booking.status === 'confirmed') summary.confirmed += 1
      else if (booking.status === 'cancelled') summary.cancelled += 1
      else if (booking.status === 'reschedule') summary.reschedule += 1
      else summary.pending += 1
    })
    return summary
  }, [bookings])

  const latestRequests = useMemo(() => {
    return [...bookings]
      .sort((a, b) => {
        const aDate = new Date(`${a.date || ''}T${a.time || '00:00'}`).getTime()
        const bDate = new Date(`${b.date || ''}T${b.time || '00:00'}`).getTime()
        return bDate - aDate
      })
      .slice(0, 7)
  }, [bookings])

  const totalRevenue =
    dashboardStats?.revenue ??
    dashboardStats?.totalRevenue ??
    dashboardStats?.stats?.revenue ??
    dashboardStats?.stats?.totalRevenue ??
    0

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-600 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        <StatCard
          label="Total Booking Requests"
          value={loading ? '...' : requestSummary.total}
          subtitle="From mobile app users"
          teal
        />
        <StatCard label="Pending Requests" value={loading ? '...' : requestSummary.pending} />
        <StatCard label="Confirmed" value={loading ? '...' : requestSummary.confirmed} />
        <StatCard label="Cancelled" value={loading ? '...' : requestSummary.cancelled} />
        <StatCard label="Revenue" value={loading ? '...' : formatMoney(totalRevenue)} subtitle="Clinic dashboard" />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <div className="text-lg font-extrabold text-navy">Latest Booking Requests</div>
            <div className="text-xs text-gray-500">Live consultation stream for veterinarian dashboard</div>
          </div>
          <button className="btn btn-outline !px-3 !py-1.5 !text-xs">
            <Icon name="calendar" size={13} />
            Calendar view available in Appointments
          </button>
        </div>

        {loading ? (
          <div className="py-8 text-center text-gray-500">Loading latest requests...</div>
        ) : !latestRequests.length ? (
          <div className="py-8 text-center text-gray-500">No booking requests available.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {['Date', 'Time', 'Customer', 'Pet', 'Reason', 'Status'].map(header => (
                    <th key={header} className="text-left text-sm font-bold text-navy px-3 py-2.5 border-b-2 border-gray-200 whitespace-nowrap">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {latestRequests.map((booking, index) => (
                  <tr key={booking.id || index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 text-sm border-b border-gray-100 whitespace-nowrap">{formatDate(booking.date)}</td>
                    <td className="px-3 py-3 text-sm font-semibold border-b border-gray-100">{booking.time || '—'}</td>
                    <td className="px-3 py-3 text-sm border-b border-gray-100">{booking.ownerName}</td>
                    <td className="px-3 py-3 text-sm border-b border-gray-100">{booking.petName}</td>
                    <td className="px-3 py-3 text-sm border-b border-gray-100">{booking.reason}</td>
                    <td className="px-3 py-3 border-b border-gray-100">
                      <span className={`status-badge ${booking.status === 'pending' ? 'badge-new' : booking.status === 'reschedule' ? 'badge-reschedule' : booking.status === 'cancelled' ? 'badge-cancelled' : 'badge-arrived'}`}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}


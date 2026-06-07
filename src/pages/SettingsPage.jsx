import { useState } from 'react'
import { LogOut } from 'lucide-react'
import Icon from '../components/Icon'
import {
  authApi,
  extractMessage,
  validateForgotPassword,
  validateResetPassword,
} from '../logic'

export default function SettingsPage({ session, onLogout }) {
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [forgotErrors, setForgotErrors] = useState({})
  const [resetErrors, setResetErrors] = useState({})

  const [forgotForm, setForgotForm] = useState({ email: '' })
  const [resetForm, setResetForm] = useState({ token: '', newPassword: '' })

  const rawEmail = session?.user?.email || 'petty@128'
  const compactEmail = rawEmail.includes('@') ? rawEmail : `${rawEmail}@vetop.app`
  const profileName = compactEmail.split('@')[0]
  const role = session?.user?.role || 'Manager'
  const initials = profileName.slice(0, 2).toUpperCase()

  const resetFeedback = () => {
    setMessage('')
    setError('')
  }

  const submitForgot = async () => {
    const validation = validateForgotPassword(forgotForm)
    setForgotErrors(validation)
    if (Object.keys(validation).length) return

    try {
      setLoading(true)
      resetFeedback()
      await authApi.forgotPassword(forgotForm.email)
      setMessage('If the account exists, a reset email/token has been sent.')
    } catch (err) {
      setError(extractMessage(err?.payload) || err?.message || 'Unable to process forgot-password request.')
    } finally {
      setLoading(false)
    }
  }

  const submitReset = async () => {
    const validation = validateResetPassword(resetForm)
    setResetErrors(validation)
    if (Object.keys(validation).length) return

    try {
      setLoading(true)
      resetFeedback()
      await authApi.resetPassword(resetForm)
      setMessage('Password has been reset successfully.')
      setResetForm({ token: '', newPassword: '' })
    } catch (err) {
      setError(extractMessage(err?.payload) || err?.message || 'Unable to reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      {/* Profile header */}
      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#f0c987] to-[#b5742f] flex items-center justify-center text-white font-bold text-lg shadow-card">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-lg font-bold text-[#312263] truncate">{profileName}@128</div>
          <div className="text-sm text-gray-500 font-semibold">{String(role).charAt(0).toUpperCase() + String(role).slice(1)}</div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://vetop.space/"
            target="_blank"
            className="w-11 h-11 bg-white rounded-full flex items-center justify-center cursor-pointer shadow-card text-gray-500 border-none hover:text-teal transition-colors"
          >
            <Icon name="help" size={18} />
          </a>
          {onLogout && (
            <button
              className="w-11 h-11 bg-white rounded-full flex items-center justify-center cursor-pointer shadow-card text-gray-500 border-none hover:text-red-500 transition-colors"
              onClick={onLogout}
              title="Logout"
            >
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          ['profile', 'Profile'],
          ['security', 'Security'],
        ].map(([id, label]) => (
          <button
            key={id}
            className={`tab-btn ${activeTab === id ? 'active' : ''}`}
            style={{ padding: '8px 16px' }}
            onClick={() => setActiveTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-500 mb-3">{error}</p>}
      {message && <p className="text-sm text-green-600 mb-3">{message}</p>}

      {activeTab === 'profile' && (
        <div className="space-y-4 max-w-2xl">
          <div className="border border-gray-200 rounded-xl p-5">
            <div className="font-bold text-sm text-navy mb-3">Account Information</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Email</label>
                <div className="modal-input bg-gray-50 cursor-default">{compactEmail}</div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Role</label>
                <div className="modal-input bg-gray-50 cursor-default">{String(role).charAt(0).toUpperCase() + String(role).slice(1)}</div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            {onLogout && (
              <button
                className="btn flex items-center gap-2 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors"
                onClick={onLogout}
              >
                <LogOut size={15} />
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="border border-gray-200 rounded-xl p-4">
            <div className="font-bold text-sm text-navy mb-2">Forgot Password</div>
            <input className="modal-input mb-2" placeholder="Email" value={forgotForm.email} onChange={e => setForgotForm({ email: e.target.value })} />
            {forgotErrors.email && <p className="text-xs text-red-500 mb-2">{forgotErrors.email}</p>}
            <button className="btn btn-outline" onClick={submitForgot} disabled={loading}>
              Send reset request
            </button>
          </div>

          <div className="border border-gray-200 rounded-xl p-4">
            <div className="font-bold text-sm text-navy mb-2">Reset Password</div>
            <input className="modal-input mb-2" placeholder="Reset token" value={resetForm.token} onChange={e => setResetForm(prev => ({ ...prev, token: e.target.value }))} />
            {resetErrors.token && <p className="text-xs text-red-500 mb-2">{resetErrors.token}</p>}
            <input className="modal-input mb-2" type="password" placeholder="New password" value={resetForm.newPassword} onChange={e => setResetForm(prev => ({ ...prev, newPassword: e.target.value }))} />
            {resetErrors.newPassword && <p className="text-xs text-red-500 mb-2">{resetErrors.newPassword}</p>}
            <button className="btn btn-outline" onClick={submitReset} disabled={loading}>
              Reset password
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

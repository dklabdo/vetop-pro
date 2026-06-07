import { useMemo, useState } from 'react'
import Icon from '../components/Icon'
import MapLocationPicker from '../components/MapLocationPicker'
import { extractMessage, validateVetProfile, veterinairesApi } from '../logic'

function parseStaffMembers(text, roleKey) {
  return String(text || '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const [name, roleOrSpecialty] = line.split(':').map(item => item.trim())
      if (roleKey === 'specialty') return { name, specialty: roleOrSpecialty || 'General' }
      return { name, role: roleOrSpecialty || 'Assistant' }
    })
}

export default function VetOnboardingPage({ onComplete, onLogout, initialMessage = '' }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(initialMessage || '')
  const [fieldErrors, setFieldErrors] = useState({})
  const [form, setForm] = useState({
    clinicName: '',
    licenseNumber: '',
    clinicAddress: '',
    phone: '',
    bio: '',
    yearsOfExperience: '',
    consultationFee: '',
    doctorsInput: '',
    assistantsInput: '',
    latitude: '',
    longitude: '',
    isCompleted: true,
  })

  const setField = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const steps = useMemo(
    () => [
      {
        title: 'Clinic Basics',
        desc: 'Fill your clinic identity and contact information.',
      },
      {
        title: 'Team',
        desc: 'Optionally list doctors and assistants for records.',
      },
      {
        title: 'Location',
        desc: 'Pick clinic location directly on the map.',
      },
    ],
    []
  )

  const submitProfile = async () => {
    const validation = validateVetProfile(form)
    if (!form.latitude || !form.longitude) {
      validation.location = 'Please select your clinic location on the map.'
    }

    setFieldErrors(validation)
    if (Object.keys(validation).length) return

    try {
      setLoading(true)
      setError('')
      await veterinairesApi.updateVetProfile({
        ...form,
        doctors: parseStaffMembers(form.doctorsInput, 'specialty'),
        assistants: parseStaffMembers(form.assistantsInput, 'role'),
      })
      onComplete?.()
    } catch (err) {
      setError(extractMessage(err?.payload) || err?.message || 'Unable to save clinic profile.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-teal-light p-4 md:p-8 overflow-auto">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-card overflow-hidden">
        <div className="bg-gradient-to-r from-teal to-[#169e86] text-white px-6 md:px-8 py-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Complete Your Clinic Setup</h1>
              <p className="text-white/90 text-sm mt-2 max-w-2xl">
                Your vet account is active, but you need to finish your clinic profile before accessing the dashboard.
              </p>
            </div>
            <button className="btn btn-outline !border-white/60 !text-white hover:!bg-white/10" onClick={onLogout}>
              Logout
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-4">
            {steps.map((step, index) => (
              <div key={step.title} className="rounded-xl bg-white/10 px-3 py-2">
                <div className="text-xs font-bold uppercase tracking-wider">Step {index + 1}</div>
                <div className="text-sm font-semibold">{step.title}</div>
                <div className="text-xs text-white/80">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 md:p-8">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-600 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Clinic Name *</label>
              <input className="modal-input" value={form.clinicName} onChange={e => setField('clinicName', e.target.value)} placeholder="Happy Paws Veterinary Clinic" />
              {fieldErrors.clinicName && <p className="text-xs text-red-500 mt-1">{fieldErrors.clinicName}</p>}
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">License Number *</label>
              <input className="modal-input" value={form.licenseNumber} onChange={e => setField('licenseNumber', e.target.value)} placeholder="VET-12345" />
              {fieldErrors.licenseNumber && <p className="text-xs text-red-500 mt-1">{fieldErrors.licenseNumber}</p>}
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">Phone *</label>
              <input className="modal-input" value={form.phone} onChange={e => setField('phone', e.target.value)} placeholder="+213 7 92 07 29 01" />
              {fieldErrors.phone && <p className="text-xs text-red-500 mt-1">{fieldErrors.phone}</p>}
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">Consultation Fee</label>
              <input className="modal-input" value={form.consultationFee} onChange={e => setField('consultationFee', e.target.value)} placeholder="3500" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs text-gray-500 mb-1">Clinic Address</label>
              <input className="modal-input" value={form.clinicAddress} onChange={e => setField('clinicAddress', e.target.value)} placeholder="Street, city, area" />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">Years of Experience</label>
              <input className="modal-input" type="number" min={0} value={form.yearsOfExperience} onChange={e => setField('yearsOfExperience', e.target.value)} placeholder="5" />
            </div>

            <div className="flex items-center gap-2 mt-5">
              <Icon name="check" size={14} color="#1db89a" />
              <span className="text-sm text-gray-600">Your profile will be marked as completed after this step.</span>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs text-gray-500 mb-1">Bio</label>
              <textarea className="modal-input w-full" rows={3} value={form.bio} onChange={e => setField('bio', e.target.value)} placeholder="Describe your clinic, specialties, and services." />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">Doctors (one per line: `Name:Specialty`)</label>
              <textarea className="modal-input w-full" rows={4} value={form.doctorsInput} onChange={e => setField('doctorsInput', e.target.value)} placeholder={'Dr. Amina Bouzid:Chirurgie\nDr. Karim Mansour:Dermatologie'} />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">Assistants (one per line: `Name:Role`)</label>
              <textarea className="modal-input w-full" rows={4} value={form.assistantsInput} onChange={e => setField('assistantsInput', e.target.value)} placeholder={'Sara Benali:Infirmiere\nYacine Touati:Receptionniste'} />
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-base font-bold text-navy mb-2">Clinic Location *</h2>
            <p className="text-sm text-gray-500 mb-3">
              Click directly on the map or search an address. Coordinates are filled automatically.
            </p>

            <MapLocationPicker
              latitude={form.latitude}
              longitude={form.longitude}
              onChange={(lat, lng) => {
                setField('latitude', lat)
                setField('longitude', lng)
              }}
            />
            {fieldErrors.location && <p className="text-xs text-red-500 mt-2">{fieldErrors.location}</p>}
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Latitude</label>
              <input className="modal-input bg-gray-50" readOnly value={form.latitude === '' ? '' : Number(form.latitude).toFixed(6)} />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Longitude</label>
              <input className="modal-input bg-gray-50" readOnly value={form.longitude === '' ? '' : Number(form.longitude).toFixed(6)} />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button className="btn btn-teal !px-6 !py-3" onClick={submitProfile} disabled={loading}>
              {loading ? 'Saving clinic profile...' : 'Finish Setup & Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


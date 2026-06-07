import { useMemo, useState } from 'react'
import Icon from '../components/Icon'
import { validatePet, validateRegister } from '../logic'

function ModalOverlay({ onClose, children }) {
  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl p-7 w-full max-w-[560px] max-h-[90vh] overflow-y-auto shadow-[0_20px_60px_rgba(0,0,0,.2)]">
        {children}
      </div>
    </div>
  )
}

const LabeledInput = ({ label, error, type = 'text', children, ...props }) => (
  <div className="mb-3">
    <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">{label}</label>
    {type === 'textarea' ? (
      <textarea className="modal-input w-full" rows={3} style={{ resize: 'vertical' }} {...props} />
    ) : type === 'select' ? (
      <select className="modal-input w-full" {...props}>
        {children}
      </select>
    ) : (
      <input className="modal-input w-full" type={type} {...props} />
    )}
    {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
  </div>
)

export function AddCustomerModal({ onClose, onSubmit, loading = false, error = '' }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    InterestedInAnimals: '',
    PreferedSpecies: '',
    AgeRange: '',
    Radius: '',
    role: 'user',
  })
  const [fieldErrors, setFieldErrors] = useState({})

  const canSubmit = useMemo(
    () => !loading && form.fullName && form.email && form.password && form.phoneNumber,
    [form, loading]
  )

  const setField = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = async () => {
    const errors = validateRegister(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length) return
    const ok = await onSubmit?.(form)
    if (ok) onClose()
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-extrabold text-navy">Add New Customer</h3>
        <button onClick={onClose} className="bg-transparent border-none cursor-pointer p-1">
          <Icon name="x" size={20} />
        </button>
      </div>

      {error && <p className="text-sm text-red-500 mb-3">{error}</p>}

      <LabeledInput
        label="Owner Name *"
        placeholder="Full name"
        value={form.fullName}
        onChange={e => setField('fullName', e.target.value)}
        error={fieldErrors.fullName}
      />
      <LabeledInput
        label="Email *"
        placeholder="owner@email.com"
        value={form.email}
        onChange={e => setField('email', e.target.value)}
        error={fieldErrors.email}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <LabeledInput
          label="Phone Number *"
          placeholder="+1 555 555 5555"
          value={form.phoneNumber}
          onChange={e => setField('phoneNumber', e.target.value)}
          error={fieldErrors.phoneNumber}
        />
        <LabeledInput
          label="Initial Password *"
          type="password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={e => setField('password', e.target.value)}
          error={fieldErrors.password}
        />
      </div>

      <LabeledInput
        label="Account Type *"
        type="select"
        value={form.role}
        onChange={e => setField('role', e.target.value)}
        error={fieldErrors.role}
      >
        <option value="user">Client (User)</option>
        <option value="admin">Admin</option>
        <option value="vet">Veterinarian (Vet)</option>
        <option value="store">Seller (Store)</option>
      </LabeledInput>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <LabeledInput
          label="Interested In Animals"
          placeholder="e.g. Vaccination and checkups"
          value={form.InterestedInAnimals}
          onChange={e => setField('InterestedInAnimals', e.target.value)}
        />
        <LabeledInput
          label="Preferred Species"
          placeholder="dog, cat, bird..."
          value={form.PreferedSpecies}
          onChange={e => setField('PreferedSpecies', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <LabeledInput
          label="Age Range"
          placeholder="puppy, adult..."
          value={form.AgeRange}
          onChange={e => setField('AgeRange', e.target.value)}
        />
        <LabeledInput
          label="Radius (km)"
          type="number"
          min={0}
          value={form.Radius}
          onChange={e => setField('Radius', e.target.value)}
        />
      </div>

      <div className="flex gap-3 mt-4">
        <button className="btn btn-outline flex-1" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button className="btn btn-teal flex-1 justify-center" onClick={handleSubmit} disabled={!canSubmit}>
          {loading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </ModalOverlay>
  )
}

export function PetModal({ pet, onClose, onSubmit, loading = false, error = '' }) {
  const [form, setForm] = useState({
    name: pet?.name || '',
    species: pet?.species || '',
    breed: pet?.breed || '',
    gender: pet?.gender || '',
    color: pet?.color || '',
    age: pet?.age ?? '',
    description: pet?.description || '',
    isNeutered: Boolean(pet?.isNeutered),
    isVaccinated: Boolean(pet?.isVaccinated),
  })
  const [fieldErrors, setFieldErrors] = useState({})

  const setField = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = async () => {
    const errors = validatePet(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length) return
    const ok = await onSubmit?.(form)
    if (ok) onClose()
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-extrabold text-navy">{pet ? 'Update Pet' : 'Create Pet'}</h3>
        <button onClick={onClose} className="bg-transparent border-none cursor-pointer p-1">
          <Icon name="x" size={20} />
        </button>
      </div>

      {error && <p className="text-sm text-red-500 mb-3">{error}</p>}

      <LabeledInput
        label="Pet Name *"
        value={form.name}
        onChange={e => setField('name', e.target.value)}
        error={fieldErrors.name}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <LabeledInput
          label="Species *"
          value={form.species}
          onChange={e => setField('species', e.target.value)}
          error={fieldErrors.species}
        />
        <LabeledInput
          label="Breed"
          value={form.breed}
          onChange={e => setField('breed', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <LabeledInput
          label="Gender *"
          type="select"
          value={form.gender}
          onChange={e => setField('gender', e.target.value)}
          error={fieldErrors.gender}
        >
          <option value="">Select gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </LabeledInput>
        <LabeledInput
          label="Age *"
          type="number"
          min={0}
          value={form.age}
          onChange={e => setField('age', e.target.value)}
          error={fieldErrors.age}
        />
        <LabeledInput
          label="Color"
          value={form.color}
          onChange={e => setField('color', e.target.value)}
        />
      </div>

      <LabeledInput
        label="Description"
        type="textarea"
        value={form.description}
        onChange={e => setField('description', e.target.value)}
      />

      <div className="flex flex-wrap gap-4 mb-4 mt-1">
        <label className="inline-flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={form.isVaccinated}
            onChange={e => setField('isVaccinated', e.target.checked)}
            className="accent-teal"
          />
          Vaccinated
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={form.isNeutered}
            onChange={e => setField('isNeutered', e.target.checked)}
            className="accent-teal"
          />
          Neutered
        </label>
      </div>

      <div className="flex gap-3 mt-3">
        <button className="btn btn-outline flex-1" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button className="btn btn-teal flex-1 justify-center" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </ModalOverlay>
  )
}

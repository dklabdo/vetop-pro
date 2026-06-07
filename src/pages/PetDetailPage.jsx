import { useEffect, useMemo, useState } from 'react'
import Icon from '../components/Icon'
import { PetModal } from '../components/Modals'
import { extractMessage, medicalRecordsApi, petsApi, validateMedicalRecord } from '../logic'

const formatDate = value => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB')
}

function normalizeRecord(record = {}) {
  return {
    id: record.id || record.recordId || '',
    createdAt: record.createdAt || record.date || new Date().toISOString(),
    visitReason: record.visitReason || record.reason || '—',
    observations: record.observations || record.symptoms || '—',
    doctorName: record.doctorName || record.veterinarian || '—',
    assistantName: record.assistantName || '—',
    followUp: record.followUp || record.recommendation || '',
    examinationMeta: record.examinationMeta || {},
  }
}

function InfoLine({ label, value }) {
  return (
    <div className="flex gap-2 mb-2">
      <div className="text-sm font-bold text-[#372176] min-w-[86px]">{label}</div>
      <div className="text-sm text-gray-700 leading-snug">{value}</div>
    </div>
  )
}

export default function PetDetailPage({ pet, onBack, onDeleted }) {
  const [tab, setTab] = useState('exam')
  const [records, setRecords] = useState([])
  const [loadingRecords, setLoadingRecords] = useState(true)
  const [recordsError, setRecordsError] = useState('')
  const [showRecordForm, setShowRecordForm] = useState(false)
  const [showEditPetModal, setShowEditPetModal] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState('')
  const [recordErrors, setRecordErrors] = useState({})
  const [recordForm, setRecordForm] = useState({
    bookingId: '',
    petId: pet?.id || pet?.petId || '',
    visitReason: '',
    observations: '',
    doctorName: '',
    assistantName: '',
    followUp: '',
    weight: '',
    temperature: '',
    heartRate: '',
    diagnosis: '',
  })

  useEffect(() => {
    setRecordForm(prev => ({ ...prev, petId: pet?.id || pet?.petId || '' }))
  }, [pet])

  useEffect(() => {
    let active = true

    const loadRecords = async () => {
      const rawPetId = pet?.id || pet?.petId
      const numericPetId = Number(rawPetId)
      if (!rawPetId || Number.isNaN(numericPetId)) {
        setLoadingRecords(false)
        setRecords([])
        setRecordsError('')
        return
      }

      try {
        setLoadingRecords(true)
        setRecordsError('')
        const data = await medicalRecordsApi.getMedicalRecordsForPet(numericPetId)
        if (!active) return
        setRecords((Array.isArray(data) ? data : []).map(normalizeRecord))
      } catch (error) {
        if (!active) return
        setRecordsError(extractMessage(error?.payload) || error?.message || 'Unable to load medical records.')
      } finally {
        if (active) setLoadingRecords(false)
      }
    }

    loadRecords()
    return () => {
      active = false
    }
  }, [pet])

  const latestMeta = records[0]?.examinationMeta || {}
  const infoRows = useMemo(
    () => [
      ['Name :', pet?.name || 'Bam boo'],
      ['Species :', pet?.species || 'Dog'],
      ['Breed :', pet?.breed || 'Beagle'],
      ['Gender :', pet?.gender || 'Female'],
      ['Age :', pet?.age !== undefined ? String(pet.age) : '18 months'],
      ['Weight :', pet?.weight || latestMeta?.weight || '8kg'],
      ['Describe :', pet?.color ? `${pet?.color} hair, gentle temperament` : 'White hair, orange dropping ears, black back'],
      ['Comment :', pet?.description || 'Despite of her cute interface, becareful when touch her, she bite painfully.'],
    ],
    [pet, latestMeta]
  )

  const setRecordField = (key, value) => setRecordForm(prev => ({ ...prev, [key]: value }))

  const submitMedicalRecord = async () => {
    const validation = validateMedicalRecord(recordForm)
    setRecordErrors(validation)
    if (Object.keys(validation).length) return

    const numericPetId = Number(recordForm.petId)
    if (Number.isNaN(numericPetId)) {
      setActionError('Cannot create a medical record because this pet has no numeric ID.')
      return
    }

    try {
      setActionLoading(true)
      setActionError('')
      const created = await medicalRecordsApi.postMedicalRecord({
        bookingId: recordForm.bookingId,
        petId: numericPetId,
        visitReason: recordForm.visitReason,
        observations: recordForm.observations,
        doctorName: recordForm.doctorName,
        assistantName: recordForm.assistantName,
        followUp: recordForm.followUp,
        examinationMeta: {
          weight: recordForm.weight,
          temperature: recordForm.temperature,
          heartRate: recordForm.heartRate,
          diagnosis: recordForm.diagnosis,
        },
      })
      setRecords(prev => [normalizeRecord(created), ...prev])
      setShowRecordForm(false)
      setRecordForm(prev => ({
        ...prev,
        bookingId: '',
        visitReason: '',
        observations: '',
        doctorName: '',
        assistantName: '',
        followUp: '',
        weight: '',
        temperature: '',
        heartRate: '',
        diagnosis: '',
      }))
    } catch (error) {
      setActionError(extractMessage(error?.payload) || error?.message || 'Unable to submit medical record.')
    } finally {
      setActionLoading(false)
    }
  }

  const updatePet = async values => {
    const rawPetId = pet?.id || pet?.petId
    const numericPetId = Number(rawPetId)
    if (!rawPetId || Number.isNaN(numericPetId)) {
      setActionError('This pet cannot be updated because no numeric pet ID is available.')
      return false
    }

    try {
      setActionLoading(true)
      setActionError('')
      await petsApi.updatePet(numericPetId, values)
      setShowEditPetModal(false)
      return true
    } catch (error) {
      setActionError(extractMessage(error?.payload) || error?.message || 'Unable to update pet.')
      return false
    } finally {
      setActionLoading(false)
    }
  }

  const removePet = async () => {
    const rawPetId = pet?.id || pet?.petId
    const numericPetId = Number(rawPetId)
    if (!rawPetId || Number.isNaN(numericPetId)) {
      setActionError('This pet cannot be deleted because no numeric pet ID is available.')
      return
    }

    const confirmed = window.confirm('Delete this pet permanently?')
    if (!confirmed) return

    try {
      setActionLoading(true)
      setActionError('')
      await petsApi.deletePet(numericPetId)
      onDeleted?.()
    } catch (error) {
      setActionError(extractMessage(error?.payload) || error?.message || 'Unable to delete pet.')
    } finally {
      setActionLoading(false)
    }
  }

  const exportAllRecords = () => {
    const fileName = `${String(pet?.name || 'pet').replace(/\s+/g, '-').toLowerCase()}-medical-records.json`
    const payload = JSON.stringify(records, null, 2)
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = fileName
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-4">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-[15px] text-gray-700">
          <button
            className="border-none bg-transparent cursor-pointer text-[#1c1c1c] p-1 rounded-md hover:bg-black/5"
            onClick={onBack}
          >
            <Icon name="arrow_left" size={20} />
          </button>
          <span className="font-semibold">Customers management</span>
          <span className="text-gray-400">/</span>
          <span className="font-semibold">{pet?.ownerName || 'Customer'}</span>
          <span className="text-gray-400">/</span>
          <span className="font-semibold">{pet?.name || 'Pet'}</span>
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <h1 className="text-[44px] font-extrabold text-[#2d186f] tracking-tight">{pet?.name || 'Bam boo'}</h1>
            <Icon
              name={String(pet?.gender || '').toLowerCase() === 'female' ? 'female' : 'male'}
              size={20}
              color={String(pet?.gender || '').toLowerCase() === 'female' ? '#ff5ca8' : '#43b8ec'}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {[['exam', 'Examination & Treatment'], ['history', 'Medical history']].map(([id, label]) => (
              <button
                key={id}
                className={`cm-action-pill ${tab === id ? 'active' : ''}`}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {actionError && (
          <div className="rounded-xl border border-red-200 bg-red-50 text-red-600 px-4 py-3 text-sm">
            {actionError}
          </div>
        )}

        <div className="cm-soft-card p-5 min-h-[620px]">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[28px] font-bold text-[#212121]">Medical records</div>
            {tab === 'exam' && (
              <button
                className="cm-action-pill active"
                onClick={() => setShowRecordForm(prev => !prev)}
                disabled={actionLoading}
              >
                <Icon name="plus" size={15} />
                {showRecordForm ? 'Close' : 'Add record'}
              </button>
            )}
          </div>

          {tab === 'exam' && (
            <>
              {showRecordForm && (
                <div className="rounded-2xl border border-[#dbe3e8] p-4 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Booking ID</label>
                      <input
                        className="modal-input"
                        value={recordForm.bookingId}
                        onChange={event => setRecordField('bookingId', event.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Pet ID *</label>
                      <input
                        className="modal-input"
                        value={recordForm.petId}
                        onChange={event => setRecordField('petId', event.target.value)}
                      />
                      {recordErrors.petId && <p className="text-xs text-red-500 mt-1">{recordErrors.petId}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Reason for visit *</label>
                      <input
                        className="modal-input"
                        value={recordForm.visitReason}
                        onChange={event => setRecordField('visitReason', event.target.value)}
                      />
                      {recordErrors.visitReason && <p className="text-xs text-red-500 mt-1">{recordErrors.visitReason}</p>}
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Symptoms observed *</label>
                      <input
                        className="modal-input"
                        value={recordForm.observations}
                        onChange={event => setRecordField('observations', event.target.value)}
                      />
                      {recordErrors.observations && <p className="text-xs text-red-500 mt-1">{recordErrors.observations}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Veterinarian</label>
                      <input
                        className="modal-input"
                        value={recordForm.doctorName}
                        onChange={event => setRecordField('doctorName', event.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Assistant</label>
                      <input
                        className="modal-input"
                        value={recordForm.assistantName}
                        onChange={event => setRecordField('assistantName', event.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                    <input className="modal-input" placeholder="Weight" value={recordForm.weight} onChange={event => setRecordField('weight', event.target.value)} />
                    <input className="modal-input" placeholder="Temp" value={recordForm.temperature} onChange={event => setRecordField('temperature', event.target.value)} />
                    <input className="modal-input" placeholder="Heart rate" value={recordForm.heartRate} onChange={event => setRecordField('heartRate', event.target.value)} />
                    <input className="modal-input" placeholder="Diagnosis" value={recordForm.diagnosis} onChange={event => setRecordField('diagnosis', event.target.value)} />
                  </div>

                  <div className="mb-3">
                    <label className="block text-xs text-gray-500 mb-1">Follow up</label>
                    <textarea
                      className="modal-input w-full"
                      rows={3}
                      value={recordForm.followUp}
                      onChange={event => setRecordField('followUp', event.target.value)}
                    />
                  </div>

                  <div className="flex justify-end">
                    <button className="cm-action-pill active" onClick={submitMedicalRecord} disabled={actionLoading}>
                      {actionLoading ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              )}

              {recordsError && (
                <div className="mb-3 rounded-lg border border-red-200 bg-red-50 text-red-600 px-3 py-2 text-sm">
                  {recordsError}
                </div>
              )}

              {loadingRecords ? (
                <div className="py-14 text-center text-gray-500">Loading medical records...</div>
              ) : !records.length ? (
                <div className="h-[420px] flex flex-col items-center justify-center text-gray-400">
                  <Icon name="record" size={96} color="#505050" />
                  <div className="text-[22px] mt-3 text-gray-500 font-semibold">
                    This pet has no medical record yet
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {records.map((record, index) => (
                    <div key={record.id || index} className="rounded-2xl border border-[#dbe3e8] bg-[#f7f8fa] p-3">
                      <div className="flex items-center justify-between mb-3 text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          <Icon name="check" size={14} color="#8d8d8d" />
                          Creation date: {formatDate(record.createdAt)}
                        </div>
                        <div className="flex items-center gap-1">
                          <button className="op-btn text-gray-400">
                            <Icon name="edit" size={14} />
                          </button>
                          <button className="op-btn text-gray-300">
                            <Icon name="trash" size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <div className="text-xs font-bold text-[#2d186f] mb-1">Reason for visit :</div>
                          <div className="text-sm text-gray-700">{record.visitReason}</div>
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#2d186f] mb-1">Symptoms Observed</div>
                          <div className="text-sm text-gray-700">{record.observations}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="text-sm text-gray-700">
                          <span className="font-semibold text-[#2d186f]">Veterinarian:</span> {record.doctorName}
                        </div>
                        <div className="text-sm text-gray-700">
                          <span className="font-semibold text-[#2d186f]">Assistant:</span> {record.assistantName || '—'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'history' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {records.map((record, index) => (
                <div key={record.id || index} className="flex flex-col items-start">
                  <div className="w-full h-[170px] rounded-[22px] border border-[#cfd6dc] bg-[#f1f3f5] overflow-hidden flex items-center justify-center">
                    <Icon name="record" size={62} color="#999999" />
                  </div>
                  <div className="text-sm text-gray-600 mt-2">Medical history</div>
                  <div className="text-xs text-gray-400">{formatDate(record.createdAt)}</div>
                </div>
              ))}

              <button className="w-full h-[170px] rounded-[22px] border border-[#cfd6dc] bg-[#f3f3f5] flex flex-col items-center justify-center text-gray-400">
                <Icon name="plus" size={38} color="#b6b6b6" />
                <span className="text-lg font-semibold mt-2">Add file</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="cm-soft-card p-4">
        <div className="rounded-[24px] overflow-hidden mb-4 h-[182px] bg-gradient-to-br from-[#cfdde5] to-[#a5c4cf] flex items-center justify-center">
          <Icon name="paw" size={72} color="#ffffff" />
        </div>
        <div className="text-xs text-gray-400 mb-4">
          File ID : {pet?.fileId || pet?.id || pet?.petId || 'D2303L-PET03'} &nbsp;&nbsp; CD : {formatDate(pet?.createdAt)}
        </div>

        {infoRows.map(([label, value]) => (
          <InfoLine key={label} label={label} value={value} />
        ))}

        <div className="mt-6 pt-3 border-t border-[#e5eaee] flex items-center gap-2">
          <button className="op-btn text-gray-400 mr-auto" onClick={removePet} disabled={actionLoading}>
            <Icon name="trash" size={18} />
          </button>
          <button
            className="cm-action-pill"
            onClick={() => setShowEditPetModal(true)}
            disabled={actionLoading}
          >
            <Icon name="edit" size={14} />
            Update
          </button>
          <button className="cm-action-pill active" onClick={exportAllRecords}>
            <Icon name="export" size={14} />
            Export all
          </button>
        </div>
      </div>

      {showEditPetModal && (
        <PetModal
          pet={pet}
          onClose={() => setShowEditPetModal(false)}
          onSubmit={updatePet}
          loading={actionLoading}
          error={actionError}
        />
      )}
    </div>
  )
}

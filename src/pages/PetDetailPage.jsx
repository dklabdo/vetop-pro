import { useEffect, useMemo, useState } from "react";
import Icon from "../components/Icon";
import { PetModal } from "../components/Modals";
import {
  extractMessage,
  medicalRecordsApi,
  petsApi,
  validateMedicalRecord,
} from "../logic";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB");
};

function normalizeRecord(record = {}) {
  return {
    id: record.id || record.recordId || "",
    createdAt: record.createdAt || record.date || new Date().toISOString(),
    visitReason: record.visitReason || record.reason || "—",
    observations: record.observations || record.symptoms || "—",
    doctorName: record.doctorName || record.veterinarian || "—",
    assistantName: record.assistantName || "—",
    followUp: record.followUp || record.recommendation || "",
    examinationMeta: record.examinationMeta || {},
  };
}

function InfoLine({ label, value }) {
  return (
    <div className="flex gap-2 mb-2">
      <div className="text-sm font-bold text-[#372176] min-w-[86px]">
        {label}
      </div>
      <div className="text-sm text-gray-700 leading-snug">{value}</div>
    </div>
  );
}

function ErrorBanner({ message, onDismiss, onRetry }) {
  if (!message) return null;
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 text-red-600 px-4 py-3 text-sm flex items-start gap-3">
      <span className="flex-1">{message}</span>
      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            className="text-xs font-semibold underline underline-offset-2 hover:text-red-800"
            onClick={onRetry}
          >
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            className="text-red-400 hover:text-red-600 leading-none"
            onClick={onDismiss}
            aria-label="Dismiss"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

function RecordSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2].map((i) => (
        <div
          key={i}
          className="rounded-2xl border border-[#dbe3e8] bg-[#f7f8fa] p-3 animate-pulse"
        >
          <div className="h-3 bg-gray-200 rounded w-40 mb-4" />
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div className="space-y-2">
              <div className="h-2 bg-gray-200 rounded w-24" />
              <div className="h-3 bg-gray-200 rounded w-full" />
            </div>
            <div className="space-y-2">
              <div className="h-2 bg-gray-200 rounded w-28" />
              <div className="h-3 bg-gray-200 rounded w-full" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-3 bg-gray-200 rounded w-32" />
            <div className="h-3 bg-gray-200 rounded w-28" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PetDetailPage({ pet, onBack, onDeleted }) {
  const [tab, setTab] = useState("exam");
  const [records, setRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [recordsError, setRecordsError] = useState("");
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [showEditPetModal, setShowEditPetModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [recordErrors, setRecordErrors] = useState({});
  const [recordForm, setRecordForm] = useState({
    bookingId: "",
    petId: pet?.id || pet?.petId || "",
    visitReason: "",
    observations: "",
    doctorName: "",
    assistantName: "",
    followUp: "",
    weight: "",
    temperature: "",
    heartRate: "",
    diagnosis: "",
  });

  useEffect(() => {
    setRecordForm((prev) => ({ ...prev, petId: pet?.id || pet?.petId || "" }));
  }, [pet]);

  const loadRecords = async () => {
    const rawPetId = pet?.id || pet?.petId;
    const numericPetId = Number(rawPetId);
    if (!rawPetId || Number.isNaN(numericPetId)) {
      setLoadingRecords(false);
      setRecords([]);
      setRecordsError("");
      return;
    }

    try {
      setLoadingRecords(true);
      setRecordsError("");
      const data =
        await medicalRecordsApi.getMedicalRecordsForPet(numericPetId);
      setRecords((Array.isArray(data) ? data : []).map(normalizeRecord));
    } catch (error) {
      setRecordsError(
        extractMessage(error?.payload) ||
          error?.message ||
          "Unable to load medical records.",
      );
    } finally {
      setLoadingRecords(false);
    }
  };

  useEffect(() => {
    let active = true;

    const run = async () => {
      const rawPetId = pet?.id || pet?.petId;
      const numericPetId = Number(rawPetId);
      if (!rawPetId || Number.isNaN(numericPetId)) {
        setLoadingRecords(false);
        setRecords([]);
        setRecordsError("");
        return;
      }

      try {
        setLoadingRecords(true);
        setRecordsError("");
        const data =
          await medicalRecordsApi.getMedicalRecordsForPet(numericPetId);
        if (!active) return;
        setRecords((Array.isArray(data) ? data : []).map(normalizeRecord));
      } catch (error) {
        if (!active) return;
        setRecordsError(
          extractMessage(error?.payload) ||
            error?.message ||
            "Unable to load medical records.",
        );
      } finally {
        if (active) setLoadingRecords(false);
      }
    };

    run();
    return () => {
      active = false;
    };
  }, [pet]);

  const latestMeta = records[0]?.examinationMeta || {};
  const infoRows = useMemo(
    () => [
      ["Name :", pet?.name || "Bam boo"],
      ["Species :", pet?.species || "Dog"],
      ["Breed :", pet?.breed || "Beagle"],
      ["Gender :", pet?.gender || "Female"],
      ["Age :", pet?.age !== undefined ? String(pet.age) : "18 months"],
      ["Weight :", pet?.weight || latestMeta?.weight || "8kg"],
      [
        "Describe :",
        pet?.color
          ? `${pet?.color} hair, gentle temperament`
          : "White hair, orange dropping ears, black back",
      ],
      [
        "Comment :",
        pet?.description ||
          "Despite of her cute interface, becareful when touch her, she bite painfully.",
      ],
    ],
    [pet, latestMeta],
  );

  const setRecordField = (key, value) =>
    setRecordForm((prev) => ({ ...prev, [key]: value }));

  const submitMedicalRecord = async () => {
    const validation = validateMedicalRecord(recordForm);
    setRecordErrors(validation);
    if (Object.keys(validation).length) return;

    const numericPetId = Number(recordForm.petId);
    if (Number.isNaN(numericPetId)) {
      setActionError(
        "Cannot create a medical record because this pet has no numeric ID.",
      );
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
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
      });
      setRecords((prev) => [normalizeRecord(created), ...prev]);
      setShowRecordForm(false);
      setRecordForm((prev) => ({
        ...prev,
        bookingId: "",
        visitReason: "",
        observations: "",
        doctorName: "",
        assistantName: "",
        followUp: "",
        weight: "",
        temperature: "",
        heartRate: "",
        diagnosis: "",
      }));
    } catch (error) {
      setActionError(
        extractMessage(error?.payload) ||
          error?.message ||
          "Unable to submit medical record.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const exportAllRecords = () => {
    const fileName = `${String(pet?.name || "pet")
      .replace(/\s+/g, "-")
      .toLowerCase()}-medical-records.json`;
    const payload = JSON.stringify(records, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex px-1 items-center gap-2 text-[15px] text-gray-700">
          <button
            className="border-none text-white bg-teal cursor-pointer  p-1 rounded-full flex items-center p-1 scale-95 justify-center"
            onClick={onBack}
          >
            <Icon name="arrow_left" size={20} />
          </button>
          <div className="flex flex-col items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] font-extrabold text-[#2d186f] tracking-tight">
              {pet?.name || "Bam boo"}
            </h1>
            <Icon
              name={
                String(pet?.gender || "").toLowerCase() === "female"
                  ? "female"
                  : "male"
              }
              size={20}
              color={
                String(pet?.gender || "").toLowerCase() === "female"
                  ? "#ff5ca8"
                  : "#43b8ec"
              }
            />
          </div>
        </div>
          
        </div>

        {/* Pet name + tab switcher */}
        
      </div>
      <div className="gap-4 flex-col-reverse flex">
          {/* Breadcrumb */}

          {/* Global action error (dismissible) */}

          <div className="cm-soft-card p-5 w-full min-h-[620px]">
            {/* Card header */}
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div className="text-[28px] font-bold text-[#212121]">
                Medical records
              </div>
              <div className="flex items-center gap-2">
                {tab === "exam" && records.length > 0 && (
                  <button
                    className="cm-action-pill"
                    onClick={exportAllRecords}
                    disabled={actionLoading}
                    title="Export records as JSON"
                  >
                    <Icon name="download" size={14} />
                    
                  </button>
                )}
                {tab === "exam" && showRecordForm === false && (
                  <button
                    className="cm-action-pill py-3 active"
                    onClick={() => {
                      setShowRecordForm((prev) => !prev);
                      setRecordErrors({});
                    }}
                    disabled={actionLoading}
                  >
                    <Icon name="plus" size={15} />
                   
                  </button>
                )}
              </div>
            </div>

            {tab === "exam" && (
              <>
                {/* Add record form */}
                {showRecordForm && (
                  <div className="rounded-2xl border border-[#dbe3e8] p-4 mb-4 bg-white">
                    <div className="text-sm font-semibold text-[#2d186f] mb-3">
                      New medical record
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Booking ID
                        </label>
                        <input
                          className="modal-input"
                          placeholder="Optional"
                          value={recordForm.bookingId}
                          onChange={(event) =>
                            setRecordField("bookingId", event.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Pet ID
                        </label>
                        <input
                          className="modal-input bg-gray-50 text-gray-400 cursor-not-allowed"
                          value={recordForm.petId}
                          readOnly
                          tabIndex={-1}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Reason for visit *
                        </label>
                        <input
                          className={`modal-input ${recordErrors.visitReason ? "border-red-400" : ""}`}
                          value={recordForm.visitReason}
                          onChange={(event) =>
                            setRecordField("visitReason", event.target.value)
                          }
                        />
                        {recordErrors.visitReason && (
                          <p className="text-xs text-red-500 mt-1">
                            {recordErrors.visitReason}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Symptoms observed *
                        </label>
                        <input
                          className={`modal-input ${recordErrors.observations ? "border-red-400" : ""}`}
                          value={recordForm.observations}
                          onChange={(event) =>
                            setRecordField("observations", event.target.value)
                          }
                        />
                        {recordErrors.observations && (
                          <p className="text-xs text-red-500 mt-1">
                            {recordErrors.observations}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Veterinarian
                        </label>
                        <input
                          className="modal-input"
                          value={recordForm.doctorName}
                          onChange={(event) =>
                            setRecordField("doctorName", event.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Assistant
                        </label>
                        <input
                          className="modal-input"
                          value={recordForm.assistantName}
                          onChange={(event) =>
                            setRecordField("assistantName", event.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="block text-xs text-gray-500 mb-2">
                        Vitals
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div>
                          <input
                            className="modal-input"
                            placeholder="Weight"
                            value={recordForm.weight}
                            onChange={(event) =>
                              setRecordField("weight", event.target.value)
                            }
                          />
                          <p className="text-[10px] text-gray-400 mt-0.5 px-1">
                            e.g. 4.2kg
                          </p>
                        </div>
                        <div>
                          <input
                            className="modal-input"
                            placeholder="Temperature"
                            value={recordForm.temperature}
                            onChange={(event) =>
                              setRecordField("temperature", event.target.value)
                            }
                          />
                          <p className="text-[10px] text-gray-400 mt-0.5 px-1">
                            e.g. 38.5°C
                          </p>
                        </div>
                        <div>
                          <input
                            className="modal-input"
                            placeholder="Heart rate"
                            value={recordForm.heartRate}
                            onChange={(event) =>
                              setRecordField("heartRate", event.target.value)
                            }
                          />
                          <p className="text-[10px] text-gray-400 mt-0.5 px-1">
                            e.g. 80bpm
                          </p>
                        </div>
                        <div>
                          <input
                            className="modal-input"
                            placeholder="Diagnosis"
                            value={recordForm.diagnosis}
                            onChange={(event) =>
                              setRecordField("diagnosis", event.target.value)
                            }
                          />
                          <p className="text-[10px] text-gray-400 mt-0.5 px-1">
                            e.g. Otitis externa
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-xs text-gray-500 mb-1">
                        Follow-up instructions
                      </label>
                      <textarea
                        className="modal-input w-full"
                        rows={3}
                        placeholder="e.g. Ear drops 2×/day for 7 days"
                        value={recordForm.followUp}
                        onChange={(event) =>
                          setRecordField("followUp", event.target.value)
                        }
                      />
                    </div>

                    {/* Inline form submission error */}
                    {actionError && (
                      <div className="mb-3 rounded-lg border border-red-200 bg-red-50 text-red-600 px-3 py-2 text-sm flex items-center justify-between gap-2">
                        <span>{actionError}</span>
                        <button
                          className="text-red-400 hover:text-red-600"
                          onClick={() => setActionError("")}
                        >
                          ✕
                        </button>
                      </div>
                    )}

                    <div className="flex justify-end gap-2">
                      <button
                        className="cm-action-pill"
                        onClick={() => {
                          setShowRecordForm(false);
                          setRecordErrors({});
                        }}
                        disabled={actionLoading}
                      >
                        Cancel
                      </button>
                      <button
                        className="cm-action-pill active"
                        onClick={submitMedicalRecord}
                        disabled={actionLoading}
                      >
                        {actionLoading ? "Saving…" : "Save record"}
                      </button>
                    </div>
                  </div>
                )}

                {/* Records load error with retry */}
                {recordsError && (
                  <ErrorBanner
                    message={recordsError}
                    onDismiss={() => setRecordsError("")}
                    onRetry={loadRecords}
                  />
                )}

                {/* Loading skeleton / empty / list */}
                {loadingRecords ? (
                  <RecordSkeleton />
                ) : !records.length && !recordsError ? (
                  <div className="h-[420px] flex flex-col items-center justify-center text-gray-400">
                    <Icon name="record" size={96} color="#505050" />
                    <div className="text-[22px] mt-3 text-gray-500 font-semibold">
                      No medical records yet
                    </div>
                    <p className="text-sm text-gray-400 mt-1">
                      Add the first record using the button above.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {records.map((record, index) => {
                      const meta = record.examinationMeta || {};
                      const hasVitals =
                        meta.weight ||
                        meta.temperature ||
                        meta.heartRate ||
                        meta.diagnosis;
                      return (
                        <div
                          key={record.id || index}
                          className="rounded-2xl border border-[#dbe3e8] bg-[#f7f8fa] p-3"
                        >
                          {/* Record header */}
                          <div className="flex items-center justify-between mb-3 text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                              <Icon name="check" size={14} color="#8d8d8d" />
                              Created: {formatDate(record.createdAt)}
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

                          {/* Visit reason + observations */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                            <div>
                              <div className="text-xs font-bold text-[#2d186f] mb-1">
                                Reason for visit
                              </div>
                              <div className="text-sm text-gray-700">
                                {record.visitReason}
                              </div>
                            </div>
                            <div>
                              <div className="text-xs font-bold text-[#2d186f] mb-1">
                                Symptoms observed
                              </div>
                              <div className="text-sm text-gray-700">
                                {record.observations}
                              </div>
                            </div>
                          </div>

                          {/* Doctor + assistant */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                            <div className="text-sm text-gray-700">
                              <span className="font-semibold text-[#2d186f]">
                                Veterinarian:{" "}
                              </span>
                              {record.doctorName}
                            </div>
                            <div className="text-sm text-gray-700">
                              <span className="font-semibold text-[#2d186f]">
                                Assistant:{" "}
                              </span>
                              {record.assistantName || "—"}
                            </div>
                          </div>

                          {/* Vitals */}
                          {hasVitals && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {meta.weight && (
                                <span className="inline-flex items-center gap-1 text-xs bg-white border border-[#dbe3e8] rounded-full px-2.5 py-1 text-gray-600">
                                  <span className="font-semibold text-[#2d186f]">
                                    Weight
                                  </span>{" "}
                                  {meta.weight}
                                </span>
                              )}
                              {meta.temperature && (
                                <span className="inline-flex items-center gap-1 text-xs bg-white border border-[#dbe3e8] rounded-full px-2.5 py-1 text-gray-600">
                                  <span className="font-semibold text-[#2d186f]">
                                    Temp
                                  </span>{" "}
                                  {meta.temperature}
                                </span>
                              )}
                              {meta.heartRate && (
                                <span className="inline-flex items-center gap-1 text-xs bg-white border border-[#dbe3e8] rounded-full px-2.5 py-1 text-gray-600">
                                  <span className="font-semibold text-[#2d186f]">
                                    HR
                                  </span>{" "}
                                  {meta.heartRate}
                                </span>
                              )}
                              {meta.diagnosis && (
                                <span className="inline-flex items-center gap-1 text-xs bg-[#f0eeff] border border-[#d5cef7] rounded-full px-2.5 py-1 text-[#2d186f]">
                                  <span className="font-semibold">Dx:</span>{" "}
                                  {meta.diagnosis}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Follow-up */}
                          {record.followUp && (
                            <div className="rounded-lg bg-white border border-[#dbe3e8] px-3 py-2">
                              <span className="text-xs font-bold text-[#2d186f]">
                                Follow-up:{" "}
                              </span>
                              <span className="text-xs text-gray-600">
                                {record.followUp}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            
          </div>
          <div className="cm-soft-card min-w-[300px] p-4">
            <div className="rounded-[24px] overflow-hidden mb-4 h-[182px] bg-gradient-to-br from-[#cfdde5] to-[#a5c4cf] flex items-center justify-center">
              <Icon name="paw" size={72} color="#ffffff" />
            </div>
            <div className="text-xs text-gray-400 mb-4">
              File ID : {pet?.fileId || pet?.id || pet?.petId || "D2303L-PET03"}{" "}
              &nbsp;&nbsp; CD : {formatDate(pet?.createdAt)}
            </div>

            {infoRows.map(([label, value]) => (
              <InfoLine key={label} label={label} value={value} />
            ))}
          </div>
      </div>

      {/* Pet info sidebar */}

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
  );
}

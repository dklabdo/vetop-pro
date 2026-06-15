"use client"
import { useState } from "react";



const Badge = ({ color, icon, children }) => {
  const colors = {
    teal:   { bg: "#E1F5EE", text: "#0F6E56" },
    blue:   { bg: "#E6F1FB", text: "#185FA5" },
    amber:  { bg: "#FAEEDA", text: "#854F0B" },
    gray:   { bg: "#F1EFE8", text: "#5F5E5A" },
    purple: { bg: "#EEEDFE", text: "#534AB7" },
    red:    { bg: "#FCEBEB", text: "#A32D2D" },
  };
  const { bg, text } = colors[color] || colors.gray;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: 12,
        padding: "3px 10px",
        borderRadius: 999,
        fontWeight: 500,
        background: bg,
        color: text,
      }}
    >
      {icon && <span style={{ fontSize: 12 }}>{icon}</span>}
      {children}
    </span>
  );
};

const InfoRow = ({ label, value, icon }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "7px 0",
      fontSize: 14,
      borderBottom: "0.5px solid #e5e7eb",
    }}
  >
    <span style={{ color: "#6b7280", display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      {label}
    </span>
    <span>{value}</span>
  </div>
);

const StatBox = ({ label, value }) => (
  <div
    style={{
      background: "#f9fafb",
      borderRadius: 8,
      padding: "10px 12px",
      textAlign: "center",
      flex: 1,
    }}
  >
    <div style={{ fontSize: 11, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
      {label}
    </div>
    <div style={{ fontSize: 18, fontWeight: 500, color: "#111827" }}>{value}</div>
  </div>
);

export default function PetCard({ data , fnc }) {
  const [flipped, setFlipped] = useState(false);

  const addedDate = new Date(data.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const initials = data.name.slice(0, 2).toUpperCase();

  return (
    <div
      style={{
        background: "#f3f4f6",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          background: "#fff",
          border: "0.5px solid #e5e7eb",
          padding: "1.5rem",
          width: "100%",
          maxWidth: 480,
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: "1.25rem" }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #9FE1CB, #1D9E75)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              fontSize: 24,
              fontWeight: 600,
              color: "#fff",
            }}
          >
            {data.photoUrl ? (
              <img
                src={data.photoUrl}
                alt={data.name}
                style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              initials
            )}
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 22, fontWeight: 500, color: "#111827" }}>{data.name}</span>
              {data.isVaccinated && <Badge color="teal">✓ Vaccinated</Badge>}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <Badge color="blue">{data.gender === "male" ? "♂" : "♀"} {data.gender}</Badge>
              <Badge color="purple">{data.breed}</Badge>
              <Badge color="gray">🎨 {data.color}</Badge>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 10, marginBottom: "1.25rem" }}>
          <StatBox label="Age" value={`${data.age} yrs`} />
          <StatBox label="Species" value={`🐶 ${data.species}`} />
          <StatBox label="Owner ID" value={`#${data.userId}`} />
        </div>

        {/* Info rows */}
        <div style={{ marginBottom: "1rem" }}>
          <InfoRow
            icon="💉"
            label="Vaccinated"
            value={<Badge color={data.isVaccinated ? "teal" : "red"}>{data.isVaccinated ? "Yes" : "No"}</Badge>}
          />
          <InfoRow
            icon="✂️"
            label="Neutered"
            value={<Badge color={data.isNeutered ? "teal" : "amber"}>{data.isNeutered ? "Yes" : "No"}</Badge>}
          />
          <InfoRow
            icon="📡"
            label="Microchip"
            value={
              data.microchipId ? (
                <span style={{ fontWeight: 500, fontSize: 13 }}>{data.microchipId}</span>
              ) : (
                <span style={{ color: "#9ca3af", fontSize: 13 }}>Not registered</span>
              )
            }
          />
        </div>

        {/* Description */}
        {data.description && (
          <div
            style={{
              background: "#f9fafb",
              borderRadius: 8,
              padding: "10px 14px",
              fontSize: 13,
              color: "#6b7280",
              fontStyle: "italic",
              marginBottom: "1rem",
            }}
          >
            " {data.description} "
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: "0.75rem",
            borderTop: "0.5px solid #e5e7eb",
          }}
        >
          <span style={{ fontSize: 11, color: "#9ca3af" }}>
            ID #{data.id} · Added {addedDate}
          </span>
          <button
            onClick={() => fnc(data)}
            style={{
              fontSize: 12,
              padding: "5px 12px",
              borderRadius: 8,
              border: "0.5px solid #d1d5db",
              background: "transparent",
              cursor: "pointer",
              color: "#374151",
            }}
          >
            {flipped ? "Hide details" : "More details ↓"}
          </button>
        </div>

        {/* Expanded details */}
        {flipped && (
          <div
            style={{
              marginTop: "1rem",
              padding: "0.75rem 1rem",
              background: "#f9fafb",
              borderRadius: 8,
              fontSize: 13,
              color: "#374151",
              lineHeight: 1.8,
            }}
          >
            <div><span style={{ color: "#9ca3af" }}>Record ID:</span> {data.id}</div>
            <div><span style={{ color: "#9ca3af" }}>Created:</span> {new Date(data.createdAt).toLocaleString()}</div>
            <div><span style={{ color: "#9ca3af" }}>Updated:</span> {new Date(data.updatedAt).toLocaleString()}</div>
          </div>
        )}
      </div>
    </div>
  );
}
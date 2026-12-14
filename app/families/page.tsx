"use client";

import { useState } from "react";
import { AREAS, createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { DeskData, Family, Status } from "@/lib/ration-desk";

// The Families screen. It only shows the form and the list; every check lives in
// lib/ration-desk.ts. A family is registered by hand and the list shows the
// masked CNIC and the status, never the full CNIC.

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not eligible",
};

type FormState = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

const EMPTY_FORM: FormState = {
  name: "",
  cnic: "",
  phone: "",
  area: AREAS[0],
  members: "",
  income: "",
};

type Message = { kind: "good" | "bad"; text: string };

function familiesFrom(data: DeskData): Family[] {
  if (typeof data !== "object" || data === null) return [];
  const { families } = data as { families?: Family[] };
  return Array.isArray(families) ? families : [];
}

/** Turns typed text into a number; blank or text stays NaN so the rules refuse it. */
function toNumber(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? Number.NaN : Number(trimmed);
}

export default function FamiliesPage() {
  const [desk] = useState(() => createRationDesk());
  const [families, setFamilies] = useState<Family[]>(() => familiesFrom(desk.getData()));
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [message, setMessage] = useState<Message | null>(null);

  function update(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = desk.registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: toNumber(form.members),
      income: toNumber(form.income),
    });

    if (!result.ok) {
      setMessage({ kind: "bad", text: result.error });
      return;
    }

    setFamilies(familiesFrom(desk.getData()));
    setMessage({
      kind: "good",
      text: `Saved ${form.name.trim()}. Status: ${STATUS_LABELS[result.status]}.`,
    });
    setForm(EMPTY_FORM);
  }

  return (
    <main>
      <h1>Families</h1>
      <p>Register a family here. The desk keeps the family list.</p>

      <div
        role={message?.kind === "bad" ? "alert" : "status"}
        aria-live="polite"
        style={{
          minHeight: "1.5em",
          margin: "16px 0",
          padding: "12px",
          border: "1px solid #b9c2cc",
          borderRadius: 4,
          background: message?.kind === "bad" ? "#fdecea" : "#eef6ee",
        }}
      >
        {message ? message.text : "No message yet."}
      </div>

      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor="name">Name of the head of the family</label>
          <br />
          <input
            id="name"
            type="text"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
          />
        </p>

        <p>
          <label htmlFor="cnic">CNIC</label>
          <br />
          <input
            id="cnic"
            type="text"
            value={form.cnic}
            onChange={(event) => update("cnic", event.target.value)}
          />
          <br />
          <small>5 digits, a dash, 7 digits, a dash, then 1 digit.</small>
        </p>

        <p>
          <label htmlFor="phone">Phone</label>
          <br />
          <input
            id="phone"
            type="text"
            inputMode="numeric"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
          />
          <br />
          <small>11 digits, starting with 03.</small>
        </p>

        <p>
          <label htmlFor="area">Area</label>
          <br />
          <select id="area" value={form.area} onChange={(event) => update("area", event.target.value)}>
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </p>

        <p>
          <label htmlFor="members">Family members</label>
          <br />
          <input
            id="members"
            type="text"
            inputMode="numeric"
            value={form.members}
            onChange={(event) => update("members", event.target.value)}
          />
          <br />
          <small>A whole number from 1 to 20.</small>
        </p>

        <p>
          <label htmlFor="income">Monthly income of the whole family (rupees)</label>
          <br />
          <input
            id="income"
            type="text"
            inputMode="numeric"
            value={form.income}
            onChange={(event) => update("income", event.target.value)}
          />
          <br />
          <small>A whole number of rupees, 0 or more.</small>
        </p>

        <p>
          <button type="submit">Register</button>
        </p>
      </form>

      <h2>Registered families</h2>
      {families.length === 0 ? (
        <p>No families yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>CNIC</th>
              <th>Area</th>
              <th>Members</th>
              <th>Income</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
              <tr key={family.cnic}>
                <td>{family.name}</td>
                <td>{maskCnic(family.cnic)}</td>
                <td>{family.area}</td>
                <td>{family.members}</td>
                <td>{family.income}</td>
                <td>{STATUS_LABELS[family.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

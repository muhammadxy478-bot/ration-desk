"use client";

import { useEffect, useState } from "react";
import { AREAS, ITEMS, createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { DeskData, Item, MonthlyReport, RationDesk } from "@/lib/ration-desk";

// The Monthly report screen. It only reads the saved desk and shows the figures;
// every rule lives in lib/ration-desk.ts. The full CNIC is never shown.

const STORAGE_KEY = "ration-desk";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const BAD_MONTH = "Month must be a real month like 2026-12.";

const LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

/** This month as YYYY-MM, worked out in the page because the rules never read the clock. */
function thisMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** Reads the saved desk object. A missing, broken or blocked store means "no data". */
function loadSaved(): DeskData | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const text = window.localStorage.getItem(STORAGE_KEY);
    return text === null ? undefined : JSON.parse(text);
  } catch {
    return undefined;
  }
}

export default function ReportPage() {
  const [desk, setDesk] = useState<RationDesk>(() => createRationDesk());
  const [month, setMonth] = useState("");
  const [shown, setShown] = useState<{ month: string; report: MonthlyReport } | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Load the saved desk after the page opens, so the server render and the
  // first browser render always match. The month box starts at this month.
  useEffect(() => {
    setDesk(createRationDesk(loadSaved()));
    setMonth(thisMonth());
  }, []);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const wanted = month.trim();
    if (!MONTH_PATTERN.test(wanted)) {
      setShown(null);
      setMessage(BAD_MONTH);
      return;
    }

    setShown({ month: wanted, report: desk.getMonthlyReport(wanted) });
    setMessage(null);
  }

  function handleDownload() {
    if (!shown) return;

    const csv = desk.getMonthlyReportCsv(shown.month);
    const blob = new Blob([csv.text], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = csv.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <h1>Monthly report</h1>
      <p>See how many families got ration, what was used, and who missed out.</p>

      <div
        role={message ? "alert" : "status"}
        aria-live="polite"
        style={{
          minHeight: "1.5em",
          margin: "16px 0",
          padding: "12px",
          border: "1px solid #b9c2cc",
          borderRadius: 4,
          background: message ? "#fdecea" : "#eef6ee",
        }}
      >
        {message ?? (shown ? `Report for ${shown.month}.` : "No report yet.")}
      </div>

      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor="month">Month</label>
          <br />
          <input
            id="month"
            type="text"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
          />
          <br />
          <small>Like 2026-12.</small>
        </p>

        <p>
          <button type="submit">Show report</button>
        </p>
      </form>

      {shown ? (
        <>
          <p>
            <strong>Families served:</strong> {shown.report.familiesServed}
          </p>

          <p>
            <button type="button" onClick={handleDownload}>
              Download CSV
            </button>
          </p>

          <h2>By area</h2>
          <table>
            <thead>
              <tr>
                <th>Area</th>
                <th>Families served</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => (
                <tr key={area}>
                  <td>{area}</td>
                  <td>{shown.report.byArea[area]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Stock used</h2>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Unit</th>
                <th>Used</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td>{LABELS[item]}</td>
                  <td>{UNITS[item]}</td>
                  <td>{shown.report.stockUsed[item]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Not served</h2>
          {shown.report.notServed.length === 0 ? (
            <p>Every eligible family got ration this month.</p>
          ) : (
            <ul>
              {shown.report.notServed.map((cnic) => {
                const family = desk.getFamily(cnic);
                return (
                  <li key={cnic}>
                    {family
                      ? `${family.name} — ${maskCnic(cnic)} — ${family.area}`
                      : maskCnic(cnic)}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : null}
    </main>
  );
}

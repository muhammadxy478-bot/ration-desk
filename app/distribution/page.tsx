"use client";

import { useEffect, useState } from "react";
import { ITEMS, createRationDesk } from "@/lib/ration-desk";
import type { DeskData, Item, RationDesk } from "@/lib/ration-desk";

// The Distribution screen. It only shows the form and the result; every check
// lives in lib/ration-desk.ts. The message uses the family name, never the CNIC.

const STORAGE_KEY = "ration-desk";

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

const LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

type Message = { kind: "good" | "bad"; text: string };

/** The newest saved ration, shown after a refresh. */
type LastRation = { slip: string; date: string; cnic: string };

/** Today as YYYY-MM-DD, worked out in the page because the rules never read the clock. */
function todayText(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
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

/** The newest saved ration, if the saved data has one this page can read. */
function lastRationOf(data: DeskData): LastRation | undefined {
  if (typeof data !== "object" || data === null) return undefined;
  const list = (data as { rations?: unknown }).rations;
  if (!Array.isArray(list) || list.length === 0) return undefined;

  const last = list[list.length - 1] as Record<string, unknown>;
  if (typeof last.slip !== "string" || typeof last.date !== "string") return undefined;
  if (typeof last.cnic !== "string") return undefined;
  return { slip: last.slip, date: last.date, cnic: last.cnic };
}

export default function DistributionPage() {
  const [desk, setDesk] = useState<RationDesk>(() => createRationDesk());
  const [stock, setStock] = useState(() => desk.getStock());
  const [lowItems, setLowItems] = useState(() => desk.getLowStockItems());
  const [ready, setReady] = useState(false);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState<Message | null>(null);
  const [given, setGiven] = useState<{ slip: string; package: Record<Item, number> } | null>(null);
  const [lastRation, setLastRation] = useState<LastRation | undefined>(undefined);

  // Load the saved desk after the page opens, so the server render and the
  // first browser render always match. The date box starts at today.
  useEffect(() => {
    const loaded = createRationDesk(loadSaved());
    setDesk(loaded);
    setStock(loaded.getStock());
    setLowItems(loaded.getLowStockItems());
    setLastRation(lastRationOf(loaded.getData()));
    setDate(todayText());
    setReady(true);
  }, []);

  /** Saves the whole desk object, so families, stock and rations all stay. */
  function save(current: RationDesk) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current.getData()));
    } catch {
      // If the browser blocks storage, the ration still shows in this tab.
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = desk.distribute(cnic, date);

    if (!result.ok) {
      setMessage({ kind: "bad", text: result.error });
      setGiven(null);
      return;
    }

    const family = desk.getFamily(cnic);
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setMessage({
      kind: "good",
      text: `Gave the ration package to ${family?.name ?? "the family"}. Slip ${result.slip}.`,
    });
    setGiven({ slip: result.slip, package: result.package });
    setLastRation({
      slip: result.slip,
      date: date.trim(),
      cnic: family?.cnic ?? cnic.trim(),
    });
    setCnic("");
    save(desk);
  }

  return (
    <main>
      <h1>Distribution</h1>
      <p>Give ration to an eligible family, once a month.</p>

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

      {given ? (
        <p>
          Slip {given.slip} —{" "}
          {ITEMS.map((item) => `${LABELS[item]} ${given.package[item]} ${UNITS[item]}`).join(", ")}.
        </p>
      ) : null}

      {!given && lastRation ? (
        <p>
          Last ration: slip {lastRation.slip} for{" "}
          {desk.getFamily(lastRation.cnic)?.name ?? "a family"} on {lastRation.date}.
        </p>
      ) : null}

      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor="cnic">CNIC of the head of the family</label>
          <br />
          <input
            id="cnic"
            type="text"
            value={cnic}
            onChange={(event) => setCnic(event.target.value)}
          />
          <br />
          <small>5 digits, a dash, 7 digits, a dash, then 1 digit.</small>
        </p>

        <p>
          <label htmlFor="date">Date of the ration</label>
          <br />
          <input
            id="date"
            type="text"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
          <br />
          <small>Like 2026-12-14.</small>
        </p>

        <p>
          <button type="submit">Give ration</button>
        </p>
      </form>

      <h2>What is left</h2>
      {ready ? (
        <>
          {lowItems.length > 0 ? (
            <p style={{ color: "#a3231b" }}>
              Running low: {lowItems.map((name) => `${LABELS[name]} (${stock[name]} ${UNITS[name]})`).join(", ")}.
            </p>
          ) : (
            <p>No item is running low.</p>
          )}

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((name) => (
                <tr key={name}>
                  <td>{LABELS[name]}</td>
                  <td>
                    {stock[name]} {UNITS[name]}
                  </td>
                  <td>{lowItems.includes(name) ? "Running low" : "OK"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <p>Loading stock...</p>
      )}
    </main>
  );
}

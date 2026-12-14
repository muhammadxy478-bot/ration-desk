"use client";

import { useState } from "react";
import { ITEMS, createRationDesk } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

// The Stock screen. It only shows the form and the table; every check lives in
// lib/ration-desk.ts. The warning shows every item that is running low.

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

/** Turns typed text into a number; blank or text stays NaN so the rules refuse it. */
function toNumber(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? Number.NaN : Number(trimmed);
}

export default function StockPage() {
  const [desk] = useState(() => createRationDesk());
  const [stock, setStock] = useState(() => desk.getStock());
  const [lowItems, setLowItems] = useState(() => desk.getLowStockItems());
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState<Message | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const amount = toNumber(quantity);
    const result = desk.addStock(item, amount);

    if (!result.ok) {
      setMessage({ kind: "bad", text: result.error });
      return;
    }

    const now = desk.getStock()[item];
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setMessage({
      kind: "good",
      text: `Added ${amount} ${UNITS[item]} of ${LABELS[item]}. ${LABELS[item]} is now ${now} ${UNITS[item]}.`,
    });
    setQuantity("");
  }

  return (
    <main>
      <h1>Stock</h1>
      <p>Add stock when it arrives. The desk shows what is left.</p>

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
          <label htmlFor="item">Item</label>
          <br />
          <select id="item" value={item} onChange={(event) => setItem(event.target.value as Item)}>
            {ITEMS.map((name) => (
              <option key={name} value={name}>
                {LABELS[name]} ({UNITS[name]})
              </option>
            ))}
          </select>
        </p>

        <p>
          <label htmlFor="quantity">Quantity</label>
          <br />
          <input
            id="quantity"
            type="text"
            inputMode="numeric"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
          <br />
          <small>A whole number above 0.</small>
        </p>

        <p>
          <button type="submit">Add</button>
        </p>
      </form>

      <h2>What is left</h2>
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
    </main>
  );
}

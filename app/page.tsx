import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p>Register families, add stock, and give out ration.</p>

      <h2>Screens</h2>
      <ul>
        <li>
          <Link href="/stock">Stock</Link> — add the stock that arrives and see what is left.
        </li>
        <li>
          <Link href="/distribution">Distribution</Link> — give the monthly ration and see the slip.
        </li>
        <li>
          <Link href="/report">Monthly report</Link> — see who got ration and download the month as a CSV.
        </li>
      </ul>
    </main>
  );
}

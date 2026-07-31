
import { payoutsRows } from "@/data/organizer-data";
import { StatsCards } from "./stats-cards";

export function PayoutView() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Payouts</h1>
        <p className="mt-1 text-sm text-muted">Track and manage all your payout transactions.</p>
      </header>

      <StatsCards />

      <section className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="min-w-[760px] w-full text-left text-sm">
          <thead className="bg-brand-50 text-xs font-bold text-ink">
            <tr>
              <th className="px-4 py-3">Payout ID</th>
              <th className="px-4 py-3">Venue</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Payment Method</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {payoutsRows.map((payout) => (
              <tr key={payout.id} className="border-t border-line text-ink">
                <td className="px-4 py-5">{payout.id}</td>
                <td className="px-4 py-5">{payout.venue}</td>
                <td className="px-4 py-5">{payout.date}</td>
                <td className="px-4 py-5 font-semibold">{payout.amount}</td>
                <td className="px-4 py-5">{payout.method}</td>
                <td className="px-4 py-5">
                  <span
                    className={`rounded-md border px-2.5 py-1 text-sm ${
                      payout.status === "Completed"
                        ? "border-brand-100 bg-brand-50 text-brand-700"
                        : "border-slate-200 bg-slate-50 text-muted"
                    }`}
                  >
                    {payout.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

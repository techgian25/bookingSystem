import { StatsCards } from "./stats-cards";
import { recentBookings } from "../../data/organizer-data";

export function DashboardView() {
  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-line bg-white p-5">
        <p className="text-2xl font-bold text-ink">Welcome back, Amardeep!</p>
        <p className="mt-1 text-sm text-muted">Stay updated with your venue&apos;s performance.</p>
      </header>

      <StatsCards />

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.9fr]">
        <section className="rounded-lg border border-line bg-white p-5">
          <h2 className="text-lg font-bold text-ink">Bookings Overview</h2>
          <div className="mt-4 h-[220px] rounded-lg bg-[#f8fbf8] p-4">
            <svg viewBox="0 0 800 220" className="h-full w-full" aria-label="Bookings overview chart" role="img">
              <path d="M0 170H800" stroke="#dbe7dc" />
              <path d="M10 140C60 120 110 118 160 126S260 154 310 120 410 64 470 92 560 182 640 132 720 96 790 116" fill="none" stroke="#0a8a3a" strokeWidth="4" />
              <path d="M10 160C60 148 110 150 160 154S260 170 310 150 410 112 470 126 560 162 640 150 720 132 790 146" fill="none" stroke="#b8e2c4" strokeWidth="3" />
            </svg>
          </div>
        </section>

        <section className="rounded-lg border border-line bg-white p-5">
          <h2 className="text-lg font-bold text-ink">Booking Status</h2>
          <div className="mt-4 flex items-center justify-center">
            <svg viewBox="0 0 220 220" className="h-52 w-52" aria-label="Booking status chart" role="img">
              <circle cx="110" cy="110" r="72" fill="none" stroke="#f3f4f6" strokeWidth="26" />
              <circle cx="110" cy="110" r="72" fill="none" stroke="#8b5cf6" strokeWidth="26" strokeDasharray="130 320" strokeDashoffset="10" transform="rotate(-90 110 110)" />
              <circle cx="110" cy="110" r="72" fill="none" stroke="#f59e0b" strokeWidth="26" strokeDasharray="90 360" strokeDashoffset="-120" transform="rotate(-90 110 110)" />
              <circle cx="110" cy="110" r="72" fill="none" stroke="#3b82f6" strokeWidth="26" strokeDasharray="70 380" strokeDashoffset="-220" transform="rotate(-90 110 110)" />
              <circle cx="110" cy="110" r="72" fill="none" stroke="#10b981" strokeWidth="26" strokeDasharray="60 390" strokeDashoffset="-300" transform="rotate(-90 110 110)" />
              <circle cx="110" cy="110" r="42" fill="#fff" />
              <text x="110" y="108" textAnchor="middle" className="fill-ink text-[26px] font-bold">1,248</text>
              <text x="110" y="132" textAnchor="middle" className="fill-muted text-xs">Total</text>
            </svg>
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-line bg-white p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-ink">Recent Bookings</h2>
          <a href="#" className="text-sm font-semibold text-brand-700">
            View All Bookings
          </a>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-brand-50 text-xs font-bold text-ink">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Booking ID</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  <td className="px-4 py-3">{row.id}</td>
                  <td className="px-4 py-3">{row.bookingId}</td>
                  <td className="px-4 py-3">{row.description}</td>
                  <td className="px-4 py-3">{row.dateTime}</td>
                  <td className="px-4 py-3 font-semibold">{row.amount}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">{row.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-line bg-white">
        <div className="grid gap-4 p-5 md:grid-cols-[1fr_1.2fr] md:items-center">
          <div className="rounded-xl bg-brand-50 p-6 text-center">
            <div className="mx-auto h-40 w-40 rounded-full bg-brand-100" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-brand-700">Secure & Trusted Payments</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li>All booking payments are securely held by the platform.</li>
              <li>Payments are automatically transferred within 24 hours after booking completion.</li>
              <li>Every transaction is recorded and 100% traceable.</li>
            </ul>
            <div className="mt-4 inline-flex rounded-md border border-brand-100 bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700">
              Your trust is our priority!
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

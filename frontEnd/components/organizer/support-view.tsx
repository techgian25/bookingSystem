"use client";

import { useState } from "react";
import { ArrowRight, ChevronUp, Mail, Phone, Plus } from "lucide-react";

const supportTopics = [
  { title: "Booking", description: "Questions about bookings, rescheduling, and cancellations.", tone: "bg-blue-500" },
  { title: "Payments", description: "Payment methods, refunds, and transaction-related queries.", tone: "bg-lime-500" },
  { title: "Venues", description: "Venue details, facilities, amenities, and availability.", tone: "bg-violet-500" },
  { title: "Account", description: "Manage your profile, security settings, and account preferences.", tone: "bg-orange-400" },
];

const faqs = [
  { question: "How do I book a venue?", answer: "Choose your preferred venue, sport, court, date, and available time slot, then complete the booking payment." },
  { question: "Can I reschedule or cancel my booking?", answer: "You can reschedule or cancel eligible bookings from the Bookings page, subject to the venue cancellation policy." },
  { question: "What payment methods do you accept?", answer: "Online payments are supported through the payment methods shown at checkout." },
  { question: "How do I get a refund?", answer: "Eligible refunds are processed after a booking cancellation is approved under the venue policy." },
  { question: "How can I contact the venue?", answer: "Use the venue details on the booking page to contact the organizer directly." },
  { question: "I can't find my booking. What should I do?", answer: "Check the Bookings page using your selected date filters, or contact support with your booking details." },
];

export function SupportView() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);

  return (
    <div className="space-y-7">
      <header>
        <h1 className="text-2xl font-bold text-ink">Help &amp; Support</h1>
        <p className="mt-1 text-sm text-muted">Get the help you need, whenever you need it.</p>
      </header>

      <section>
        <h2 className="mb-3 text-lg font-medium text-ink">How can we help?</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {supportTopics.map((topic) => (
            <button key={topic.title} type="button" className="min-h-[180px] rounded-lg border border-line bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-sm">
              <span className={`block h-8 w-8 rounded-full ${topic.tone}`} />
              <h3 className="mt-4 text-sm font-bold text-ink">{topic.title}</h3>
              <p className="mt-2 text-xs leading-4 text-muted">{topic.description}</p>
              <ArrowRight className="mt-4 h-5 w-5 text-ink" />
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium text-ink">Popular Questions</h2>
        <div className="overflow-hidden rounded-lg border border-line bg-white">
          {faqs.map((faq, index) => {
            const isOpen = openQuestion === index;
            return (
              <div key={faq.question} className="border-b border-line last:border-b-0">
                <button type="button" onClick={() => setOpenQuestion(isOpen ? null : index)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm text-ink">
                  {faq.question}
                  {isOpen ? <ChevronUp className="h-5 w-5 shrink-0" /> : <Plus className="h-5 w-5 shrink-0" />}
                </button>
                {isOpen && <p className="px-5 pb-4 text-sm leading-6 text-muted">{faq.answer}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium text-ink">Still need help?</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <article className="rounded-lg border border-line bg-white p-5">
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500"><Mail className="h-6 w-6" /></span>
              <div><h3 className="font-bold text-ink">Email Support</h3><p className="mt-1 text-sm text-muted">Send us an email and we&apos;ll get back to you.</p></div>
            </div>
            <a href="mailto:support@bookvenue.com" className="mt-5 inline-flex w-full items-center justify-center rounded-md bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800">Send Email</a>
          </article>
          <article className="rounded-lg border border-line bg-white p-5">
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500"><Phone className="h-6 w-6" /></span>
              <div><h3 className="font-bold text-ink">Call Us</h3><p className="mt-1 text-sm text-muted">Mon - Sun, 9:00 AM - 9:00 PM</p><a href="tel:+918437905128" className="mt-1 block font-semibold text-brand-700">+91-84379-05128</a></div>
            </div>
            <a href="tel:+918437905128" className="mt-5 inline-flex w-full items-center justify-center rounded-md bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800">Call Now</a>
          </article>
        </div>
      </section>
    </div>
  );
}

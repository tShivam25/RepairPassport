import Link from "next/link";
import {
  BadgeCheck,
  Clock,
  FileText,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wrench,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();

  const features = [
    {
      icon: Smartphone,
      title: "Product Registration",
      desc: "Register phones, laptops, tablets, refrigerators, air conditioners, and washing machines into one organized profile.",
    },
    {
      icon: Clock,
      title: "Chronological Repair Timeline",
      desc: "Log repair dates, problems, work performed, parts replaced, shop names, and optional costs in exact date order.",
    },
    {
      icon: QrCode,
      title: "Unique QR Code",
      desc: "Every registered product gets a unique, unguessable QR code you can download as PNG or SVG and share anytime.",
    },
    {
      icon: FileText,
      title: "Cloud Document Support",
      desc: "Attach service bills and receipts securely online. No more hunting through paper folders or messaging apps.",
    },
    {
      icon: Lock,
      title: "Owner-Controlled Sharing",
      desc: "Choose whether technicians or second-hand buyers can see costs, shop names, serial numbers, or documents. Revoke anytime.",
    },
    {
      icon: BadgeCheck,
      title: "Transparent Status Labels",
      desc: "Clearly distinguish Owner Reported, Document Supported, and Repairer Confirmed entries on every timeline.",
    },
  ];

  const steps = [
    { num: "01", title: "Create Account", desc: "Sign up as a Product Owner or Repairer." },
    { num: "02", title: "Register Product", desc: "Add category, brand, model, and optional serial number." },
    { num: "03", title: "Log Repairs & Bills", desc: "Record service history and attach receipts online." },
    { num: "04", title: "Share via QR Code", desc: "Show only the details you choose to technicians or buyers." },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-navy-900 via-navy-800 to-brand-900 text-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/15 px-3.5 py-1 text-xs font-semibold text-brand-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Cloud-Hosted Digital Repair History Platform
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">
                Every product&apos;s repair history, in one secure QR passport.
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
                Keep repair bills, replaced parts, and maintenance timelines organized
                online. Share a controlled-access QR link with technicians or
                second-hand buyers—while keeping private details hidden.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-400"
                >
                  {user ? "Go to Dashboard" : "Create Free Account"}
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  How It Works
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">
              How Repair Passport Works
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
              Four simple steps to organize and share your product maintenance history.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <span className="text-2xl font-extrabold text-brand-600">
                  {step.num}
                </span>
                <h3 className="mt-2 font-bold text-navy-900">{step.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Core features */}
        <section className="border-t border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">
                Built for Owners, Technicians &amp; Buyers
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Everything needed to replace scattered paper receipts with a structured,
                owner-controlled record.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition hover:border-brand-200 hover:bg-white hover:shadow-sm"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-navy-900">
                      {f.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {f.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Trust notice */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Wrench className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-bold text-navy-900">
                Transparency First — Clear Provenance Labels
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                Repair Passport clearly marks how each record was added:
                <strong> Owner Reported</strong>, <strong>Document Supported</strong>, or{" "}
                <strong>Repairer Confirmed</strong>. A QR code improves transparency and
                access, but does not guarantee or certify that every entry is genuine.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

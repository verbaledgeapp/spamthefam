"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog, DialogPanel } from "@headlessui/react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

const navigation = [
  { name: "How It Works", href: "#how-it-works" },
  { name: "Features", href: "#features" },
  { name: "Pricing", href: "#pricing" },
  { name: "FAQ", href: "#faq" },
];

/* ── Scroll reveal hook ── */
function useReveal(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ── Animated counter ── */
function Counter({ end, suffix = "" }: { end: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const { ref, visible } = useReveal();
  useEffect(() => {
    if (!visible) return;
    let frame: number;
    const duration = 1400;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(ease * end));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [visible, end]);
  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ══════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════ */
export default function HomePage() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      {/* ── Global styles ── */}
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=IBM+Plex+Sans:wght@400;500;600&display=swap");

        :root {
          --sora: "Sora", sans-serif;
          --plex: "IBM Plex Sans", sans-serif;

          /* Warm inviting palette */
          --teal-600: #0d9488;
          --teal-500: #14b8a6;
          --teal-50: #f0fdfa;
          --orange-500: #f97316;
          --orange-50: #fff7ed;
          --slate-900: #0f172a;
          --slate-700: #334155;
          --slate-500: #64748b;
          --slate-200: #e2e8f0;
          --slate-100: #f1f5f9;
          --slate-50: #f8fafc;
          --red-500: #ef4444;
          --red-50: #fef2f2;
          --amber-500: #f59e0b;
          --amber-50: #fffbeb;
          --blue-500: #3b82f6;
          --blue-50: #eff6ff;
          --emerald-500: #10b981;
          --white: #ffffff;
        }

        html {
          scroll-behavior: smooth;
        }

        .font-display {
          font-family: var(--sora) !important;
        }
        .font-body {
          font-family: var(--plex) !important;
        }

        /* Reveal animation */
        .reveal-section {
          opacity: 0;
          transform: translateY(24px);
          transition:
            opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .reveal-section.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* Float animation for hero mockup */
        @keyframes gentle-float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .float-gentle {
          animation: gentle-float 6s ease-in-out infinite;
        }

        /* Inbox row hover */
        .inbox-row {
          transition:
            background 0.15s,
            transform 0.15s;
        }
        .inbox-row:hover {
          background: var(--teal-50);
          transform: translateX(3px);
        }

        /* Pulse on CTA */
        @keyframes soft-pulse {
          0% {
            box-shadow: 0 0 0 0 rgba(13, 148, 136, 0.3);
          }
          70% {
            box-shadow: 0 0 0 12px rgba(13, 148, 136, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(13, 148, 136, 0);
          }
        }
        .pulse-cta {
          animation: soft-pulse 2.5s infinite;
        }
      `}</style>

      <main className="font-body" style={{ background: "#FAFBFD" }}>
        {/* ══════════ HEADER ══════════ */}
        <header
          className="fixed top-0 left-0 right-0 z-50"
          style={{
            background: "rgba(250, 251, 253, 0.92)",
            backdropFilter: "blur(14px)",
            borderBottom: "1px solid var(--slate-200)",
          }}
        >
          <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <span className="text-2xl">🎣</span>
              <span
                className="font-display text-[1.15rem] font-800 tracking-tight"
                style={{ color: "var(--slate-900)" }}
              >
                SpamTheFam
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden lg:flex gap-x-8 items-center">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="font-body text-sm font-500 hover:text-slate-900 transition-colors"
                  style={{ color: "var(--slate-500)" }}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            {/* Desktop auth */}
            <div className="hidden lg:flex items-center gap-3">
              <button
                onClick={() => router.push("/sign-in")}
                className="font-body text-sm font-500 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                style={{ color: "var(--slate-500)" }}
              >
                Log in
              </button>
              <button
                onClick={() => router.push("/sign-up")}
                className="font-body text-sm font-600 px-5 py-2.5 rounded-xl cursor-pointer transition-all hover:opacity-90"
                style={{
                  background: "var(--teal-600)",
                  color: "#fff",
                  boxShadow: "0 2px 10px rgba(13, 148, 136, 0.25)",
                }}
              >
                Get Started Free
              </button>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg"
              style={{ color: "var(--slate-700)" }}
            >
              <Bars3Icon className="h-6 w-6" />
            </button>
          </nav>

          {/* Mobile menu */}
          <Dialog
            open={mobileMenuOpen}
            onClose={setMobileMenuOpen}
            className="lg:hidden"
          >
            <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm" />
            <DialogPanel className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-white p-6">
              <div className="flex items-center justify-between mb-8">
                <Link href="/" className="flex items-center gap-2">
                  <span className="text-xl">🎣</span>
                  <span
                    className="font-display text-lg font-800"
                    style={{ color: "var(--slate-900)" }}
                  >
                    SpamTheFam
                  </span>
                </Link>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <XMarkIcon
                    className="h-6 w-6"
                    style={{ color: "var(--slate-500)" }}
                  />
                </button>
              </div>
              <div className="space-y-1">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-xl px-4 py-3 text-base font-500"
                    style={{ color: "var(--slate-700)" }}
                  >
                    {item.name}
                  </Link>
                ))}
                <div
                  className="pt-4 mt-4 space-y-2"
                  style={{ borderTop: "1px solid var(--slate-200)" }}
                >
                  <button
                    onClick={() => {
                      router.push("/sign-in");
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left rounded-xl px-4 py-3 text-base font-500 cursor-pointer"
                    style={{ color: "var(--slate-500)" }}
                  >
                    Log in
                  </button>
                  <button
                    onClick={() => {
                      router.push("/sign-up");
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full rounded-xl px-4 py-3 text-base font-600 text-center cursor-pointer"
                    style={{ background: "var(--teal-600)", color: "#fff" }}
                  >
                    Get Started Free
                  </button>
                </div>
              </div>
            </DialogPanel>
          </Dialog>
        </header>

        {/* ══════════ HERO ══════════ */}
        <section className="relative overflow-hidden pt-32 pb-20 lg:pt-44 lg:pb-28 px-6">
          {/* Soft gradient blobs */}
          <div
            className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full opacity-[0.06]"
            style={{ background: "var(--teal-500)", filter: "blur(120px)" }}
          />
          <div
            className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full opacity-[0.05]"
            style={{ background: "var(--orange-500)", filter: "blur(100px)" }}
          />

          <div className="max-w-6xl mx-auto relative">
            <div className="grid lg:grid-cols-2 gap-14 items-center">
              {/* Left copy */}
              <div>
                <div
                  className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6"
                  style={{
                    background: "var(--teal-50)",
                    color: "var(--teal-600)",
                  }}
                >
                  <span className="text-sm">🛡️</span>
                  <span className="font-body text-sm font-600">
                    Protect the ones you love
                  </span>
                </div>

                <h1
                  className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-800 leading-[1.1] mb-6 tracking-tight"
                  style={{ color: "var(--slate-900)" }}
                >
                  Test your family
                  <br />
                  before{" "}
                  <span
                    className="relative inline-block"
                    style={{ color: "var(--teal-600)" }}
                  >
                    scammers
                    <svg
                      className="absolute -bottom-1 left-0 w-full"
                      height="8"
                      viewBox="0 0 200 8"
                      fill="none"
                    >
                      <path
                        d="M2 6C50 2 150 2 198 6"
                        stroke="var(--teal-500)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        opacity="0.35"
                      />
                    </svg>
                  </span>{" "}
                  do.
                </h1>

                <p
                  className="font-body text-lg leading-relaxed mb-8 max-w-lg"
                  style={{ color: "var(--slate-500)" }}
                >
                  Send safe, realistic phishing simulations to your loved ones.
                  See who clicks. Then teach them what to watch for — before
                  real scammers strike.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                  <button
                    onClick={() => router.push("/sign-up")}
                    className="font-body text-base font-600 px-7 py-3.5 rounded-xl cursor-pointer transition-all pulse-cta hover:-translate-y-0.5"
                    style={{
                      background: "var(--teal-600)",
                      color: "#fff",
                      boxShadow: "0 4px 16px rgba(13, 148, 136, 0.3)",
                    }}
                  >
                    Start Free — No Credit Card →
                  </button>
                  <a
                    href="#how-it-works"
                    className="font-body text-base font-500 px-7 py-3.5 rounded-xl text-center transition-all hover:border-slate-400 hover:bg-white"
                    style={{
                      border: "1.5px solid var(--slate-200)",
                      color: "var(--slate-700)",
                    }}
                  >
                    See How It Works
                  </a>
                </div>

                <div
                  className="flex flex-wrap gap-x-5 gap-y-2 font-body text-sm"
                  style={{ color: "var(--slate-500)" }}
                >
                  <span>✅ No credentials collected</span>
                  <span>✅ Education-first</span>
                  <span>✅ Family-safe</span>
                </div>
              </div>

              {/* Right — inbox mockup */}
              <div className="relative float-gentle hidden lg:block">
                <div
                  className="rounded-2xl overflow-hidden"
                  style={{
                    background: "#fff",
                    border: "1px solid var(--slate-200)",
                    boxShadow:
                      "0 20px 60px rgba(15, 23, 42, 0.06), 0 4px 16px rgba(15, 23, 42, 0.03)",
                  }}
                >
                  {/* Inbox header bar */}
                  <div
                    className="px-5 py-3 flex items-center gap-3"
                    style={{
                      borderBottom: "1px solid var(--slate-200)",
                      background: "var(--slate-50)",
                    }}
                  >
                    <div className="flex gap-1.5">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ background: "#FF5F57" }}
                      />
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ background: "#FEBC2E" }}
                      />
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ background: "#28C840" }}
                      />
                    </div>
                    <span
                      className="font-body text-xs font-500 ml-2"
                      style={{ color: "var(--slate-500)" }}
                    >
                      Dad&apos;s Inbox
                    </span>
                  </div>

                  {/* Email rows */}
                  <div>
                    <InboxRow
                      from="Amazon"
                      subject="Your order #304-1928 has shipped"
                      time="2m ago"
                      isScam
                    />
                    <InboxRow
                      from="Netflix"
                      subject="Payment method declined — update now"
                      time="18m ago"
                      isScam
                    />
                    <InboxRow
                      from="Sarah Chen"
                      subject="Re: Dinner plans for Saturday?"
                      time="1h ago"
                    />
                    <InboxRow
                      from="PayPal"
                      subject="Unusual activity on your account"
                      time="3h ago"
                      isScam
                    />
                    <InboxRow
                      from="Dr. Miller"
                      subject="Your lab results are ready"
                      time="5h ago"
                    />
                  </div>
                </div>

                {/* Floating badges */}
                <div
                  className="absolute -top-3 -right-3 rounded-xl px-3 py-2 float-gentle"
                  style={{
                    background: "#fff",
                    border: "1px solid var(--slate-200)",
                    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
                    animationDelay: "-2s",
                  }}
                >
                  <span className="text-sm">🎯</span>
                  <span
                    className="font-body text-xs font-600 ml-1.5"
                    style={{ color: "var(--teal-600)" }}
                  >
                    3 tests sent
                  </span>
                </div>
                <div
                  className="absolute -bottom-2 -left-3 rounded-xl px-3 py-2 float-gentle"
                  style={{
                    background: "#fff",
                    border: "1px solid var(--slate-200)",
                    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
                    animationDelay: "-4s",
                  }}
                >
                  <span className="text-sm">⚠️</span>
                  <span
                    className="font-body text-xs font-600 ml-1.5"
                    style={{ color: "var(--amber-500)" }}
                  >
                    Dad clicked 2
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════ STATS BAR ══════════ */}
        <section
          style={{
            borderTop: "1px solid var(--slate-200)",
            borderBottom: "1px solid var(--slate-200)",
            background: "#fff",
          }}
        >
          <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <StatBlock
              label="Families protected"
              value={<Counter end={2847} suffix="+" />}
            />
            <StatBlock
              label="Test emails sent"
              value={<Counter end={18420} />}
            />
            <StatBlock
              label="Scam clicks caught"
              value={<Counter end={7293} />}
            />
            <StatBlock
              label="People educated"
              value={<Counter end={12100} suffix="+" />}
            />
          </div>
        </section>

        {/* ══════════ PROBLEM ══════════ */}
        <Reveal>
          <section className="py-24 px-6">
            <div className="max-w-5xl mx-auto text-center">
              <SectionLabel color="var(--red-500)">THE PROBLEM</SectionLabel>
              <h2
                className="font-display text-3xl lg:text-4xl font-800 mt-3 mb-6 tracking-tight"
                style={{ color: "var(--slate-900)" }}
              >
                Scams don&apos;t look like scams anymore
              </h2>
              <p
                className="font-body text-lg mb-14 max-w-2xl mx-auto"
                style={{ color: "var(--slate-500)" }}
              >
                Today&apos;s phishing emails are nearly perfect. Your family is
                the last line of defense — and most have never practiced.
              </p>

              <div className="grid md:grid-cols-2 gap-5 text-left">
                <ProblemCard
                  emoji="🎯"
                  title="Scammers target the vulnerable"
                  desc="Parents, grandparents, and teens are top targets for phishing, fake alerts, and impersonation scams."
                />
                <ProblemCard
                  emoji="💸"
                  title="People learn after losing money"
                  desc="Most people only realize they've been scammed after money, crypto, or accounts are gone."
                />
                <ProblemCard
                  emoji="🏢"
                  title="Enterprise tools are overkill"
                  desc="Corporate phishing platforms aren't built for families. They're complex, expensive, and impersonal."
                />
                <ProblemCard
                  emoji="🤷"
                  title="No way to practice safely"
                  desc="There's no safe environment for your family to experience a fake scam and learn from it."
                />
              </div>
            </div>
          </section>
        </Reveal>

        {/* ══════════ HOW IT WORKS ══════════ */}
        <Reveal>
          <section
            id="how-it-works"
            className="py-24 px-6"
            style={{ background: "#fff" }}
          >
            <div className="max-w-6xl mx-auto text-center">
              <SectionLabel color="var(--teal-600)">HOW IT WORKS</SectionLabel>
              <h2
                className="font-display text-3xl lg:text-4xl font-800 mt-3 mb-16 tracking-tight"
                style={{ color: "var(--slate-900)" }}
              >
                Simple protection in 3 steps
              </h2>

              <div className="grid md:grid-cols-3 gap-6">
                <StepCard
                  num="01"
                  emoji="👥"
                  title="Add Participants"
                  desc="Add the email addresses of family members or friends you want to protect. They won't know they're being tested."
                  color="var(--teal-600)"
                  bg="var(--teal-50)"
                />
                <StepCard
                  num="02"
                  emoji="🎯"
                  title="Choose Brand Tests"
                  desc="Pick from realistic templates mimicking Amazon, PayPal, Netflix, banks, and more. Select which brands to test each person with."
                  color="var(--blue-500)"
                  bg="var(--blue-50)"
                />
                <StepCard
                  num="03"
                  emoji="📊"
                  title="See Results & Educate"
                  desc="Track who opened, clicked, or entered info. Then share a personalized report teaching them what to watch for."
                  color="var(--orange-500)"
                  bg="var(--orange-50)"
                />
              </div>
            </div>
          </section>
        </Reveal>

        {/* ══════════ FEATURES (Brand Library) ══════════ */}
        <Reveal>
          <section id="features" className="py-24 px-6">
            <div className="max-w-5xl mx-auto text-center">
              <SectionLabel color="var(--emerald-500)">
                BRAND LIBRARY
              </SectionLabel>
              <h2
                className="font-display text-3xl lg:text-4xl font-800 mt-3 mb-5 tracking-tight"
                style={{ color: "var(--slate-900)" }}
              >
                Realistic templates from brands they trust
              </h2>
              <p
                className="font-body text-lg mb-12 max-w-2xl mx-auto"
                style={{ color: "var(--slate-500)" }}
              >
                Each brand has multiple phishing scenarios — from easy to spot
                to frighteningly convincing.
              </p>

              <div className="flex flex-wrap justify-center gap-4">
                {[
                  { icon: "📦", name: "Amazon", count: 4 },
                  { icon: "💳", name: "PayPal", count: 3 },
                  { icon: "🎬", name: "Netflix", count: 3 },
                  { icon: "🏦", name: "Bank of America", count: 3 },
                  { icon: "📱", name: "Apple", count: 3 },
                  { icon: "₿", name: "Coinbase", count: 2 },
                ].map((brand) => (
                  <div
                    key={brand.name}
                    className="flex items-center gap-3 rounded-xl px-5 py-3 cursor-default transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    style={{
                      background: "#fff",
                      border: "1.5px solid var(--slate-200)",
                    }}
                  >
                    <span className="text-xl">{brand.icon}</span>
                    <div className="text-left">
                      <div
                        className="font-body text-sm font-600"
                        style={{ color: "var(--slate-900)" }}
                      >
                        {brand.name}
                      </div>
                      <div
                        className="font-body text-xs"
                        style={{ color: "var(--slate-500)" }}
                      >
                        {brand.count} templates
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p
                className="font-body text-sm mt-8"
                style={{ color: "var(--slate-500)" }}
              >
                + more brands added every month
              </p>
            </div>
          </section>
        </Reveal>

        {/* ══════════ SAFETY & ETHICS ══════════ */}
        <Reveal>
          <section
            className="py-24 px-6"
            style={{ background: "var(--slate-900)" }}
          >
            <div className="max-w-5xl mx-auto text-center">
              <SectionLabel color="var(--teal-500)">
                SAFETY & ETHICS
              </SectionLabel>
              <h2 className="font-display text-3xl lg:text-4xl font-800 mt-3 mb-14 tracking-tight text-white">
                Safe. Ethical. Family-first.
              </h2>

              <div className="grid md:grid-cols-3 gap-5">
                {[
                  {
                    icon: "🔒",
                    title: "No data collected",
                    desc: "We never store passwords or personal info. Only track whether they clicked.",
                  },
                  {
                    icon: "👁️",
                    title: "Always revealed",
                    desc: "Every simulation is disclosed immediately after interaction with a friendly explanation.",
                  },
                  {
                    icon: "✋",
                    title: "Consent-based",
                    desc: "You control who is tested. This is education, not deception.",
                  },
                  {
                    icon: "🫂",
                    title: "Non-judgmental",
                    desc: "Results are private and supportive. No shaming, just learning.",
                  },
                  {
                    icon: "📊",
                    title: "Privacy-first analytics",
                    desc: "Minimal tracking. We only measure what helps protect your family.",
                  },
                  {
                    icon: "🚫",
                    title: "Never real scams",
                    desc: "Simulations are harmless. No malware, no real credential harvesting.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl p-6 text-left transition-all hover:-translate-y-0.5"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <h3 className="font-body text-base font-600 mt-3 mb-1.5 text-white">
                      {item.title}
                    </h3>
                    <p
                      className="font-body text-sm leading-relaxed"
                      style={{ color: "rgba(255,255,255,0.5)" }}
                    >
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </Reveal>

        {/* ══════════ WHO IT'S FOR ══════════ */}
        <Reveal>
          <section className="py-24 px-6">
            <div className="max-w-5xl mx-auto text-center">
              <SectionLabel color="var(--orange-500)">
                WHO IT&apos;S FOR
              </SectionLabel>
              <h2
                className="font-display text-3xl lg:text-4xl font-800 mt-3 mb-12 tracking-tight"
                style={{ color: "var(--slate-900)" }}
              >
                Built for anyone who worries about someone online
              </h2>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  {
                    emoji: "👵",
                    title: "Parents & Seniors",
                    desc: "The most targeted group online",
                  },
                  {
                    emoji: "👨‍👩‍👧‍👦",
                    title: "Families",
                    desc: "Protect your whole household",
                  },
                  {
                    emoji: "🧑‍🎓",
                    title: "Teens & Students",
                    desc: "First-time internet users",
                  },
                  {
                    emoji: "💼",
                    title: "Small Teams",
                    desc: "Protect your coworkers too",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl p-6 text-center transition-all hover:-translate-y-1 hover:shadow-lg"
                    style={{
                      background: "#fff",
                      border: "1.5px solid var(--slate-200)",
                    }}
                  >
                    <span className="text-4xl block mb-3">{item.emoji}</span>
                    <h3
                      className="font-body text-base font-600 mb-1"
                      style={{ color: "var(--slate-900)" }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="font-body text-sm"
                      style={{ color: "var(--slate-500)" }}
                    >
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </Reveal>

        {/* ══════════ PRICING ══════════ */}
        <Reveal>
          <section
            id="pricing"
            className="py-24 px-6"
            style={{ background: "#fff" }}
          >
            <div className="max-w-4xl mx-auto text-center">
              <SectionLabel color="var(--teal-600)">PRICING</SectionLabel>
              <h2
                className="font-display text-3xl lg:text-4xl font-800 mt-3 mb-4 tracking-tight"
                style={{ color: "var(--slate-900)" }}
              >
                Keep your family safe
              </h2>
              <p
                className="font-body text-lg mb-14"
                style={{ color: "var(--slate-500)" }}
              >
                Start free. Upgrade when your family needs more protection.
              </p>

              <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                {/* Starter */}
                <div
                  className="rounded-2xl p-8 text-left transition-all hover:-translate-y-0.5"
                  style={{
                    background: "var(--slate-50)",
                    border: "1.5px solid var(--slate-200)",
                  }}
                >
                  <div
                    className="font-body text-sm font-600 uppercase tracking-wider mb-2"
                    style={{ color: "var(--slate-500)" }}
                  >
                    Starter
                  </div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span
                      className="font-display text-5xl font-800"
                      style={{ color: "var(--slate-900)" }}
                    >
                      Free
                    </span>
                  </div>
                  <p
                    className="font-body text-sm mb-6"
                    style={{ color: "var(--slate-500)" }}
                  >
                    Perfect to get started
                  </p>

                  <ul className="space-y-3 mb-8">
                    <PricingFeature>Up to 3 participants</PricingFeature>
                    <PricingFeature>5 test emails / month</PricingFeature>
                    <PricingFeature>3 brand templates</PricingFeature>
                    <PricingFeature>Basic results dashboard</PricingFeature>
                  </ul>

                  <button
                    onClick={() => router.push("/sign-up")}
                    className="w-full font-body text-sm font-600 py-3 rounded-xl cursor-pointer transition-all hover:bg-slate-900 hover:text-white hover:border-slate-900"
                    style={{
                      border: "1.5px solid var(--slate-200)",
                      color: "var(--slate-700)",
                      background: "#fff",
                    }}
                  >
                    Get Started
                  </button>
                </div>

                {/* Family */}
                <div
                  className="rounded-2xl p-8 text-left relative transition-all hover:-translate-y-0.5"
                  style={{
                    background: "#fff",
                    border: "2px solid var(--teal-600)",
                    boxShadow: "0 12px 40px rgba(13, 148, 136, 0.1)",
                  }}
                >
                  <div
                    className="absolute -top-3.5 right-6 font-body text-xs font-700 uppercase tracking-wider px-3 py-1 rounded-full"
                    style={{
                      background: "var(--teal-600)",
                      color: "#fff",
                    }}
                  >
                    Popular
                  </div>

                  <div
                    className="font-body text-sm font-600 uppercase tracking-wider mb-2"
                    style={{ color: "var(--teal-600)" }}
                  >
                    Family
                  </div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span
                      className="font-display text-5xl font-800"
                      style={{ color: "var(--slate-900)" }}
                    >
                      $9
                    </span>
                    <span
                      className="font-body text-base"
                      style={{ color: "var(--slate-500)" }}
                    >
                      / month
                    </span>
                  </div>
                  <p
                    className="font-body text-sm mb-6"
                    style={{ color: "var(--slate-500)" }}
                  >
                    Billed monthly, cancel anytime
                  </p>

                  <ul className="space-y-3 mb-8">
                    <PricingFeature>Up to 15 participants</PricingFeature>
                    <PricingFeature>Unlimited test emails</PricingFeature>
                    <PricingFeature>All brand templates</PricingFeature>
                    <PricingFeature>Detailed analytics</PricingFeature>
                    <PricingFeature>
                      Education reports for each person
                    </PricingFeature>
                  </ul>

                  <button
                    onClick={() => router.push("/sign-up")}
                    className="w-full font-body text-sm font-600 py-3 rounded-xl cursor-pointer transition-all hover:opacity-90"
                    style={{
                      background: "var(--teal-600)",
                      color: "#fff",
                      boxShadow: "0 2px 10px rgba(13, 148, 136, 0.25)",
                    }}
                  >
                    Start Free Trial →
                  </button>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* ══════════ FAQ ══════════ */}
        <Reveal>
          <section id="faq" className="py-24 px-6">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-14">
                <SectionLabel color="var(--slate-500)">FAQ</SectionLabel>
                <h2
                  className="font-display text-3xl lg:text-4xl font-800 mt-3 tracking-tight"
                  style={{ color: "var(--slate-900)" }}
                >
                  Common questions
                </h2>
              </div>

              <div className="space-y-3">
                {[
                  {
                    q: "Is this legal and ethical?",
                    a: "Yes. All simulations are consent-based and revealed immediately after interaction. We're an education tool, not a hacking tool.",
                  },
                  {
                    q: "Will this embarrass my family?",
                    a: "No. All feedback is private, supportive, and non-judgmental. The goal is learning, not shaming.",
                  },
                  {
                    q: "Do you collect passwords or personal data?",
                    a: "Never. We only track whether someone opened, clicked, or ignored. No credentials are ever stored.",
                  },
                  {
                    q: "Can this be misused?",
                    a: "We restrict usage to consent-based testing. All tests are revealed, and we monitor for abuse.",
                  },
                  {
                    q: "What happens when someone clicks?",
                    a: "They see a friendly education page explaining what red flags they missed, with tips to spot real scams.",
                  },
                  {
                    q: "Can I cancel anytime?",
                    a: "Yes. The Family plan is billed monthly with no contracts. Cancel in one click from your dashboard.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="rounded-xl overflow-hidden transition-all"
                    style={{
                      border: "1.5px solid var(--slate-200)",
                      background: openFaq === i ? "#fff" : "transparent",
                    }}
                  >
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full flex items-center justify-between px-6 py-4 cursor-pointer text-left"
                    >
                      <span
                        className="font-body text-base font-600"
                        style={{ color: "var(--slate-900)" }}
                      >
                        {item.q}
                      </span>
                      <span
                        className="text-lg transition-transform duration-200 ml-4 shrink-0"
                        style={{
                          color: "var(--slate-500)",
                          transform:
                            openFaq === i ? "rotate(45deg)" : "rotate(0)",
                        }}
                      >
                        +
                      </span>
                    </button>
                    <div
                      className="overflow-hidden transition-all duration-300"
                      style={{
                        maxHeight: openFaq === i ? "200px" : "0",
                        opacity: openFaq === i ? 1 : 0,
                      }}
                    >
                      <p
                        className="font-body text-sm leading-relaxed px-6 pb-4"
                        style={{ color: "var(--slate-500)" }}
                      >
                        {item.a}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </Reveal>

        {/* ══════════ FINAL CTA ══════════ */}
        <section
          className="py-24 px-6 relative overflow-hidden"
          style={{ background: "var(--slate-900)" }}
        >
          <div
            className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full opacity-[0.07]"
            style={{ background: "var(--teal-500)", filter: "blur(100px)" }}
          />
          <div className="max-w-3xl mx-auto text-center relative">
            <span className="text-5xl block mb-6">🎣</span>
            <h2 className="font-display text-3xl lg:text-4xl font-800 mb-5 tracking-tight text-white">
              Don&apos;t wait until someone gets scammed.
            </h2>
            <p
              className="font-body text-lg mb-10"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              Start with a free test today. It takes 30 seconds.
            </p>
            <button
              onClick={() => router.push("/sign-up")}
              className="font-body text-base font-600 px-8 py-4 rounded-xl cursor-pointer transition-all pulse-cta hover:-translate-y-0.5"
              style={{
                background: "var(--teal-600)",
                color: "#fff",
                boxShadow: "0 4px 20px rgba(13, 148, 136, 0.35)",
              }}
            >
              Protect Your Family — It&apos;s Free →
            </button>
          </div>
        </section>

        {/* ══════════ FOOTER ══════════ */}
        <footer
          style={{
            background: "#0c1220",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div className="max-w-6xl mx-auto px-6 py-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎣</span>
                <span className="font-display text-lg font-700 text-white">
                  SpamTheFam
                </span>
                <span
                  className="font-body text-sm ml-2"
                  style={{ color: "rgba(255,255,255,0.35)" }}
                >
                  For families, not hackers.
                </span>
              </div>

              <div className="flex gap-8">
                {["About", "Privacy & Ethics", "Contact", "Terms"].map(
                  (link) => (
                    <a
                      key={link}
                      href="#"
                      className="font-body text-sm transition-colors hover:text-white/80"
                      style={{ color: "rgba(255,255,255,0.4)" }}
                    >
                      {link}
                    </a>
                  ),
                )}
              </div>
            </div>
            <div
              className="font-body text-xs mt-8 text-center"
              style={{ color: "rgba(255,255,255,0.2)" }}
            >
              © {new Date().getFullYear()} SpamTheFam. All rights reserved.
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}

/* ══════════════════════════════════════════
   COMPONENTS
   ══════════════════════════════════════════ */

function Reveal({ children }: { children: React.ReactNode }) {
  const { ref, visible } = useReveal(0.1);
  return (
    <div ref={ref} className={`reveal-section ${visible ? "visible" : ""}`}>
      {children}
    </div>
  );
}

function SectionLabel({
  children,
  color,
}: {
  children: React.ReactNode;
  color: string;
}) {
  return (
    <span
      className="font-body text-sm font-600 uppercase tracking-wider"
      style={{ color }}
    >
      {children}
    </span>
  );
}

function StatBlock({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div
        className="font-display text-3xl font-800"
        style={{ color: "var(--slate-900)" }}
      >
        {value}
      </div>
      <div
        className="font-body text-sm mt-1"
        style={{ color: "var(--slate-500)" }}
      >
        {label}
      </div>
    </div>
  );
}

function InboxRow({
  from,
  subject,
  time,
  isScam,
}: {
  from: string;
  subject: string;
  time: string;
  isScam?: boolean;
}) {
  return (
    <div
      className="inbox-row flex items-center gap-3 px-5 py-3.5 cursor-default"
      style={{ borderBottom: "1px solid var(--slate-100)" }}
    >
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-700 shrink-0"
        style={{
          background: isScam ? "var(--red-50)" : "var(--slate-100)",
          color: isScam ? "var(--red-500)" : "var(--slate-500)",
        }}
      >
        {from[0]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="font-body text-sm font-600 truncate"
            style={{ color: "var(--slate-900)" }}
          >
            {from}
          </span>
          {isScam && (
            <span
              className="shrink-0 text-[10px] font-700 px-1.5 py-0.5 rounded"
              style={{ background: "var(--red-50)", color: "var(--red-500)" }}
            >
              TEST
            </span>
          )}
        </div>
        <p
          className="font-body text-xs truncate"
          style={{ color: "var(--slate-500)" }}
        >
          {subject}
        </p>
      </div>
      <span
        className="font-body text-[11px] shrink-0"
        style={{ color: "var(--slate-500)" }}
      >
        {time}
      </span>
    </div>
  );
}

function ProblemCard({
  emoji,
  title,
  desc,
}: {
  emoji: string;
  title: string;
  desc: string;
}) {
  return (
    <div
      className="rounded-xl p-6 text-left transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-teal-400"
      style={{
        background: "#fff",
        border: "1.5px solid var(--slate-200)",
      }}
    >
      <span className="text-2xl">{emoji}</span>
      <h3
        className="font-body text-base font-600 mt-3 mb-1.5"
        style={{ color: "var(--slate-900)" }}
      >
        {title}
      </h3>
      <p
        className="font-body text-sm leading-relaxed"
        style={{ color: "var(--slate-500)" }}
      >
        {desc}
      </p>
    </div>
  );
}

function StepCard({
  num,
  emoji,
  title,
  desc,
  color,
  bg,
}: {
  num: string;
  emoji: string;
  title: string;
  desc: string;
  color: string;
  bg: string;
}) {
  return (
    <div
      className="rounded-xl p-6 text-left transition-all hover:-translate-y-1 hover:shadow-lg"
      style={{
        background: "var(--slate-50)",
        border: "1.5px solid var(--slate-200)",
      }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
          style={{ background: bg }}
        >
          {emoji}
        </div>
        <span className="font-display text-xs font-700" style={{ color }}>
          {num}
        </span>
      </div>
      <h3
        className="font-body text-base font-600 mb-2"
        style={{ color: "var(--slate-900)" }}
      >
        {title}
      </h3>
      <p
        className="font-body text-sm leading-relaxed"
        style={{ color: "var(--slate-500)" }}
      >
        {desc}
      </p>
    </div>
  );
}

function PricingFeature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <span
        className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-700 shrink-0"
        style={{ background: "var(--teal-50)", color: "var(--teal-600)" }}
      >
        ✓
      </span>
      <span className="font-body text-sm" style={{ color: "var(--slate-700)" }}>
        {children}
      </span>
    </li>
  );
}

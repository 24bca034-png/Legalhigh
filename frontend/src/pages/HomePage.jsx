import { Link } from 'react-router-dom';
import { Scale, ShieldCheck, FileText, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500 text-slate-950 p-2 rounded-lg">
              <Scale className="w-6 h-6" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-wide">LEGALHIGH</span>
          </div>
          <nav className="flex items-center gap-4" aria-label="Main Navigation">
            <Link to="/login" className="text-sm font-medium text-slate-200 hover:text-amber-400">
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400"
            >
              Register
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-slate-900 text-white py-20 px-6">
          <div className="max-w-5xl mx-auto text-center">
            <p className="text-amber-400 font-semibold text-sm uppercase tracking-widest mb-3">
              Corporate Law Firm &bull; Order &amp; GST Invoice Portal
            </p>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Trusted Corporate Legal Advisory, Simplified Billing &amp; GST Compliance
            </h1>
            <p className="text-slate-300 text-lg max-w-2xl mx-auto mb-8">
              Engage Legalhigh for corporate retainers, M&amp;A due diligence, contract drafting, and IP
              filings with transparent order tracking and automated GST-compliant invoicing.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400"
              >
                <span>Client &amp; Admin Portal</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/register"
                className="px-6 py-3 rounded-lg border border-slate-600 text-white font-semibold hover:bg-slate-800"
              >
                Create Client Account
              </Link>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto py-16 px-6 grid md:grid-cols-3 gap-8">
          <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <ShieldCheck className="w-8 h-8 text-slate-900 mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold mb-2">Corporate &amp; M&amp;A Advisory</h2>
            <p className="text-slate-600 text-sm">
              End-to-end legal retainers, board resolutions, and due diligence packages tailored for
              growing enterprises.
            </p>
          </article>
          <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <FileText className="w-8 h-8 text-slate-900 mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold mb-2">Automated GST Invoicing</h2>
            <p className="text-slate-600 text-sm">
              Instant CGST/SGST and IGST calculation with downloadable PDF tax invoices and
              financial-year sequential numbering.
            </p>
          </article>
          <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <Scale className="w-8 h-8 text-slate-900 mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold mb-2">Transparent Order &amp; Refunds</h2>
            <p className="text-slate-600 text-sm">
              Real-time order status tracking from confirmation to delivery, plus streamlined refund
              requests.
            </p>
          </article>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-sm">
        &copy; {new Date().getFullYear()} LEGALHIGH Corporate Law Firm. All rights reserved.
      </footer>
    </div>
  );
}

'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';

function EnquireContent() {
  const searchParams = useSearchParams();
  const sourceParam = searchParams.get('src') || searchParams.get('ref') || 'direct-link';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          sourceLink: sourceParam,
          message,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setSubmitted(true);
      } else {
        setError(json.message || 'Please check your details and try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-onyx text-ivory flex flex-col items-center justify-center p-4 sm:p-6 relative">
      <div className="absolute top-6 left-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-muted hover:text-gold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Website
        </Link>
      </div>

      <div className="w-full max-w-lg bg-warm-black border border-gold/25 rounded-2xl p-8 sm:p-10 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <span className="font-jost text-[10px] uppercase tracking-[0.3em] text-gold">
            Anubhuti Agnihotri
          </span>
          <h1 className="font-cormorant text-3xl sm:text-4xl text-ivory font-light">
            Connect &amp; Enquire
          </h1>
          <p className="font-jost text-xs text-muted font-light">
            Share your contact details below and we will reach out to you personally.
          </p>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h2 className="font-cormorant text-2xl text-ivory">Enquiry Received</h2>
            <p className="font-jost text-xs text-muted">
              Thank you for reaching out. Anubhuti will get back to you shortly.
            </p>
            <Link
              href="/"
              className="inline-block mt-4 px-6 py-2.5 bg-gold text-onyx text-xs uppercase tracking-widest font-semibold rounded-lg"
            >
              Return Home
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full bg-onyx border border-gold/20 rounded-lg px-3.5 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full bg-onyx border border-gold/20 rounded-lg px-3.5 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-onyx border border-gold/20 rounded-lg px-3.5 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">
                Message (Optional)
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your event or enquiry..."
                className="w-full bg-onyx border border-gold/20 rounded-lg px-3.5 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-950/40 border border-red-500/40 text-red-200 text-xs rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-gold text-onyx font-jost text-xs uppercase tracking-[0.2em] font-semibold rounded-lg hover:bg-gold-light transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Submit Enquiry
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function EnquirePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-onyx flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      }
    >
      <EnquireContent />
    </Suspense>
  );
}

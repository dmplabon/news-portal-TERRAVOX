import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { isValidEmail } from '../utils/newsLogic';
import { BrandLogo } from './BrandLogo';

interface AuthModalProps {
  mode: 'signin' | 'subscribe' | null;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ mode, onClose }) => {
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState<'monthly' | 'annual'>('annual');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!mode) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'signin' ? 'Sign in to TERRAVOX' : 'Subscribe to TERRAVOX'}
      className="fixed inset-0 z-50 bg-[#0B1220]/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-lg border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#FFFFFF] dark:bg-[#111A2E] p-6 sm:p-7 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10 mb-5">
          <BrandLogo compact />
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setError('');
              onClose();
            }}
            aria-label="Close modal"
            className="p-1.5 rounded hover:bg-[#0B1220]/5 dark:hover:bg-[#F7F5F0]/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-4 text-center space-y-3">
            <CheckCircle2 className="w-9 h-9 text-[#14B8A6] mx-auto" />
            <h2 className="font-editorial text-2xl font-semibold">
              {mode === 'signin' ? 'Sign-In Link Sent' : 'Welcome to TERRAVOX'}
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
              {mode === 'signin'
                ? `Check ${email} for your passwordless reader sign-in link.`
                : `Your ${plan} All-Access pass for ${email} is ready to activate.`}
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="mt-2 px-5 py-2 rounded bg-[#FF4B2B] text-white text-xs font-semibold cursor-pointer"
            >
              Return to Reading
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
              {mode === 'signin' ? 'Sign in to your account' : 'Support Independent Reporting'}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              {mode === 'signin'
                ? 'Sync your saved dispatches and morning briefings across devices.'
                : 'Unlimited access to six global bureaus, market data, and deep-dive reports.'}
            </p>

            {mode === 'subscribe' && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPlan('annual')}
                  className={`p-3 rounded border text-left cursor-pointer ${
                    plan === 'annual'
                      ? 'border-[#FF4B2B] bg-[#FF4B2B]/5'
                      : 'border-[#0B1220]/15 dark:border-[#F7F5F0]/15'
                  }`}
                >
                  <div className="text-xs font-semibold">Annual Pass</div>
                  <div className="font-mono-tabular text-sm font-bold mt-0.5">$79 / yr</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPlan('monthly')}
                  className={`p-3 rounded border text-left cursor-pointer ${
                    plan === 'monthly'
                      ? 'border-[#FF4B2B] bg-[#FF4B2B]/5'
                      : 'border-[#0B1220]/15 dark:border-[#F7F5F0]/15'
                  }`}
                >
                  <div className="text-xs font-semibold">Monthly Pass</div>
                  <div className="font-mono-tabular text-sm font-bold mt-0.5">$9 / mo</div>
                </button>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold mb-1">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reader@domain.com"
                className="w-full px-3.5 py-2.5 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0]/40 dark:bg-[#0B1220] text-sm"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-[#FF4B2B]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded bg-[#FF4B2B] hover:bg-[#E03B1D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {mode === 'signin' ? 'Continue with Email' : 'Start Digital Subscription'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

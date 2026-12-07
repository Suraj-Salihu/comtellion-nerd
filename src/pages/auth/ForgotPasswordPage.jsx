import { useState } from 'react';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { isSupabaseConfigured, supabaseConfigurationError } from '../../lib/supabase';

export default function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setIsError(false);
    setSubmitting(true);
    try {
      await sendPasswordReset(email.trim());
      setMessage('If an account exists for that email, a password reset link will be sent.');
    } catch (error) {
      setIsError(true);
      setMessage(error.message || 'Unable to send the reset link. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-[32px] bg-white p-8 shadow-xl sm:p-10">
      <div className="mb-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
          <KeyRound className="h-6 w-6" />
        </div>
        <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Reset access</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">Forgot your password?</h1>
      </div>

      {!isSupabaseConfigured && <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="status">Password reset is unavailable: {supabaseConfigurationError}</p>}
      {message && <p className={`mb-5 rounded-xl border p-3 text-sm ${isError ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`} role={isError ? 'alert' : 'status'}>{message}</p>}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          Email address
          <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" placeholder="name@example.com" />
        </label>

        <button type="submit" disabled={submitting} className="w-full rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:cursor-wait disabled:opacity-60">
          {submitting ? 'Sending…' : 'Send reset link'}
        </button>
      </form>

      <Link to="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" />
        Back to login
      </Link>
    </div>
  );
}

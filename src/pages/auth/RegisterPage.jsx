import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { isSupabaseConfigured, supabaseConfigurationError } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

export default function RegisterPage() {
  const { signUp } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '', acceptedTerms: false });
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const updateField = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setIsError(false);
    if (form.password !== form.confirmPassword) {
      setIsError(true);
      setMessage('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const { session } = await signUp({
        email: form.email.trim(),
        password: form.password,
        fullName: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
        phone: form.phone.trim(),
      });
      setMessage(session ? 'Your account was created. You can now sign in.' : 'Account created. Check your email to confirm your address before signing in.');
      setForm((current) => ({ ...current, password: '', confirmPassword: '' }));
    } catch (error) {
      setIsError(true);
      setMessage(error.message || 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl rounded-[32px] bg-white p-8 shadow-xl sm:p-10">
      <div className="mb-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Create account</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">Register for the Comtellion NERD Portal</h1>
      </div>

      {!isSupabaseConfigured && (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="status">
          Account registration is unavailable: {supabaseConfigurationError}
        </p>
      )}
      {message && (
        <p className={`mb-5 rounded-xl border p-3 text-sm ${isError ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`} role={isError ? 'alert' : 'status'}>
          {message}
        </p>
      )}

      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            First name
            <input name="firstName" required autoComplete="given-name" value={form.firstName} onChange={updateField} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Last name
            <input name="lastName" required autoComplete="family-name" value={form.lastName} onChange={updateField} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
          </label>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Email address
            <input name="email" type="email" required autoComplete="email" value={form.email} onChange={updateField} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Phone number
            <input name="phone" type="tel" required autoComplete="tel" value={form.phone} onChange={updateField} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
          </label>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Password
            <input name="password" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={updateField} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Confirm password
            <input name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" value={form.confirmPassword} onChange={updateField} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
          </label>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          <label className="flex items-start gap-3">
            <input name="acceptedTerms" type="checkbox" required checked={form.acceptedTerms} onChange={updateField} className="mt-1 rounded border-slate-300" />
            <span>I agree to the terms and privacy policy.</span>
          </label>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          Your customer account will be created using Supabase Auth.
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={submitting} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:cursor-wait disabled:opacity-60">
            {submitting ? 'Creating account…' : 'Create account'}
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link to="/login" className="flex flex-1 items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:border-slate-300">
            Back to login
          </Link>
        </div>
      </form>
    </div>
  );
}

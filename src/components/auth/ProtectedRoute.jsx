import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, profile, loading, error } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="p-8 text-center text-sm text-slate-600" role="status">Checking your account…</p>;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (error || !profile) {
    return (
      <section className="mx-auto mt-12 max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900" role="alert">
        <h1 className="font-bold">Unable to load your account</h1>
        <p className="mt-2 text-sm">{error || 'Your account profile is not available.'}</p>
      </section>
    );
  }

  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return (
      <section className="mx-auto mt-12 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center">
        <h1 className="text-xl font-bold text-slate-900">You don’t have access to this area</h1>
        <p className="mt-2 text-sm text-slate-600">Sign in with an account that has the required role.</p>
        <Link to="/" className="mt-4 inline-block font-semibold text-indigo-700">Return to the homepage</Link>
      </section>
    );
  }

  return <Outlet />;
}

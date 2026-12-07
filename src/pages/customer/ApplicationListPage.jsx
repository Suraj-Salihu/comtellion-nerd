import { useEffect, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardHeader from '../../components/layout/DashboardHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../hooks/useAuth';
import { getCustomerApplications } from '../../services/applicationService';

function formatDate(value) {
  return new Date(value).toLocaleDateString();
}

function getApplicantName(applicationData) {
  return [
    applicationData?.title,
    applicationData?.firstName,
    applicationData?.middleName,
    applicationData?.surname,
  ].filter(Boolean).join(' ');
}

export default function ApplicationListPage() {
  const { user } = useAuth();
  const [loadState, setLoadState] = useState({ ownerId: '', applications: [], loading: true, error: '' });
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    getCustomerApplications(user.id)
      .then((data) => {
        if (active) setLoadState({ ownerId: user.id, applications: data, loading: false, error: '' });
      })
      .catch((loadError) => {
        if (active) {
          setLoadState({
            ownerId: user.id,
            applications: [],
            loading: false,
            error: loadError.message || 'Unable to load your applications.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [user.id]);

  const loading = loadState.ownerId !== user.id || loadState.loading;
  const error = loadState.ownerId === user.id ? loadState.error : '';
  const applications = loadState.ownerId === user.id ? loadState.applications : [];

  const search = query.trim().toLowerCase();
  const filtered = !search ? applications : applications.filter((application) => {
    const applicationData = application.application_data || {};
    return [
      application.reference,
      getApplicantName(applicationData),
      applicationData.institution,
      applicationData.courseOfStudy,
    ].some((value) => String(value || '').toLowerCase().includes(search));
  });

  return (
    <div>
      <DashboardHeader title="My Applications" subtitle="Track and manage your registrations" />

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500">
            <Search className="h-4 w-4" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search reference, name, or institution"
              aria-label="Search applications"
              className="w-full bg-transparent outline-none placeholder:text-slate-400 sm:w-80"
            />
          </label>
        </div>

        {loading && <p className="py-8 text-center text-sm text-slate-500">Loading applications…</p>}
        {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
        {!loading && !error && filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            {applications.length ? 'No applications match your search.' : 'You have not submitted an application yet.'}
          </p>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm text-slate-700">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-3 pr-4 font-medium">Reference</th>
                  <th className="pb-3 pr-4 font-medium">Applicant</th>
                  <th className="pb-3 pr-4 font-medium">Submitted</th>
                  <th className="pb-3 pr-4 font-medium">Payment</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 pr-4 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((application) => (
                  <tr key={application.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-4 pr-4 font-semibold text-slate-900">{application.reference}</td>
                    <td className="py-4 pr-4">{getApplicantName(application.application_data)}</td>
                    <td className="py-4 pr-4">{formatDate(application.created_at)}</td>
                    <td className="py-4 pr-4"><StatusBadge status={application.payment_status} type="payment" /></td>
                    <td className="py-4 pr-4"><StatusBadge status={application.status} /></td>
                    <td className="py-4 pr-4">
                      <Link
                        to={`/customer/applications/${application.id}`}
                        className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1.5 text-indigo-700"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

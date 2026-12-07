import { useEffect, useState } from 'react';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../hooks/useAuth';
import {
  createApplicationDocumentDownloadUrl,
  getCustomerApplication,
} from '../../services/applicationService';

function formatDate(value) {
  return new Date(value).toLocaleString();
}

function formatBytes(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getApplicantName(data) {
  return [data.title, data.firstName, data.middleName, data.surname].filter(Boolean).join(' ');
}

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [loadState, setLoadState] = useState({ requestKey: '', application: null, loading: true, error: '' });
  const [downloadUrls, setDownloadUrls] = useState({});
  const [downloadingId, setDownloadingId] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const requestKey = `${user.id}:${id}`;

  useEffect(() => {
    let active = true;
    getCustomerApplication(user.id, id)
      .then((data) => {
        if (active) setLoadState({ requestKey, application: data, loading: false, error: '' });
      })
      .catch((loadError) => {
        if (active) {
          setLoadState({
            requestKey,
            application: null,
            loading: false,
            error: loadError.message || 'Unable to load this application.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id, requestKey, user.id]);

  const loading = loadState.requestKey !== requestKey || loadState.loading;
  const error = loadState.requestKey === requestKey ? loadState.error : '';
  const application = loadState.requestKey === requestKey ? loadState.application : null;

  const downloadDocument = async (documentRecord) => {
    setDownloadError('');
    setDownloadingId(documentRecord.id);
    try {
      const signedUrl = await createApplicationDocumentDownloadUrl(documentRecord.object_path);
      setDownloadUrls((current) => ({ ...current, [documentRecord.id]: signedUrl }));
    } catch (urlError) {
      setDownloadError(urlError.message || 'Unable to create a secure document link.');
    } finally {
      setDownloadingId('');
    }
  };

  if (loading) {
    return <p className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading application…</p>;
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center">
        <h1 className="text-xl font-bold text-rose-900">Unable to load application</h1>
        <p role="alert" className="mt-2 text-sm text-rose-800">{error}</p>
        <Link to="/customer/applications" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700">
          <ArrowLeft className="h-4 w-4" /> Back to applications
        </Link>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Application not found</h1>
        <p className="mt-2 text-slate-600">This application may not exist or you may not have access to it.</p>
        <Link to="/customer/applications" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700">
          <ArrowLeft className="h-4 w-4" /> Back to applications
        </Link>
      </div>
    );
  }

  const data = application.application_data || {};
  const details = [
    ['Applicant', getApplicantName(data)],
    ['Email', data.email],
    ['Phone', data.phone],
    ['Date of birth', data.dateOfBirth],
    ['NIN', data.nin ? `•••••••${String(data.nin).slice(-4)}` : 'Not provided'],
    ['Institution', data.institution],
    ['Faculty / Department', [data.faculty, data.department].filter(Boolean).join(' / ')],
    ['Programme', [data.programmeCategory, data.programmeType].filter(Boolean).join(' · ')],
    ['Matriculation number', data.matricNumber],
    ['Course of study', data.courseOfStudy],
    ['Project topic', data.projectTopic],
  ];

  return (
    <div className="space-y-6">
      <Link to="/customer/applications" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-800">
        <ArrowLeft className="h-4 w-4" /> Back to applications
      </Link>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">Application details</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{application.reference}</h1>
            <p className="mt-1 text-sm text-slate-500">Submitted {formatDate(application.created_at)}</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={application.status} />
            <StatusBadge status={application.payment_status} type="payment" />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Application information</h2>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-slate-50 p-4">
              <dt className="text-sm text-slate-500">{label}</dt>
              <dd className="mt-1 break-words font-semibold text-slate-900">{value || 'Not provided'}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Submitted documents</h2>
        {downloadError && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{downloadError}</p>}
        <div className="mt-5 space-y-3">
          {application.documents.map((documentRecord) => (
            <div key={documentRecord.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="h-4 w-4 shrink-0 text-slate-500" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-700">{documentRecord.file_name}</p>
                  <p className="text-xs text-slate-500">{formatBytes(documentRecord.file_size)}</p>
                </div>
                <StatusBadge status={documentRecord.status} />
              </div>
              {downloadUrls[documentRecord.id] ? (
                <a
                  href={downloadUrls[documentRecord.id]}
                  download={documentRecord.file_name}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700"
                >
                  <Download className="h-4 w-4" /> Download
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => downloadDocument(documentRecord)}
                  disabled={downloadingId === documentRecord.id}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 disabled:opacity-60"
                >
                  <Download className="h-4 w-4" /> {downloadingId === documentRecord.id ? 'Preparing…' : 'Get secure link'}
                </button>
              )}
            </div>
          ))}
          {application.documents.length === 0 && <p className="text-sm text-slate-500">No documents are attached to this application.</p>}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Application updates</h2>
          <div className="mt-5 space-y-4">
            {application.history.map((event) => (
              <div key={event.id} className="flex gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-600" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={event.to_status} />
                    <span className="text-xs text-slate-500">{formatDate(event.created_at)}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{event.note || 'Application status updated.'}</p>
                </div>
              </div>
            ))}
            {application.history.length === 0 && <p className="text-sm text-slate-500">No status updates yet.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Payment information</h2>
          <div className="mt-5 flex items-center justify-between rounded-2xl bg-slate-50 p-3">
            <span className="text-slate-500">Status</span>
            <StatusBadge status={application.payment_status} type="payment" />
          </div>
          <p className="mt-4 text-sm text-slate-500">Payment processing is not connected yet. No payment has been taken for this application.</p>
        </section>
      </div>
    </div>
  );
}

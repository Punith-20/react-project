import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, CornerDownRight } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

export default function CustomerEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/enquiries')
      .then((res) => setEnquiries(res.data.enquiries || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      role="customer"
      title="My Enquiries"
      subtitle="Review questions you sent to property owners and their direct replies."
    >
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : enquiries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <h3 className="text-base font-bold text-slate-900">No enquiries sent yet</h3>
          <p className="text-xs text-slate-500">Open any property listing to ask the owner a question.</p>
          <Link to="/properties" className="inline-block px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-semibold">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div key={enq.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-700" />
                  <Link
                    to={`/properties/${enq.propertyId}`}
                    className="font-bold text-sm text-slate-900 hover:text-emerald-700"
                  >
                    {enq.propertyTitle}
                  </Link>
                  <span className="text-xs text-slate-400">· {enq.subject}</span>
                </div>
                <StatusBadge status={enq.status} />
              </div>

              <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100">
                {enq.message}
              </p>

              {enq.reply ? (
                <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900">
                  <CornerDownRight className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                  <div>
                    <div className="font-bold">Owner Reply</div>
                    <p className="mt-0.5">{enq.reply}</p>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-400">Awaiting owner response...</div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Eye, Star } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api, { FALLBACK_PROPERTY_IMAGE, formatCurrency } from '../../services/api';

export default function AdminApprovals() {
  const [properties, setProperties] = useState([]);
  const [tab, setTab] = useState('pending');

  const loadAll = () => {
    api.get('/properties', { params: { includeAll: 'true' } }).then((res) => {
      setProperties(res.data.properties || []);
    });
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateApproval = async (id, approvalStatus) => {
    await api.patch(`/admin/properties/${id}/approval`, { approvalStatus });
    loadAll();
  };

  const toggleFeatured = async (p) => {
    await api.patch(`/admin/properties/${p.id}/approval`, { isFeatured: !p.isFeatured });
    loadAll();
  };

  const filtered = properties.filter((p) => p.approvalStatus === tab);
  const counts = {
    pending: properties.filter((p) => p.approvalStatus === 'pending').length,
    approved: properties.filter((p) => p.approvalStatus === 'approved').length,
    denied: properties.filter((p) => p.approvalStatus === 'denied').length
  };

  return (
    <DashboardLayout
      role="admin"
      title="Property Upload Approvals"
      subtitle="Moderate incoming owner property listings before publishing to the public marketplace."
    >
      <div className="space-y-5">
        {/* Tabs matching RentOut reference */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'pending', label: `Need Approval (${counts.pending})` },
            { id: 'approved', label: `Approved Properties (${counts.approved})` },
            { id: 'denied', label: `Denied Properties (${counts.denied})` }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                tab === t.id
                  ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-teal-700 text-white text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">SL No</th>
                  <th className="py-3 px-4">Title &amp; Owner</th>
                  <th className="py-3 px-4">Image</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Bed / Bath</th>
                  <th className="py-3 px-4">Featured</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-500">
                      No properties in this queue.
                    </td>
                  </tr>
                ) : (
                  filtered.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-semibold text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{p.title}</div>
                        <div className="text-slate-400">
                          {p.ownerName || 'Owner'} · {p.city}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <img
                          src={p.images?.[0] || FALLBACK_PROPERTY_IMAGE}
                          alt={p.title}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                          }}
                          className="w-12 h-9 rounded-lg object-cover border border-slate-200"
                        />
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {formatCurrency(p.price, p.listingType)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {p.bedrooms} bd / {p.bathrooms} ba
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => toggleFeatured(p)}
                          className={`p-1.5 rounded-lg border ${
                            p.isFeatured
                              ? 'bg-amber-50 border-amber-300 text-amber-500'
                              : 'border-slate-200 text-slate-300 hover:text-slate-500'
                          }`}
                          title="Toggle featured"
                        >
                          <Star className={`w-3.5 h-3.5 ${p.isFeatured ? 'fill-amber-400' : ''}`} />
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={p.approvalStatus} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {p.approvalStatus !== 'approved' && (
                            <button
                              onClick={() => updateApproval(p.id, 'approved')}
                              className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                              title="Approve"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <Link
                            to={`/properties/${p.id}`}
                            className="p-1.5 rounded-lg bg-sky-600 text-white hover:bg-sky-700"
                            title="Preview"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          {p.approvalStatus !== 'denied' && (
                            <button
                              onClick={() => updateApproval(p.id, 'denied')}
                              className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700"
                              title="Deny"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

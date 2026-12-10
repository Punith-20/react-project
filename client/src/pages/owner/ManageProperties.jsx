import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2, Eye, Building2, Tag, KeyRound, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api, { FALLBACK_PROPERTY_IMAGE, formatCurrency } from '../../services/api';

export default function ManageProperties() {
  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchMine = () => {
    api.get('/properties/mine').then((res) => setProperties(res.data.properties || []));
  };

  useEffect(() => {
    fetchMine();
  }, []);

  const toggleStatus = async (prop) => {
    const nextStatus = prop.status === 'Sold/Rented' ? (prop.listingType === 'rent' ? 'For Rent' : 'For Sale') : 'Sold/Rented';
    await api.put(`/properties/${prop.id}`, { status: nextStatus });
    fetchMine();
  };

  const deleteProp = async (id) => {
    await api.delete(`/properties/${id}`);
    fetchMine();
  };

  const filtered = properties.filter((p) => {
    const matchText =
      !search.trim() ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.city.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchText && matchStatus;
  });

  const forSaleCount = properties.filter((p) => p.status === 'For Sale').length;
  const forRentCount = properties.filter((p) => p.status === 'For Rent').length;
  const closedCount = properties.filter((p) => p.status === 'Sold/Rented').length;

  return (
    <DashboardLayout
      role="owner"
      title="Manage Properties"
      subtitle="Update availability status, monitor approval state, or remove listings."
      actions={
        <Link
          to="/owner/add-property"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add New Property
        </Link>
      }
    >
      <div className="space-y-6">
        {/* PrimeEstate Gradient KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl p-5 text-white bg-gradient-to-r from-indigo-600 to-blue-600 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs opacity-90">Total Properties</div>
              <div className="text-2xl font-bold mt-1">{properties.length}</div>
            </div>
            <Building2 className="w-8 h-8 opacity-80" />
          </div>
          <div className="rounded-2xl p-5 text-white bg-gradient-to-r from-sky-500 to-blue-500 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs opacity-90">For Sale</div>
              <div className="text-2xl font-bold mt-1">{forSaleCount}</div>
            </div>
            <Tag className="w-8 h-8 opacity-80" />
          </div>
          <div className="rounded-2xl p-5 text-white bg-gradient-to-r from-emerald-500 to-teal-600 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs opacity-90">For Rent</div>
              <div className="text-2xl font-bold mt-1">{forRentCount}</div>
            </div>
            <KeyRound className="w-8 h-8 opacity-80" />
          </div>
          <div className="rounded-2xl p-5 text-white bg-gradient-to-r from-violet-600 to-purple-600 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs opacity-90">Sold / Rented</div>
              <div className="text-2xl font-bold mt-1">{closedCount}</div>
            </div>
            <CheckCircle2 className="w-8 h-8 opacity-80" />
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3 shadow-sm">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, address, city..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="For Sale">For Sale</option>
            <option value="For Rent">For Rent</option>
            <option value="Sold/Rented">Sold/Rented</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Property</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Specs</th>
                  <th className="py-3 px-4">Listing Status</th>
                  <th className="py-3 px-4">Approval</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0] || FALLBACK_PROPERTY_IMAGE}
                          alt={p.title}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                          }}
                          className="w-12 h-10 rounded-lg object-cover shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{p.title}</div>
                          <div className="text-slate-400">{p.propertyType}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{p.city}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {p.bedrooms}bd · {p.bathrooms}ba · {p.areaSqft}sf
                    </td>
                    <td className="py-3 px-4">
                      <button onClick={() => toggleStatus(p)} title="Click to toggle Sold/Rented">
                        <StatusBadge status={p.status} />
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={p.approvalStatus} />
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {formatCurrency(p.price, p.listingType)}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <Link
                        to={`/properties/${p.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => deleteProp(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

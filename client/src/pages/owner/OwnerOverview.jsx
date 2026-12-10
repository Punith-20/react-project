import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CalendarCheck, MessageSquare, Eye, PlusCircle } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { AreaTrendChart, DonutDistributionChart } from '../../components/Charts';
import api, { FALLBACK_PROPERTY_IMAGE, formatCurrency } from '../../services/api';

const OWNER_TRENDS = [
  { month: 'Jul', avgPrice: 320 },
  { month: 'Aug', avgPrice: 410 },
  { month: 'Sep', avgPrice: 490 },
  { month: 'Oct', avgPrice: 460 },
  { month: 'Nov', avgPrice: 590 },
  { month: 'Dec', avgPrice: 680 }
];

export default function OwnerOverview() {
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/properties/mine'), api.get('/bookings'), api.get('/enquiries')]).then(
      ([pRes, bRes, eRes]) => {
        setProperties(pRes.data.properties || []);
        setBookings(bRes.data.bookings || []);
        setEnquiries(eRes.data.enquiries || []);
      }
    );
  }, []);

  const totalViews = properties.reduce((acc, p) => acc + (p.views || 0), 0);
  const typeCounts = Object.entries(
    properties.reduce((acc, p) => {
      acc[p.propertyType] = (acc[p.propertyType] || 0) + 1;
      return acc;
    }, {})
  ).map(([type, count]) => ({ type, count }));

  return (
    <DashboardLayout
      role="owner"
      title="Estate Management Overview"
      subtitle="Monitor portfolio performance, upcoming visits, and active property listings."
      actions={
        <Link
          to="/owner/add-property"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          Add Property
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>My Listings</span>
              <Building2 className="w-4 h-4 text-emerald-700" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{properties.length}</div>
            <div className="text-xs text-emerald-700 mt-1">
              {properties.filter((p) => p.approvalStatus === 'approved').length} approved live
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Property Views</span>
              <Eye className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{totalViews.toLocaleString()}</div>
            <div className="text-xs text-slate-500 mt-1">Across all active units</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Scheduled Tours</span>
              <CalendarCheck className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{bookings.length}</div>
            <div className="text-xs text-amber-700 mt-1">
              {bookings.filter((b) => b.status === 'pending').length} pending approval
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Customer Enquiries</span>
              <MessageSquare className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{enquiries.length}</div>
            <div className="text-xs text-slate-500 mt-1">
              {enquiries.filter((e) => e.status === 'open').length} awaiting reply
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Portfolio Demand &amp; Interest Trends</h2>
                <p className="text-xs text-slate-500">Monthly views &amp; engagement across listings</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                +14.2% MoM
              </span>
            </div>
            <AreaTrendChart data={OWNER_TRENDS} />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 mb-4">Property Mix</h2>
            <DonutDistributionChart items={typeCounts} centerLabel={`${properties.length} Units`} />
          </div>
        </div>

        {/* Active Listings + Upcoming Appointments */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900">Active Listings</h2>
              <Link to="/owner/manage-properties" className="text-xs font-semibold text-emerald-700 hover:underline">
                Manage All
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {properties.slice(0, 4).map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.images?.[0] || FALLBACK_PROPERTY_IMAGE}
                      alt={p.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                      }}
                      className="w-12 h-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">{p.title}</div>
                      <div className="text-xs text-slate-500 truncate">
                        {p.city} · {formatCurrency(p.price, p.listingType)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={p.approvalStatus} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900">Upcoming Tours</h2>
              <Link to="/owner/enquiries" className="text-xs font-semibold text-emerald-700 hover:underline">
                View Queue
              </Link>
            </div>
            <div className="space-y-3">
              {bookings.slice(0, 4).map((b) => (
                <div key={b.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">{b.customerName}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="text-xs text-slate-600 truncate">{b.propertyTitle}</div>
                  <div className="text-[11px] text-slate-400">
                    {b.visitDate} · {b.visitTime}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

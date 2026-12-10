import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Percent, Eye, Users } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { AreaTrendChart, DonutDistributionChart } from '../../components/Charts';
import api, { FALLBACK_PROPERTY_IMAGE, formatCurrency } from '../../services/api';

export default function AdminAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/analytics').then((res) => setData(res.data));
  }, []);

  if (!data) {
    return (
      <DashboardLayout role="admin" title="Platform Analytics" subtitle="Loading real-time insights...">
        <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
      </DashboardLayout>
    );
  }

  const { kpis, typeDistribution, monthlyTrends, featuredProperties } = data;

  return (
    <DashboardLayout
      role="admin"
      title="Platform Analytics"
      subtitle="Clear overview of your real estate marketplace, user growth, and listing trends."
    >
      <div className="space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Total Properties</span>
              <Building2 className="w-4 h-4 text-emerald-700" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{kpis.totalProperties}</div>
            <div className="text-xs text-emerald-700 mt-1">
              {kpis.approvedProperties} approved · {kpis.pendingApprovals} pending
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Avg. Commission</span>
              <Percent className="w-4 h-4 text-teal-700" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{kpis.avgCommission}%</div>
            <div className="text-xs text-slate-500 mt-1">Platform transaction fee</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Property Views</span>
              <Eye className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">
              {kpis.totalViews.toLocaleString()}
            </div>
            <div className="text-xs text-emerald-700 mt-1">+8% vs last month</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Registered Accounts</span>
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{kpis.totalUsers}</div>
            <div className="text-xs text-slate-500 mt-1">
              {kpis.totalBookings} bookings · {kpis.totalEnquiries} enquiries
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Market Value Trends</h2>
                <p className="text-xs text-slate-500">Average listing index (₹ Lac) across 6 months</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-800 text-white text-xs font-semibold">
                6M Trend
              </span>
            </div>
            <AreaTrendChart data={monthlyTrends} />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 mb-4">Property Type Distribution</h2>
            <DonutDistributionChart
              items={typeDistribution}
              centerLabel={`${kpis.totalProperties} Total`}
            />
          </div>
        </div>

        {/* Featured Properties Row */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Featured Approved Properties</h2>
            <Link to="/admin/approvals" className="text-xs font-semibold text-emerald-700 hover:underline">
              Review Approvals →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredProperties.map((p) => (
              <Link
                key={p.id}
                to={`/properties/${p.id}`}
                className="rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition"
              >
                <img
                  src={p.images?.[0] || FALLBACK_PROPERTY_IMAGE}
                  alt={p.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                  }}
                  className="w-full h-28 object-cover"
                />
                <div className="p-3 space-y-1">
                  <div className="text-xs font-bold text-slate-900 truncate">{p.title}</div>
                  <div className="text-[11px] text-slate-500 truncate">{p.city}</div>
                  <div className="text-xs font-bold text-emerald-800">
                    {formatCurrency(p.price, p.listingType)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

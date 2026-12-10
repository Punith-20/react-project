import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api, { formatCurrency } from '../../services/api';

export default function AdminReports() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.get('/admin/reports').then((res) => setReport(res.data));
  }, []);

  const exportCsv = () => {
    if (!report) return;
    const rows = [
      ['City', 'Properties', 'Total Views', 'Average Price'],
      ...report.citySummary.map((c) => [c.city, c.count, c.views, c.avgPrice])
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'estatehub-platform-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!report) {
    return (
      <DashboardLayout role="admin" title="Platform Reports" subtitle="Generating live platform metrics...">
        <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
      </DashboardLayout>
    );
  }

  const { summary, citySummary, recentBookings } = report;

  return (
    <DashboardLayout
      role="admin"
      title="Platform Reports"
      subtitle="Inventory valuation, city engagement breakdown, and tour conversion rates."
      actions={
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold shadow-sm"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="text-xs text-slate-500">Sale Inventory Value</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {formatCurrency(summary.totalInventoryValue, 'buy')}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="text-xs text-slate-500">Monthly Rental Volume</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {formatCurrency(summary.monthlyRentalVolume, 'rent')}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="text-xs text-slate-500">Booking Confirmation Rate</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1">
              {summary.bookingConversionRate}%
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="text-xs text-slate-500">Enquiry Response Rate</div>
            <div className="text-2xl font-bold text-indigo-700 mt-1">
              {summary.enquiryResponseRate}%
            </div>
          </div>
        </div>

        {/* City Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 font-bold text-sm text-slate-900">
            City Performance Breakdown
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Listings</th>
                  <th className="py-3 px-4">Total Views</th>
                  <th className="py-3 px-4">Avg Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {citySummary.map((c) => (
                  <tr key={c.city} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">{c.city}</td>
                    <td className="py-3 px-4 text-slate-600">{c.count}</td>
                    <td className="py-3 px-4 text-slate-600">{c.views.toLocaleString()}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-800">
                      {formatCurrency(c.avgPrice, 'buy')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Bookings Activity */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 font-bold text-sm text-slate-900">
            Recent Booking Activity
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {recentBookings.map((b) => (
              <div key={b.id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-slate-900">{b.propertyTitle}</span>
                  <span className="text-slate-500"> · {b.customerName} · {b.visitDate}</span>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

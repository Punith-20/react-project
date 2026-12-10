import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api, { FALLBACK_PROPERTY_IMAGE } from '../../services/api';

export default function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = () => {
    setLoading(true);
    api
      .get('/bookings')
      .then((res) => setBookings(res.data.bookings || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const cancelBooking = async (id) => {
    await api.patch(`/bookings/${id}/status`, { status: 'cancelled' });
    fetchBookings();
  };

  return (
    <DashboardLayout
      role="customer"
      title="My Bookings"
      subtitle="Track your scheduled property visits and owner confirmations."
    >
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <h3 className="text-base font-bold text-slate-900">No tour bookings yet</h3>
          <p className="text-xs text-slate-500">Schedule a property tour from any listing details page.</p>
          <Link to="/properties" className="inline-block px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-semibold">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={b.propertyImage || FALLBACK_PROPERTY_IMAGE}
                  alt={b.propertyTitle}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                  }}
                  className="w-20 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="min-w-0 space-y-1">
                  <Link
                    to={`/properties/${b.propertyId}`}
                    className="font-bold text-sm text-slate-900 hover:text-emerald-700 truncate block"
                  >
                    {b.propertyTitle}
                  </Link>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {b.propertyCity}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {b.visitDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {b.visitTime}
                    </span>
                  </div>
                  {b.notes && <p className="text-xs text-slate-600">Note: {b.notes}</p>}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <StatusBadge status={b.status} />
                {(b.status === 'pending' || b.status === 'confirmed') && (
                  <button
                    onClick={() => cancelBooking(b.id)}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

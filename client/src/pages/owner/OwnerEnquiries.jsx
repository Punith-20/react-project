import { useEffect, useState } from 'react';
import { Calendar, Clock, Send } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

export default function OwnerEnquiries() {
  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [replyMap, setReplyMap] = useState({});

  const loadAll = () => {
    api.get('/bookings').then((res) => setBookings(res.data.bookings || []));
    api.get('/enquiries').then((res) => setEnquiries(res.data.enquiries || []));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateBookingStatus = async (id, status) => {
    await api.patch(`/bookings/${id}/status`, { status });
    loadAll();
  };

  const sendReply = async (id) => {
    const reply = replyMap[id];
    if (!reply?.trim()) return;
    await api.patch(`/enquiries/${id}/reply`, { reply, status: 'replied' });
    setReplyMap((prev) => ({ ...prev, [id]: '' }));
    loadAll();
  };

  return (
    <DashboardLayout
      role="owner"
      title="Enquiries & Tour Bookings"
      subtitle="Approve scheduled visits and respond to prospective buyers and renters."
    >
      <div className="space-y-5">
        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setTab('bookings')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              tab === 'bookings' ? 'bg-emerald-800 text-white' : 'text-slate-600'
            }`}
          >
            Tour Bookings ({bookings.length})
          </button>
          <button
            onClick={() => setTab('enquiries')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              tab === 'enquiries' ? 'bg-emerald-800 text-white' : 'text-slate-600'
            }`}
          >
            Customer Enquiries ({enquiries.length})
          </button>
        </div>

        {tab === 'bookings' ? (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{b.propertyTitle}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="text-xs text-slate-600">
                    Visitor: <strong>{b.customerName}</strong> ({b.customerEmail})
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {b.visitDate}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {b.visitTime}</span>
                  </div>
                  {b.notes && <p className="text-xs text-slate-500">Notes: {b.notes}</p>}
                </div>

                <div className="flex flex-wrap gap-2">
                  {b.status === 'pending' && (
                    <button
                      onClick={() => updateBookingStatus(b.id, 'confirmed')}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900"
                    >
                      Confirm Tour
                    </button>
                  )}
                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => updateBookingStatus(b.id, 'completed')}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                    >
                      Mark Completed
                    </button>
                  )}
                  {(b.status === 'pending' || b.status === 'confirmed') && (
                    <button
                      onClick={() => updateBookingStatus(b.id, 'cancelled')}
                      className="px-3.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50"
                    >
                      Decline
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((enq) => (
              <div key={enq.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900">{enq.propertyTitle}</div>
                    <div className="text-xs text-slate-500">
                      From {enq.customerName} ({enq.customerEmail}) · Subject: {enq.subject}
                    </div>
                  </div>
                  <StatusBadge status={enq.status} />
                </div>

                <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100">
                  {enq.message}
                </p>

                {enq.reply && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    <strong>Your Reply:</strong> {enq.reply}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyMap[enq.id] || ''}
                    onChange={(e) => setReplyMap((prev) => ({ ...prev, [enq.id]: e.target.value }))}
                    placeholder="Write a reply to customer..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    onClick={() => sendReply(enq.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

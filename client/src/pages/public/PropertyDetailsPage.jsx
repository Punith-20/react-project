import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BedDouble,
  Bath,
  Maximize2,
  Car,
  Calendar,
  MapPin,
  Heart,
  Star,
  CheckCircle2,
  Phone,
  Mail
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import GoogleMapView from '../../components/GoogleMapView';
import StatusBadge from '../../components/StatusBadge';
import api, { FALLBACK_PROPERTY_IMAGE, formatCurrency } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toggleFavorite } = useAuth();

  const [property, setProperty] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);

  const [actionTab, setActionTab] = useState('booking');
  const [visitDate, setVisitDate] = useState('2026-12-10');
  const [visitTime, setVisitTime] = useState('10:00 AM - 11:00 AM');
  const [bookingNotes, setBookingNotes] = useState('');

  const [subject, setSubject] = useState('Requesting property floor plan & pricing details');
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/properties/${id}`)
      .then((res) => setProperty(res.data.property))
      .catch(() => setProperty(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div className="h-96 rounded-3xl bg-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="text-2xl font-bold">Property Not Found</h1>
          <Link to="/properties" className="inline-block px-5 py-2.5 rounded-xl bg-emerald-800 text-white text-sm font-semibold">
            Back to Properties
          </Link>
        </div>
      </div>
    );
  }

  const images = property.images?.length ? property.images : [FALLBACK_PROPERTY_IMAGE];
  const isFavorited = Boolean(user?.favorites?.includes(property.id));

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/bookings', {
        propertyId: property.id,
        visitDate,
        visitTime,
        notes: bookingNotes
      });
      setFeedback({ type: 'success', text: 'Site visit booked! Track status in your Customer Dashboard.' });
      setBookingNotes('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Booking failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/enquiries', {
        propertyId: property.id,
        subject,
        message: enquiryMessage
      });
      setFeedback({ type: 'success', text: 'Enquiry sent to the owner! You will see replies in your dashboard.' });
      setEnquiryMessage('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to send enquiry.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6 flex-1">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Go back
          </button>

          <div className="flex items-center gap-2">
            <StatusBadge status={property.status} />
            <button
              onClick={() => (user ? toggleFavorite(property.id) : navigate('/login'))}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition ${
                isFavorited
                  ? 'bg-rose-500 text-white border-rose-500'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-white' : ''}`} />
              {isFavorited ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        {/* Bento Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-64 sm:h-80 lg:h-[340px] rounded-2xl overflow-hidden bg-slate-200 relative">
            <img
              src={images[selectedImage] || FALLBACK_PROPERTY_IMAGE}
              alt={property.title}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
              }}
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-slate-900/75 text-white text-xs font-medium">
              Photo {selectedImage + 1} / {images.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 h-40 lg:h-[340px]">
            {images.slice(0, 4).map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`rounded-2xl overflow-hidden border-2 transition ${
                  selectedImage === idx ? 'border-emerald-700 ring-2 ring-emerald-200' : 'border-transparent'
                }`}
              >
                <img
                  src={img}
                  alt={`${property.title} ${idx + 1}`}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                  }}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Main Content + Booking/Enquiry Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-6">
            {/* Title & Price */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-emerald-700 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {property.address}, {property.city}, {property.country}
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                    {property.title}
                  </h1>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {formatCurrency(property.price, property.listingType)}
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 mt-1">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    {Number(property.rating || 4.8).toFixed(1)} · {property.views || 0} views
                  </div>
                </div>
              </div>

              {/* Specs Pills */}
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                  <BedDouble className="w-4 h-4 text-emerald-700" />
                  {property.bedrooms} Bedrooms
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                  <Bath className="w-4 h-4 text-emerald-700" />
                  {property.bathrooms} Bathrooms
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                  <Maximize2 className="w-4 h-4 text-emerald-700" />
                  {property.areaSqft?.toLocaleString()} sqft
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                  <Car className="w-4 h-4 text-emerald-700" />
                  {property.parking || 1} Parking
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                  <Calendar className="w-4 h-4 text-emerald-700" />
                  Built {property.yearBuilt || 2023}
                </span>
              </div>
            </div>

            {/* About & Amenities */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-sm">
              <div>
                <h2 className="text-base font-bold text-slate-900">About this property</h2>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">
                  {property.description}
                </p>
              </div>

              {property.amenities?.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-3">Amenities &amp; Features</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {property.amenities.map((amenity) => (
                      <div
                        key={amenity}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 text-xs font-medium text-slate-700"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {amenity}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Google Map Location */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Location &amp; Google Maps</h2>
                <span className="text-xs text-slate-500">
                  {property.address}, {property.city}
                </span>
              </div>
              <GoogleMapView
                properties={[property]}
                centerLat={property.lat}
                centerLng={property.lng}
                zoom={14}
                heightClass="h-72"
              />
            </div>
          </div>

          {/* Right Sticky Owner & Booking/Enquiry Card */}
          <aside className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-sm lg:sticky lg:top-24">
            {/* Owner Header */}
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                  property.ownerName || 'Owner'
                )}&background=065f46&color=fff`}
                alt={property.ownerName}
                className="w-11 h-11 rounded-full"
              />
              <div className="min-w-0">
                <div className="text-xs text-slate-500">Listed by Owner</div>
                <div className="text-sm font-bold text-slate-900 truncate">
                  {property.ownerName || 'Horizon Realty'}
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {property.ownerPhone || '+91 98450 12345'}
                  </span>
                </div>
              </div>
            </div>

            {/* Switch Booking vs Enquiry */}
            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setActionTab('booking');
                  setFeedback({ type: '', text: '' });
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition ${
                  actionTab === 'booking' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                Book a Visit
              </button>
              <button
                type="button"
                onClick={() => {
                  setActionTab('enquiry');
                  setFeedback({ type: '', text: '' });
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition ${
                  actionTab === 'enquiry' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                Send Enquiry
              </button>
            </div>

            {feedback.text && (
              <div
                className={`p-3 rounded-xl text-xs font-medium border ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {feedback.text}
              </div>
            )}

            {actionTab === 'booking' ? (
              <form onSubmit={handleBookingSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Visit Date</label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Time Slot</label>
                  <select
                    value={visitTime}
                    onChange={(e) => setVisitTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option>10:00 AM - 11:00 AM</option>
                    <option>11:00 AM - 12:00 PM</option>
                    <option>02:00 PM - 03:00 PM</option>
                    <option>04:00 PM - 05:00 PM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
                  <textarea
                    rows={3}
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder="Share questions or tour preferences..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition disabled:opacity-60"
                >
                  {user ? (submitting ? 'Submitting...' : 'Request Property Tour') : 'Login to Book Tour'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={enquiryMessage}
                    onChange={(e) => setEnquiryMessage(e.target.value)}
                    placeholder="Ask about lease terms, HOA fees, or availability..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  {user ? (submitting ? 'Sending...' : 'Send Enquiry') : 'Login to Send Enquiry'}
                </button>
              </form>
            )}
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
}

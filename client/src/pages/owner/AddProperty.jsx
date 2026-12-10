import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, CheckCircle2, MapPin, BedDouble, Bath, Maximize2 } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import GoogleMapView from '../../components/GoogleMapView';
import api, { FALLBACK_PROPERTY_IMAGE, formatCurrency } from '../../services/api';

const STEPS = [
  '1. Project Details',
  '2. Unit Specs',
  '3. Media & Cloudinary',
  '4. Google Maps Pin',
  '5. Review & Publish'
];

const AMENITY_OPTIONS = [
  'Smart Home',
  'Private Pool',
  'EV Charging',
  '24/7 Security',
  'Fitness Studio',
  'Balcony',
  'Parking Garage',
  'Pet Friendly'
];

export default function AddProperty() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    listingType: 'buy',
    propertyType: 'Villa',
    price: 8500000,
    bedrooms: 3,
    bathrooms: 2,
    areaSqft: 2200,
    parking: 2,
    yearBuilt: 2024,
    address: '',
    city: 'Bengaluru, KA',
    country: 'India',
    lat: 12.9716,
    lng: 77.5946,
    description: '',
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Smart Home', 'Parking Garage']
  });
  const [imageUrlInput, setImageUrlInput] = useState('');

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setForm((prev) => ({ ...prev, images: [res.data.url, ...prev.images] }));
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setForm((prev) => ({ ...prev, images: [imageUrlInput.trim(), ...prev.images] }));
    setImageUrlInput('');
  };

  const toggleAmenity = (item) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(item)
        ? prev.amenities.filter((a) => a !== item)
        : [...prev.amenities, item]
    }));
  };

  const handlePublish = async () => {
    setError('');
    if (!form.title.trim() || !form.address.trim() || !form.city.trim()) {
      setError('Please complete title, address, and city before publishing.');
      setStep(0);
      return;
    }
    if (Number(form.price) <= 0 || Number.isNaN(Number(form.price))) {
      setError('Please enter a valid positive property price.');
      setStep(0);
      return;
    }
    if (Number(form.areaSqft) <= 0 || Number.isNaN(Number(form.areaSqft))) {
      setError('Please enter a valid area in sqft.');
      setStep(1);
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/properties', form);
      navigate('/owner/manage-properties');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish property.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      role="owner"
      title="Add New Property"
      subtitle="Complete the 5-step listing workflow. New submissions enter the Admin approval queue."
    >
      <div className="space-y-6">
        {/* Step Progress Strip */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap gap-2 shadow-sm">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                step === idx
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : idx < step
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Form Panel */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            {step === 0 && (
              <div className="space-y-4">
                <h2 className="text-base font-bold text-slate-900">Project Details</h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Property Name *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., The Painted Lady Residence"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Listing Mode</label>
                    <select
                      value={form.listingType}
                      onChange={(e) => setForm({ ...form, listingType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="buy">For Sale</option>
                      <option value="rent">For Rent</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Property Type</label>
                    <select
                      value={form.propertyType}
                      onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      {['Apartment', 'Villa', 'House', 'Townhouse', 'Penthouse', 'Studio', 'Commercial'].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Price ({form.listingType === 'rent' ? '₹/mo' : '₹'}) *
                    </label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Street Address *</label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="100 Feet Road, Indiranagar"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">City *</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="Bengaluru, KA"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Highlight architectural details, neighborhood perks, and upgrades..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-base font-bold text-slate-900">Unit Specs &amp; Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Bedrooms</label>
                    <input
                      type="number"
                      value={form.bedrooms}
                      onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Bathrooms</label>
                    <input
                      type="number"
                      value={form.bathrooms}
                      onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Area (sqft)</label>
                    <input
                      type="number"
                      value={form.areaSqft}
                      onChange={(e) => setForm({ ...form, areaSqft: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Parking Spots</label>
                    <input
                      type="number"
                      value={form.parking}
                      onChange={(e) => setForm({ ...form, parking: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Year Built</label>
                    <input
                      type="number"
                      value={form.yearBuilt}
                      onChange={(e) => setForm({ ...form, yearBuilt: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">Amenities</label>
                  <div className="flex flex-wrap gap-2">
                    {AMENITY_OPTIONS.map((item) => {
                      const active = form.amenities.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleAmenity(item)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                            active
                              ? 'bg-emerald-800 text-white border-emerald-800'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-base font-bold text-slate-900">Property Media (Cloudinary Upload)</h2>
                <label className="border-2 border-dashed border-slate-300 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-emerald-600 hover:bg-emerald-50/40 transition">
                  <UploadCloud className="w-8 h-8 text-emerald-700" />
                  <span className="text-sm font-semibold text-slate-800">
                    {uploading ? 'Uploading to Cloudinary...' : 'Click to upload property photo'}
                  </span>
                  <span className="text-xs text-slate-500">PNG, JPG up to 5MB (or paste image URL below)</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="https://res.cloudinary.com/..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={addImageUrl}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
                  >
                    Add URL
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {form.images.map((url, idx) => (
                    <div key={idx} className="relative h-28 rounded-xl overflow-hidden border border-slate-200">
                      <img
                        src={url}
                        alt="Uploaded"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-base font-bold text-slate-900">Pin Location on Google Maps</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={form.lat}
                      onChange={(e) => setForm({ ...form, lat: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={form.lng}
                      onChange={(e) => setForm({ ...form, lng: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
                <GoogleMapView
                  centerLat={form.lat}
                  centerLng={form.lng}
                  pickerMode
                  heightClass="h-72"
                  onPickLocation={({ lat, lng }) => setForm((prev) => ({ ...prev, lat, lng }))}
                />
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-base">
                  <CheckCircle2 className="w-5 h-5" />
                  Review &amp; Submit for Admin Approval
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-slate-700">
                  <div><strong>Title:</strong> {form.title || 'Untitled Property'}</div>
                  <div><strong>Category:</strong> {form.propertyType} · {form.listingType === 'rent' ? 'For Rent' : 'For Sale'}</div>
                  <div><strong>Price:</strong> {formatCurrency(form.price, form.listingType)}</div>
                  <div><strong>Location:</strong> {form.address}, {form.city} ({form.lat}, {form.lng})</div>
                  <div><strong>Specs:</strong> {form.bedrooms} Beds · {form.bathrooms} Baths · {form.areaSqft} sqft</div>
                </div>
              </div>
            )}

            {/* Footer Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                Previous
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  Next Step
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePublish}
                  className="px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold"
                >
                  {submitting ? 'Publishing...' : 'Publish Property'}
                </button>
              )}
            </div>
          </div>

          {/* Right Live Preview Card (BluNest Style) */}
          <aside className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm sticky top-6">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Live Preview</div>
            <div className="rounded-xl overflow-hidden border border-slate-200">
              <div className="relative h-44 bg-slate-100">
                <img
                  src={form.images?.[0] || FALLBACK_PROPERTY_IMAGE}
                  alt="Preview"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                  }}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 text-slate-900">
                  {form.listingType === 'rent' ? 'For Rent' : 'For Sale'}
                </span>
              </div>
              <div className="p-3.5 space-y-2">
                <div className="text-lg font-bold text-slate-900">
                  {formatCurrency(form.price, form.listingType)}
                </div>
                <div className="text-sm font-semibold text-slate-900 truncate">
                  {form.title || 'Your Property Title'}
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                  {form.address || 'Street Address'}, {form.city}
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1"><BedDouble className="w-3.5 h-3.5" /> {form.bedrooms}</span>
                  <span className="inline-flex items-center gap-1"><Bath className="w-3.5 h-3.5" /> {form.bathrooms}</span>
                  <span className="inline-flex items-center gap-1"><Maximize2 className="w-3.5 h-3.5" /> {form.areaSqft} sf</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Map, LayoutGrid, X } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PropertyCard from '../../components/PropertyCard';
import GoogleMapView from '../../components/GoogleMapView';
import api from '../../services/api';

const PROPERTY_TYPES = ['Apartment', 'Villa', 'House', 'Townhouse', 'Penthouse', 'Studio', 'Commercial'];
const CITIES = [
  'Indiranagar',
  'Whitefield',
  'Koramangala',
  'Jayanagar',
  'BTM Layout',
  'Electronic City',
  'Yelahanka',
  'Marathahalli',
  'Banashankari',
  'Kengeri'
];

export default function PropertiesPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [listingType, setListingType] = useState(searchParams.get('listingType') || 'all');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [bedrooms, setBedrooms] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [showMap, setShowMap] = useState(false);

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const paramType = searchParams.get('listingType');
    if (paramType) setListingType(paramType);
    const paramSearch = searchParams.get('search');
    if (paramSearch !== null) setSearch(paramSearch);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = {
      search,
      listingType,
      propertyType: selectedTypes.join(','),
      city: selectedCities.join(','),
      bedrooms,
      minPrice,
      maxPrice,
      sort
    };
    api
      .get('/properties', { params })
      .then((res) => setProperties(res.data.properties || []))
      .finally(() => setLoading(false));
  }, [search, listingType, selectedTypes, selectedCities, bedrooms, minPrice, maxPrice, sort]);

  const toggleItem = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const clearFilters = () => {
    setSearch('');
    setListingType('all');
    setSelectedTypes([]);
    setSelectedCities([]);
    setBedrooms('all');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Browse Properties</h1>
            <p className="text-xs text-slate-500 mt-1">
              {properties.length} verified properties matching your preferences
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, city..."
                className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            <button
              onClick={() => setShowMap(!showMap)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border transition ${
                showMap
                  ? 'bg-emerald-800 text-white border-emerald-800'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {showMap ? <LayoutGrid className="w-4 h-4" /> : <Map className="w-4 h-4" />}
              {showMap ? 'Grid Only' : 'Map View'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Left Filter Sidebar */}
          <aside className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 shadow-sm lg:sticky lg:top-20">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
                Custom Filter
              </div>
              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Clear All
              </button>
            </div>

            {/* Listing Mode */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Listing Mode
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'buy', label: 'Buy' },
                  { id: 'rent', label: 'Rent' }
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setListingType(m.id)}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                      listingType === m.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Price Range (₹)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min ₹"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max ₹"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  { label: '₹8k - ₹18k/mo', min: '8000', max: '18000' },
                  { label: 'Under ₹20k/mo', min: '', max: '20000' },
                  { label: '₹50 Lac - ₹2 Cr', min: '5000000', max: '20000000' },
                  { label: '₹2 Cr+', min: '20000000', max: '' }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setMinPrice(preset.min);
                      setMaxPrice(preset.max);
                    }}
                    className="px-2 py-1 rounded-md bg-slate-100 hover:bg-emerald-50 text-[11px] font-medium text-slate-700"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Property Type */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Property Type
              </label>
              <div className="space-y-1.5">
                {PROPERTY_TYPES.map((type) => (
                  <label key={type} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(type)}
                      onChange={() => toggleItem(selectedTypes, setSelectedTypes, type)}
                      className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    {type}
                  </label>
                ))}
              </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Property Location
              </label>
              <div className="space-y-1.5">
                {CITIES.map((city) => (
                  <label key={city} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCities.includes(city)}
                      onChange={() => toggleItem(selectedCities, setSelectedCities, city)}
                      className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    {city}
                  </label>
                ))}
              </div>
            </div>

            {/* Bedrooms */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Property Rooms
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['all', '1', '2', '3', '4'].map((b) => (
                  <button
                    key={b}
                    onClick={() => setBedrooms(b)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition ${
                      bedrooms === b
                        ? 'bg-emerald-800 text-white border-emerald-800'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {b === 'all' ? 'Any' : b === '4' ? '4+ Beds' : `${b} Bed`}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Listings / Map */}
          <div className="lg:col-span-3 space-y-6">
            {showMap && (
              <GoogleMapView
                properties={properties}
                heightClass="h-80"
                onSelectProperty={(p) => navigate(`/properties/${p.id}`)}
              />
            )}

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                <h3 className="text-base font-bold text-slate-900">No matching properties found</h3>
                <p className="text-xs text-slate-500">
                  Try widening your price range or clearing a few active filters.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-xl bg-emerald-800 text-white text-xs font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {properties.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

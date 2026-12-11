import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, ShieldCheck, MapPin, Building2, Sparkles } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PropertyCard from '../../components/PropertyCard';
import GoogleMapView from '../../components/GoogleMapView';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85';

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = activeTab === 'all' ? {} : { listingType: activeTab };
    api
      .get('/properties', { params })
      .then((res) => setProperties(res.data.properties || []))
      .finally(() => setLoading(false));
  }, [activeTab]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/properties${searchTerm.trim() ? `?search=${encodeURIComponent(searchTerm.trim())}` : ''}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 pt-5">
        <div className="relative rounded-3xl overflow-hidden min-h-[340px] lg:min-h-[390px] flex items-center shadow-lg">
          <img
            src={HERO_IMAGE}
            alt="Modern luxury residence"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/55 to-slate-900/20" />

          <div className="relative z-10 max-w-2xl p-6 sm:p-10 space-y-4 text-white">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              Verified Properties Across Bengaluru
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              FIND YOUR DREAM HOME
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-lg">
              Explore exclusive properties available for sale and rent in the most desirable locations, schedule instant tours, and connect directly with verified owners.
            </p>

            {/* Search Pill */}
            <form
              onSubmit={handleHeroSearch}
              className="flex items-center bg-white rounded-full p-1.5 shadow-xl max-w-lg"
            >
              <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by city, neighborhood, or property name..."
                className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Explore Our Properties */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 pt-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Explore Our Properties</h2>
            <p className="text-sm text-slate-500 mt-1">
              Hand-picked homes, apartments, and villas approved by EstateHub.
            </p>
          </div>

          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            {[
              { id: 'all', label: 'All' },
              { id: 'buy', label: 'Buy' },
              { id: 'rent', label: 'Rent' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-emerald-800 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.slice(0, 6).map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        )}

        <div className="flex justify-center pt-2">
          <Link
            to={user ? '/properties' : '/login'}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-100 transition shadow-sm"
          >
            {user ? 'View All Properties' : 'Login to Browse & Buy Properties'}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Map & Highlights */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 pt-12 pb-6 grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
        <div className="lg:col-span-2 space-y-5">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Interactive Discovery
          </span>
          <h2 className="text-2xl font-bold text-slate-900">
            Explore Neighborhoods &amp; Book Tours in Minutes
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Whether you are looking for your next residence, listing an investment property as an owner, or overseeing platform approvals as an admin, EstateHub unifies every workflow.
          </p>
          <div className="space-y-3 pt-1">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">Admin-Verified Listings</div>
                <div className="text-xs text-slate-500">Every owner submission goes through moderation before going live.</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">Google Maps Coordinates</div>
                <div className="text-xs text-slate-500">Pinpoint exact neighborhoods and explore nearby properties on the map.</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">Dedicated Role Portals</div>
                <div className="text-xs text-slate-500">Tailored dashboards for Customers, Property Owners, and Platform Admins.</div>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-3">
          <GoogleMapView
            properties={properties}
            heightClass="h-80"
            onSelectProperty={(prop) => navigate(user ? `/properties/${prop.id}` : '/login')}
          />
        </div>
      </section>

      <Footer />
    </div>
  );
}

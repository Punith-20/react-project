import { Link } from 'react-router-dom';
import { Heart, MapPin, BedDouble, Bath, Maximize2, Star, Lock } from 'lucide-react';
import { FALLBACK_PROPERTY_IMAGE, formatCurrency } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function PropertyCard({ property, onFavoriteChange }) {
  const { user, toggleFavorite } = useAuth();
  const isFavorited = Boolean(user?.favorites?.includes(property.id));

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    const next = await toggleFavorite(property.id);
    if (onFavoriteChange) onFavoriteChange(next);
  };

  return (
    <Link
      to={user ? `/properties/${property.id}` : '/login'}
      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col"
    >
      <div className="relative h-44 overflow-hidden bg-slate-100">
        <img
          src={property.images?.[0] || FALLBACK_PROPERTY_IMAGE}
          alt={property.title}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-slate-900 shadow-sm">
            {property.status || (property.listingType === 'rent' ? 'For Rent' : 'For Sale')}
          </span>
          {property.isFeatured && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-400 text-slate-950 shadow-sm">
              Featured
            </span>
          )}
        </div>

        {/* Rating + Heart */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900/80 text-white backdrop-blur-sm">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            {Number(property.rating || 4.8).toFixed(1)}
          </span>
          <button
            onClick={handleFavorite}
            className={`p-1.5 rounded-full backdrop-blur-sm transition ${
              isFavorited
                ? 'bg-rose-500 text-white shadow'
                : 'bg-white/90 text-slate-700 hover:bg-white'
            }`}
            title={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Price Pill */}
        <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-white/95 text-slate-900 font-bold text-sm shadow">
          {user ? (
            formatCurrency(property.price, property.listingType)
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <Lock className="w-3.5 h-3.5" />
              Login to view price
            </span>
          )}
        </div>
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
        <div>
          <h3 className="font-semibold text-slate-900 text-base truncate group-hover:text-emerald-800 transition">
            {property.title}
          </h3>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>
              {property.city} · {property.propertyType}
            </span>
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <BedDouble className="w-3.5 h-3.5 text-slate-400" />
            {property.bedrooms} Beds
          </span>
          <span className="inline-flex items-center gap-1">
            <Bath className="w-3.5 h-3.5 text-slate-400" />
            {property.bathrooms} Baths
          </span>
          <span className="inline-flex items-center gap-1">
            <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            {property.areaSqft?.toLocaleString()} sqft
          </span>
        </div>
      </div>
    </Link>
  );
}

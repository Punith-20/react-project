import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import PropertyCard from '../../components/PropertyCard';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function CustomerFavorites() {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = () => {
    setLoading(true);
    api
      .get('/properties')
      .then((res) => {
        const favIds = user?.favorites || [];
        setProperties((res.data.properties || []).filter((p) => favIds.includes(p.id)));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFavorites();
  }, [user?.favorites?.length]);

  return (
    <DashboardLayout
      role="customer"
      title="My Favorites"
      subtitle="We are glad to see you again! Your saved shortlist is synced across sessions."
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <h3 className="text-base font-bold text-slate-900">No saved favorites yet</h3>
          <p className="text-xs text-slate-500">Tap the heart icon on any property to add it to your shortlist.</p>
          <Link
            to="/properties"
            className="inline-block px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-semibold"
          >
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {properties.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

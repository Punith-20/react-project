import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GoogleAuthButton from '../../components/GoogleAuthButton';

const AUTH_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: '',
    role: 'customer'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.role === 'owner' && !form.email.toLowerCase().trim().endsWith('@estatehub.com')) {
      setError('Owner accounts must use an @estatehub.com email address so Admin can monitor them.');
      return;
    }
    setLoading(true);
    try {
      const user = await register(form);
      if (user.role === 'owner') navigate('/owner/overview');
      else navigate('/properties');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-5xl w-full bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-200 grid grid-cols-1 md:grid-cols-2">
        {/* Left Image Panel */}
        <div className="relative min-h-[200px] md:min-h-[520px] bg-slate-900">
          <img src={AUTH_IMAGE} alt="Modern home" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent" />
          <div className="relative z-10 h-full p-8 flex flex-col justify-between text-white">
            <Link to="/" className="inline-flex items-center gap-2 font-bold text-lg">
              <span className="w-8 h-8 rounded-xl bg-white text-emerald-900 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </span>
              EstateHub
            </Link>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold">Join EstateHub Today</h2>
              <p className="text-xs sm:text-sm text-slate-200">
                Create a Customer account to save favorites &amp; book visits, or an Owner account to list &amp; manage properties.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
              <p className="text-xs text-slate-500 mt-1">Choose your account type to get started</p>
            </div>
            <Link
              to="/login"
              className="px-4 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Sign in
            </Link>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Role Selector */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'customer', title: 'Customer', desc: 'Browse, favorite & book tours' },
                { id: 'owner', title: 'Property Owner', desc: 'List & manage properties' }
              ].map((r) => (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => setForm({ ...form, role: r.id })}
                  className={`p-3 rounded-xl border text-left transition ${
                    form.role === r.id
                      ? 'border-emerald-700 bg-emerald-50 ring-1 ring-emerald-700'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">{r.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{r.desc}</div>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Alex Morgan"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email {form.role === 'owner' && <span className="text-emerald-700">(@estatehub.com required)</span>}
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder={form.role === 'owner' ? 'yourname@estatehub.com' : 'alex@gmail.com'}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98450 12345"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Bengaluru, KA"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          {form.role === 'customer' && (
            <GoogleAuthButton
              label="Sign up with Google (Customer)"
              onSuccess={() => navigate('/properties')}
              onError={(msg) => setError(msg)}
            />
          )}

          <p className="text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-emerald-700 hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GoogleAuthButton from '../../components/GoogleAuthButton';

const AUTH_IMAGE =
  'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=85';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectForRole = (role) => {
    if (role === 'admin') navigate('/admin/analytics');
    else if (role === 'owner') navigate('/owner/overview');
    else navigate('/properties');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      redirectForRole(user.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (demoEmail) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(demoEmail, 'password123');
      redirectForRole(user.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-5xl w-full bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-200 grid grid-cols-1 md:grid-cols-2">
        {/* Left Image Panel */}
        <div className="relative min-h-[220px] md:min-h-[500px] bg-slate-900">
          <img src={AUTH_IMAGE} alt="Warm modern home" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/30 to-transparent" />
          <div className="relative z-10 h-full p-8 flex flex-col justify-between text-white">
            <Link to="/" className="inline-flex items-center gap-2 font-bold text-lg">
              <span className="w-8 h-8 rounded-xl bg-white text-emerald-900 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </span>
              EstateHub
            </Link>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold">Find Your Sweet Home</h2>
              <p className="text-xs sm:text-sm text-slate-200">
                Discovering, managing, and booking your dream property is now just a few clicks away.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-9 flex flex-col justify-center space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Welcome Back to EstateHub</h1>
              <p className="text-xs text-slate-500 mt-1">Sign in with your JWT-secured account</p>
            </div>
            <Link
              to="/register"
              className="px-4 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
            >
              Sign up
            </Link>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@estatehub.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <GoogleAuthButton
            label="Continue with Google (Customer)"
            onSuccess={(u) => redirectForRole(u.role)}
            onError={(msg) => setError(msg)}
          />

          {/* Demo Accounts */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center">
              Quick Demo Role Access (password: password123)
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => quickLogin('customer@estatehub.com')}
                className="py-2 px-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:border-emerald-300"
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => quickLogin('owner@estatehub.com')}
                className="py-2 px-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:border-emerald-300"
              >
                Owner
              </button>
              <button
                type="button"
                onClick={() => quickLogin('admin@estatehub.com')}
                className="py-2 px-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:border-emerald-300"
              >
                Admin
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-slate-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-emerald-700 hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

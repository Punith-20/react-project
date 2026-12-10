import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-slate-950 text-slate-300">
      <div className="w-full px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <Building2 className="w-5 h-5 text-emerald-400" />
            EstateHub
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Modern real estate management platform connecting buyers, renters, property owners, and administrators in one unified workspace.
          </p>
        </div>
        <div>
          <h4 className="text-white text-sm font-semibold mb-3">Public Website</h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/properties" className="hover:text-white">Properties</Link></li>
            <li><Link to="/login" className="hover:text-white">Login</Link></li>
            <li><Link to="/register" className="hover:text-white">Register</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white text-sm font-semibold mb-3">Portals</h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link to="/customer/profile" className="hover:text-white">Customer Dashboard</Link></li>
            <li><Link to="/owner/overview" className="hover:text-white">Owner Dashboard</Link></li>
            <li><Link to="/admin/analytics" className="hover:text-white">Admin Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white text-sm font-semibold mb-3">Platform Stack</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            React + Vite · Tailwind CSS · Node.js + Express · MongoDB · JWT Auth · Cloudinary · Google Maps API
          </p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} EstateHub Real Estate Management Platform. All rights reserved.
      </div>
    </footer>
  );
}

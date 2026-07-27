import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Facebook, Twitter, Instagram, Linkedin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-12 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Home className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold text-white">
                EstateFinder
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-400">
              Discover, compare, and own premium residential and commercial spaces in major cities. Find your perfect match today.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="hover:text-white transition-colors"><Facebook className="h-4 w-4" /></a>
              <a href="#" className="hover:text-white transition-colors"><Twitter className="h-4 w-4" /></a>
              <a href="#" className="hover:text-white transition-colors"><Instagram className="h-4 w-4" /></a>
              <a href="#" className="hover:text-white transition-colors"><Linkedin className="h-4 w-4" /></a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Properties</h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/" className="hover:text-white transition-colors">Search Listings</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Apartments in Los Angeles</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Villas in Malibu</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">Plots in Pasadena</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Resources</h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/compare" className="hover:text-white transition-colors">Compare Tool</Link></li>
              <li><a href="#" className="hover:text-white transition-colors">Mortgage Calculator</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Agent Reviews</a></li>
              <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Get in Touch</h3>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>Support: support@estatefinder.com</li>
              <li>Office: 100 Wilshire Blvd, Santa Monica, CA</li>
              <li>Call: +1 (555) 019-9000</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs">
          <p>© {new Date().getFullYear()} EstateFinder Inc. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Made with <Heart className="h-3 w-3 text-rose-500 fill-rose-500" />
          </p>
        </div>
      </div>
    </footer>
  );
}

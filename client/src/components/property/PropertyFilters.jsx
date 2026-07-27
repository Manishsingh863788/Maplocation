import React, { useState } from 'react';
import { Search, SlidersHorizontal, RefreshCw } from 'lucide-react';

const PROPERTY_TYPES = [
  { value: 'house', label: 'House' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'villa', label: 'Villa' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'plot', label: 'Plot' }
];

const AMENITIES = [
  { value: 'swimming_pool', label: 'Pool' },
  { value: 'gym', label: 'Gym' },
  { value: 'garden', label: 'Garden' },
  { value: 'lift', label: 'Elevator' },
  { value: 'pet_friendly', label: 'Pet Friendly' },
  { value: 'smart_home', label: 'Smart Home' },
  { value: 'security', label: 'Security' }
];

export default function PropertyFilters({ filters, setFilters, onReset }) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleTextChange = (e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value }));
  };

  const handleSelectChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handlePriceRange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const toggleAmenity = (amenity) => {
    const active = filters.amenities || [];
    let updated;
    if (active.includes(amenity)) {
      updated = active.filter((a) => a !== amenity);
    } else {
      updated = [...active, amenity];
    }
    setFilters((prev) => ({ ...prev, amenities: updated }));
  };

  return (
    <div className="glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900/60 shadow-sm space-y-4">
      {/* Quick Search bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Search query input */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search by city, area, pincode, landmark, title..."
            value={filters.search || ''}
            onChange={handleTextChange}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white/50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 outline-none"
          />
        </div>

        {/* Property Type Dropdown */}
        <div>
          <select
            value={filters.propertyType || ''}
            onChange={(e) => handleSelectChange('propertyType', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 outline-none capitalize"
          >
            <option value="">All Property Types</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* Buttons (Toggle advanced & reset) */}
        <div className="flex gap-2">
          <button 
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold border transition-all ${showAdvanced ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200'}`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
          <button 
            onClick={onReset}
            className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-850 dark:text-slate-300 transition-colors"
            title="Reset Filters"
          >
            <RefreshCw className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Advanced Filters Expandable panel */}
      {showAdvanced && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100 dark:border-slate-850 animate-fadeIn text-xs">
          
          {/* Price Range Slider Inputs */}
          <div className="space-y-2">
            <label className="font-bold text-slate-700 dark:text-slate-300">Price Range ($)</label>
            <div className="flex gap-3">
              <input 
                type="number"
                placeholder="Min Price"
                value={filters.minPrice || ''}
                onChange={(e) => handlePriceRange('minPrice', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
              />
              <input 
                type="number"
                placeholder="Max Price"
                value={filters.maxPrice || ''}
                onChange={(e) => handlePriceRange('maxPrice', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
              />
            </div>
          </div>

          {/* Area Slider Range Inputs */}
          <div className="space-y-2">
            <label className="font-bold text-slate-700 dark:text-slate-300">Area Size (Sq Ft)</label>
            <div className="flex gap-3">
              <input 
                type="number"
                placeholder="Min SqFt"
                value={filters.minArea || ''}
                onChange={(e) => handlePriceRange('minArea', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
              />
              <input 
                type="number"
                placeholder="Max SqFt"
                value={filters.maxArea || ''}
                onChange={(e) => handlePriceRange('maxArea', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
              />
            </div>
          </div>

          {/* Bedrooms / Bathrooms Selectors */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Bedrooms</label>
              <select
                value={filters.bedrooms || ''}
                onChange={(e) => handleSelectChange('bedrooms', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
              >
                <option value="">Any</option>
                {[1, 2, 3, 4, 5].map(n => (
                  <option key={n} value={n}>{n} BHK</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Bathrooms</label>
              <select
                value={filters.bathrooms || ''}
                onChange={(e) => handleSelectChange('bathrooms', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
              >
                <option value="">Any</option>
                {[1, 2, 3, 4].map(n => (
                  <option key={n} value={n}>{n} Bath</option>
                ))}
              </select>
            </div>
          </div>

          {/* Construction Status */}
          <div className="space-y-2">
            <label className="font-bold text-slate-700 dark:text-slate-300">Construction Status</label>
            <div className="flex gap-2">
              <button
                onClick={() => handleSelectChange('constructionStatus', filters.constructionStatus === 'ready' ? '' : 'ready')}
                className={`flex-1 py-2 rounded-lg border font-semibold text-center transition-all ${filters.constructionStatus === 'ready' ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-300'}`}
              >
                Ready to Move
              </button>
              <button
                onClick={() => handleSelectChange('constructionStatus', filters.constructionStatus === 'under_construction' ? '' : 'under_construction')}
                className={`flex-1 py-2 rounded-lg border font-semibold text-center transition-all ${filters.constructionStatus === 'under_construction' ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-300'}`}
              >
                Under Construction
              </button>
            </div>
          </div>

          {/* Amenities Multi-select Checkboxes */}
          <div className="md:col-span-2 space-y-2">
            <label className="font-bold text-slate-700 dark:text-slate-300 block">Amenities</label>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map((amenity) => {
                const isActive = (filters.amenities || []).includes(amenity.value);
                return (
                  <button
                    key={amenity.value}
                    onClick={() => toggleAmenity(amenity.value)}
                    className={`px-3 py-1.5 rounded-full border text-[10px] font-bold transition-all ${isActive ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/25 dark:text-emerald-400 dark:border-emerald-900' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-300'}`}
                  >
                    {amenity.label}
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

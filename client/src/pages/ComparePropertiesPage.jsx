import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, GitCompare, X, Check, Minus } from 'lucide-react';

const COMPARE_SPECS = [
  { key: 'price', label: 'Price', format: (val) => `$${val.toLocaleString()}` },
  { key: 'propertyType', label: 'Property Type', format: (val) => val },
  { key: 'city', label: 'City', format: (val, item) => item.address.city },
  { key: 'area', label: 'Area', format: (val, item) => item.address.area },
  { key: 'areaSqFt', label: 'Area Size', format: (val, item) => `${item.specifications.areaSqFt} SqFt` },
  { key: 'bedrooms', label: 'Bedrooms', format: (val, item) => `${item.specifications.bedrooms} BHK` },
  { key: 'bathrooms', label: 'Bathrooms', format: (val, item) => `${item.specifications.bathrooms} Baths` },
  { key: 'parkingSpaces', label: 'Parking Spaces', format: (val, item) => `${item.specifications.parkingSpaces} Spaces` },
  { key: 'constructionStatus', label: 'Construction Status', format: (val, item) => item.specifications.constructionStatus === 'ready' ? 'Ready' : 'Under Build' },
  { key: 'waterSupply', label: 'Water Supply', format: (val, item) => item.specifications.waterSupply },
  { key: 'electricity', label: 'Electricity Backup', format: (val, item) => item.specifications.electricity },
  { key: 'floor', label: 'Floor Level', format: (val, item) => item.specifications.floor },
  { key: 'ownership', label: 'Ownership', format: (val, item) => item.specifications.ownership },
  { key: 'ratings', label: 'Rating Star', format: (val, item) => item.ratings?.average > 0 ? `${item.ratings.average} ⭐` : 'New' }
];

const LIST_AMENITIES = [
  { key: 'swimming_pool', label: 'Swimming Pool' },
  { key: 'gym', label: 'Private Gym' },
  { key: 'garden', label: 'Landscaped Garden' },
  { key: 'lift', label: 'Elevator/Lift' },
  { key: 'pet_friendly', label: 'Pet Friendly' },
  { key: 'smart_home', label: 'Smart Home Hub' },
  { key: 'security', label: '24/7 Security' }
];

export default function ComparePropertiesPage() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);

  useEffect(() => {
    const queue = JSON.parse(localStorage.getItem('compareQueue') || '[]');
    setList(queue);
  }, []);

  const handleRemove = (id) => {
    const updated = list.filter((p) => p._id !== id);
    localStorage.setItem('compareQueue', JSON.stringify(updated));
    setList(updated);
    // Notify home view list synced
    window.dispatchEvent(new Event('compareQueueUpdated'));
  };

  const handleClear = () => {
    localStorage.setItem('compareQueue', JSON.stringify([]));
    setList([]);
    window.dispatchEvent(new Event('compareQueueUpdated'));
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 dark:bg-slate-950">
      
      {/* Header bar */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex items-center justify-between">
        <button 
          onClick={() => navigate('/')} 
          className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-350 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </button>

        {list.length > 0 && (
          <button 
            onClick={handleClear}
            className="text-xs font-bold text-rose-600 hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page Title */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
            <GitCompare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-850 dark:text-slate-100">Compare Specifications</h1>
            <p className="text-xs text-slate-400">Side by side detailed comparison of properties</p>
          </div>
        </div>

        {list.length === 0 ? (
          <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-3xl border dark:border-slate-800 space-y-4 max-w-lg mx-auto">
            <GitCompare className="h-12 w-12 text-slate-200 mx-auto" />
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Listings in Queue</h3>
              <p className="text-xs text-slate-400 mt-1">Add items to comparison from cards on the home page search.</p>
            </div>
            <button 
              onClick={() => navigate('/')}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
            >
              Browse Listings
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-slate-150 bg-white shadow-sm dark:bg-slate-900 dark:border-slate-800">
            <table className="w-full min-w-[700px] text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800">
                  {/* Empty cell */}
                  <th className="p-5 font-bold text-slate-500 w-1/4">Specification</th>
                  
                  {/* Property columns */}
                  {list.map((prop) => (
                    <th key={prop._id} className="p-5 font-bold text-slate-800 dark:text-slate-250 w-1/4 relative align-top">
                      <button 
                        onClick={() => handleRemove(prop._id)}
                        className="absolute top-4 right-4 rounded-full bg-slate-100 p-1 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:hover:bg-rose-950/40"
                        title="Remove from comparison"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <div className="space-y-2 mt-2">
                        <img 
                          src={prop.images[0]} 
                          alt={prop.title} 
                          className="h-28 w-full object-cover rounded-xl border dark:border-slate-800"
                        />
                        <h3 className="font-extrabold text-slate-850 dark:text-slate-100 line-clamp-1 pr-6">{prop.title}</h3>
                        <p className="text-emerald-500 font-extrabold text-sm">${prop.price.toLocaleString()}</p>
                      </div>
                    </th>
                  ))}

                  {/* Filler columns if under 3 */}
                  {list.length < 3 && Array.from({ length: 3 - list.length }).map((_, i) => (
                    <th key={i} className="p-5 text-center text-slate-350 dark:text-slate-700 w-1/4 border-dashed border-l border-slate-100 dark:border-slate-800 vertical-align-middle">
                      <div className="py-12 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-xl">
                        <p className="font-bold">Add property</p>
                        <p className="text-[10px] text-slate-400 mt-1">To fill comparison deck</p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* 1. Core specs matrix */}
                {COMPARE_SPECS.map((spec) => (
                  <tr key={spec.key} className="border-b border-slate-100 dark:border-slate-850 hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="p-4 font-bold text-slate-500 bg-slate-50/20 dark:bg-slate-900/40">{spec.label}</td>
                    {list.map((prop) => (
                      <td key={prop._id} className="p-4 font-semibold text-slate-700 dark:text-slate-300">
                        {spec.format(prop[spec.key], prop)}
                      </td>
                    ))}
                    {list.length < 3 && Array.from({ length: 3 - list.length }).map((_, i) => (
                      <td key={i} className="p-4 bg-slate-50/5 dark:bg-slate-900/5"></td>
                    ))}
                  </tr>
                ))}

                {/* 2. Amenities separator header */}
                <tr className="bg-slate-50/70 dark:bg-slate-850 font-bold border-b border-slate-100 dark:border-slate-850">
                  <td colSpan={4} className="p-3 pl-5 text-slate-800 dark:text-slate-200">Conveniences & Amenities comparison</td>
                </tr>

                {/* 3. Amenities comparison */}
                {LIST_AMENITIES.map((amenity) => (
                  <tr key={amenity.key} className="border-b border-slate-100 dark:border-slate-850 hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="p-4 font-bold text-slate-500 bg-slate-50/20 dark:bg-slate-900/40">{amenity.label}</td>
                    {list.map((prop) => {
                      const hasAmenity = prop.amenities?.includes(amenity.key);
                      return (
                        <td key={prop._id} className="p-4">
                          {hasAmenity ? (
                            <div className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                              <Check className="h-4 w-4" />
                            </div>
                          ) : (
                            <div className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-50 text-slate-300 dark:bg-slate-850 dark:text-slate-600">
                              <Minus className="h-4 w-4" />
                            </div>
                          )}
                        </td>
                      );
                    })}
                    {list.length < 3 && Array.from({ length: 3 - list.length }).map((_, i) => (
                      <td key={i} className="p-4 bg-slate-50/5 dark:bg-slate-900/5"></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
}

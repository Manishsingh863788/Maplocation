import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { 
  Building, 
  MapPin, 
  Plus, 
  Search, 
  SlidersHorizontal, 
  X, 
  DollarSign, 
  Maximize2, 
  BedDouble, 
  Bath, 
  ArrowUpRight,
  ShieldAlert,
  CheckCircle,
  ExternalLink
} from 'lucide-react';

const stateCoordinates = {
  "uttarakhand": { lat: 30.0668, lng: 79.0193 },
  "maharashtra": { lat: 19.0760, lng: 72.8777 },
  "karnataka": { lat: 12.9716, lng: 77.5946 },
  "delhi": { lat: 28.7041, lng: 77.1025 },
  "goa": { lat: 15.4909, lng: 73.8278 },
  "gujarat": { lat: 23.2156, lng: 72.6369 },
  "tamil nadu": { lat: 13.0827, lng: 80.2707 },
  "rajasthan": { lat: 26.9124, lng: 75.7873 },
  "west bengal": { lat: 22.5726, lng: 88.3639 },
  "andhra pradesh": { lat: 16.5062, lng: 80.6480 },
  "telangana": { lat: 17.3850, lng: 78.4867 }
};

const indianStates = [
  "Uttarakhand", "Maharashtra", "Karnataka", "Delhi", "Goa", "Gujarat", 
  "Tamil Nadu", "Rajasthan", "West Bengal", "Andhra Pradesh", "Telangana",
  "Kerala", "Madhya Pradesh", "Uttar Pradesh", "Punjab", "Haryana", "Bihar"
];

export default function InvestmentPage() {
  const { user, token, isAuthenticated, login } = useAuth();
  const [searchParams] = useSearchParams();
  const stateQuery = searchParams.get('state') || '';

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [demoLoginLoading, setDemoLoginLoading] = useState(false);
  
  // Filters State
  const [filters, setFilters] = useState({
    search: '',
    state: stateQuery,
    city: '',
    propertyType: '',
    minPrice: '',
    maxPrice: ''
  });

  // Upload Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    propertyType: 'apartment',
    state: 'Uttarakhand',
    city: '',
    area: '',
    pincode: '',
    areaSqFt: '',
    bedrooms: '',
    bathrooms: '',
    imageUrl: '',
    constructionStatus: 'ready'
  });

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);
  
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);

  // Sync state query from URL
  useEffect(() => {
    if (stateQuery) {
      setFilters(prev => ({ ...prev, state: stateQuery }));
    }
  }, [stateQuery]);

  // Fetch properties
  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.state) params.state = filters.state;
      if (filters.city) params.city = filters.city;
      if (filters.propertyType) params.propertyType = filters.propertyType;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;

      const res = await api.get('/properties', { params });
      setProperties(res.data);
    } catch (err) {
      console.error('Error fetching properties:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProperties();
    }, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  // Leaflet Map Initializer
  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([22.9734, 78.6569], 5); // Center of India

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(map);

      L.control.zoom({
        position: 'bottomright'
      }).addTo(map);

      mapInstanceRef.current = map;
      markersGroupRef.current = L.layerGroup().addTo(map);
    }
  }, []);

  // Update Map Pins
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markers = markersGroupRef.current;
    if (!map || !markers) return;

    markers.clearLayers();

    if (properties.length === 0) return;

    const bounds = [];

    properties.forEach((prop) => {
      const coords = prop.address?.coordinates;
      if (coords && coords.lat && coords.lng) {
        bounds.push([coords.lat, coords.lng]);

        const formatPrice = (val) => {
          if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
          if (val >= 100000) return `₹${(val / 100000).toFixed(0)} L`;
          return `₹${val.toLocaleString()}`;
        };

        const propIcon = L.divIcon({
          className: 'property-map-pin',
          html: `
            <div class="flex flex-col items-center">
              <div class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-lg px-2 py-1 text-[9px] shadow-lg border border-white flex items-center gap-1 transition-all">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                ${formatPrice(prop.price)}
              </div>
              <div class="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[3px] border-t-blue-600 -mt-[1px]"></div>
            </div>
          `,
          iconSize: [60, 20],
          iconAnchor: [30, 20]
        });

        const marker = L.marker([coords.lat, coords.lng], { icon: propIcon })
          .addTo(markers)
          .bindPopup(`
            <div style="font-family: sans-serif; padding: 2px;">
              <h4 style="margin: 0 0 4px 0; font-size: 11px; font-weight: bold; color: #1e293b;">${prop.title}</h4>
              <p style="margin: 0 0 4px 0; font-size: 9px; color: #64748b;">${prop.address.city}, ${prop.address.state}</p>
              <strong style="font-size: 11px; color: #059669;">${formatPrice(prop.price)}</strong>
              <a href="/property/${prop._id}" style="display: block; margin-top: 6px; font-size: 9px; font-weight: bold; color: #2563eb; text-decoration: none;">View Listing →</a>
            </div>
          `);

        marker.on('click', () => {
          map.setView([coords.lat, coords.lng], 13);
        });
      }
    });

    if (bounds.length > 0 && filters.state) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 8 });
    }
  }, [properties, filters.state]);

  // Demo login
  const handleDemoLogin = async () => {
    setDemoLoginLoading(true);
    setFormError('');
    try {
      const res = await login('owner@estate.com', 'owner123');
      if (!res.success) {
        setFormError(res.message);
      }
    } catch (err) {
      setFormError('Demo login failed. Try logging in manually.');
    } finally {
      setDemoLoginLoading(false);
    }
  };

  // Upload Form Submission
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    const {
      title,
      description,
      price,
      propertyType,
      state,
      city,
      area,
      pincode,
      areaSqFt,
      bedrooms,
      bathrooms,
      imageUrl,
      constructionStatus
    } = formData;

    if (!title || !description || !price || !city || !area || !pincode || !areaSqFt) {
      setFormError('Please fill out all required fields.');
      return;
    }

    // Geocoding Simulation based on State Lookup
    const stateKey = state.toLowerCase();
    const coords = stateCoordinates[stateKey] || { lat: 22.9734 + (Math.random() - 0.5) * 4, lng: 78.6569 + (Math.random() - 0.5) * 4 };
    
    // Add small random jitter to prevent stacked pins in the same state
    const addressCoordinates = {
      lat: coords.lat + (Math.random() - 0.5) * 0.05,
      lng: coords.lng + (Math.random() - 0.5) * 0.05
    };

    const payload = {
      title,
      description,
      price: Number(price),
      propertyType,
      address: {
        state,
        city,
        area,
        pincode,
        coordinates: addressCoordinates
      },
      specifications: {
        areaSqFt: Number(areaSqFt),
        bedrooms: Number(bedrooms || 0),
        bathrooms: Number(bathrooms || 0),
        constructionStatus
      },
      images: [imageUrl || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop&q=80']
    };

    try {
      await api.post('/properties', payload);
      setFormSuccess(true);
      fetchProperties();
      setFormData({
        title: '',
        description: '',
        price: '',
        propertyType: 'apartment',
        state: 'Uttarakhand',
        city: '',
        area: '',
        pincode: '',
        areaSqFt: '',
        bedrooms: '',
        bathrooms: '',
        imageUrl: '',
        constructionStatus: 'ready'
      });
      setTimeout(() => {
        setIsModalOpen(false);
        setFormSuccess(false);
      }, 1500);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error creating property listing. Ensure you have owner/admin rights.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-slate-900 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
              <Building className="h-8 w-8 text-blue-500" />
              Pan-India Property Investment
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
              Explore high-yield investment properties, plots, and apartments across India, or register your own listings for sale.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="self-start md:self-center flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold px-5 py-3 rounded-xl transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Upload Property Listing
          </button>
        </div>
      </div>

      {/* Main Directory & Split Screen */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-6 flex flex-col">
        
        {/* Filters bar */}
        <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 items-center">
          
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-3.5 w-3.5 text-slate-500" />
            </span>
            <input 
              type="text" 
              placeholder="Search title/area..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-full text-xs pl-8 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-350 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <select
              value={filters.state}
              onChange={(e) => setFilters(prev => ({ ...prev, state: e.target.value }))}
              className="w-full text-xs px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-350 focus:outline-none focus:border-blue-500"
            >
              <option value="">All States</option>
              {indianStates.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div>
            <input 
              type="text" 
              placeholder="City (e.g. Rudrapur, Mumbai)..."
              value={filters.city}
              onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
              className="w-full text-xs px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-350 focus:outline-none"
            />
          </div>

          <div>
            <select
              value={filters.propertyType}
              onChange={(e) => setFilters(prev => ({ ...prev, propertyType: e.target.value }))}
              className="w-full text-xs px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-350 focus:outline-none"
            >
              <option value="">All Property Types</option>
              <option value="apartment">Apartment</option>
              <option value="villa">Villa</option>
              <option value="house">House</option>
              <option value="plot">Plot</option>
              <option value="commercial">Commercial</option>
            </select>
          </div>

          <div className="flex gap-2">
            <input 
              type="number" 
              placeholder="Min Price (₹)"
              value={filters.minPrice}
              onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
              className="w-1/2 text-xs px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-350 focus:outline-none"
            />
            <input 
              type="number" 
              placeholder="Max Price (₹)"
              value={filters.maxPrice}
              onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
              className="w-1/2 text-xs px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-350 focus:outline-none"
            />
          </div>

        </div>

        {/* Split Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-auto lg:h-[calc(100vh-22rem)] min-h-[500px]">
          
          {/* Listings side */}
          <div className="lg:col-span-7 flex flex-col h-full overflow-y-auto pr-1 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-900 pb-2">
              <span className="text-xs font-bold text-slate-400">
                {loading ? 'Fetching investments...' : `${properties.length} Investment Properties Found`}
              </span>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-3 bg-slate-900/10 border border-slate-900 rounded-2xl">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-blue-500"></div>
                <p className="text-xs text-slate-500 font-bold">Scanning properties data...</p>
              </div>
            ) : properties.length === 0 ? (
              <div className="text-center py-20 space-y-4 bg-slate-900/10 border border-slate-900 rounded-3xl">
                <SlidersHorizontal className="h-12 w-12 text-slate-700 mx-auto" />
                <div>
                  <h3 className="text-sm font-bold text-slate-300">No Investments Match Selection</h3>
                  <p className="text-xs text-slate-500 mt-1">Try widening your filters or state query parameters.</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {properties.map((prop) => {
                  const formatVal = (val) => {
                    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
                    if (val >= 100000) return `₹${(val / 100000).toFixed(0)} Lakh`;
                    return `₹${val.toLocaleString()}`;
                  };

                  return (
                    <div 
                      key={prop._id} 
                      className="group bg-slate-900/40 border border-slate-850 hover:border-slate-700 rounded-2xl overflow-hidden flex flex-col justify-between shadow-lg transition-all"
                    >
                      <div className="relative">
                        <img 
                          src={prop.images?.[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400'} 
                          alt={prop.title} 
                          className="h-44 w-full object-cover group-hover:scale-102 transition-transform duration-500" 
                        />
                        <span className="absolute top-3 left-3 bg-slate-950/80 text-blue-400 text-[8px] font-black uppercase px-2 py-0.5 rounded border border-blue-500/20">
                          {prop.propertyType}
                        </span>
                        {prop.verification?.isVerified && (
                          <span className="absolute top-3 right-3 bg-emerald-500/90 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded">
                            Verified
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
                          <h3 className="text-xs font-bold text-slate-200 line-clamp-1 group-hover:text-blue-400 transition-colors" title={prop.title}>
                            {prop.title}
                          </h3>
                          <p className="text-[10px] text-slate-500 flex items-center gap-0.5">
                            <MapPin className="h-3 w-3 text-red-500" />
                            {prop.address.city}, {prop.address.state}
                          </p>
                          <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed pt-1">
                            {prop.description}
                          </p>
                        </div>

                        <div className="space-y-3 pt-2">
                          {/* Details Row */}
                          <div className="flex justify-between items-center text-[10px] text-slate-450 border-t border-slate-900 pt-2">
                            <span className="flex items-center gap-0.5"><Maximize2 className="h-3 w-3" /> {prop.specifications.areaSqFt} SqFt</span>
                            {prop.specifications.bedrooms > 0 && (
                              <span className="flex items-center gap-0.5"><BedDouble className="h-3 w-3" /> {prop.specifications.bedrooms} BHK</span>
                            )}
                            {prop.specifications.bathrooms > 0 && (
                              <span className="flex items-center gap-0.5"><Bath className="h-3 w-3" /> {prop.specifications.bathrooms} Bath</span>
                            )}
                          </div>

                          {/* Price & CTA */}
                          <div className="flex justify-between items-center border-t border-slate-900/60 pt-2">
                            <span className="text-xs font-black text-emerald-500">{formatVal(prop.price)}</span>
                            <a 
                              href={`/property/${prop._id}`}
                              className="text-[10px] font-bold bg-slate-800 hover:bg-slate-750 hover:text-white px-3 py-1.5 rounded-lg flex items-center gap-0.5 transition-colors"
                            >
                              Explore <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Map Side */}
          <div className="lg:col-span-5 h-[300px] lg:h-full w-full sticky top-0 rounded-2xl overflow-hidden border border-slate-900">
            <div ref={mapRef} className="w-full h-full min-h-[300px]"></div>
          </div>

        </div>

      </div>

      {/* UPLOAD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                <Building className="h-5 w-5 text-blue-500" /> List Property for Sale
              </h3>
              <button 
                onClick={() => { setIsModalOpen(false); setFormError(''); }}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-all"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Auth check barrier */}
            {!isAuthenticated ? (
              <div className="p-6 text-center space-y-4">
                <div className="h-12 w-12 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-2xl flex items-center justify-center mx-auto">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-200">Owner Access Required</h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    You must sign in as a Property Owner or Agent to publish listings to our database. Use our quick demo login below to test instantly.
                  </p>
                </div>

                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                    {formError}
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2">
                  <button 
                    onClick={handleDemoLogin}
                    disabled={demoLoginLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold px-6 py-2.5 rounded-xl cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1 shadow-md shadow-blue-500/10"
                  >
                    {demoLoginLoading ? 'Logging in...' : 'Quick Demo Login (Owner)'}
                  </button>
                  <a 
                    href="/login"
                    className="border border-slate-800 hover:bg-slate-800 text-slate-350 text-xs font-bold px-6 py-2.5 rounded-xl text-center"
                  >
                    Sign In Manually
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUploadSubmit} className="space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                    {formError}
                  </div>
                )}

                {formSuccess && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-450 flex items-center gap-1.5 justify-center">
                    <CheckCircle className="h-4 w-4" /> Listing Published Successfully! Closing...
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-450 uppercase block">Listing Title *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Standard 3 BHK Apartment with Balcony"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Description *</label>
                    <textarea 
                      rows={3}
                      required
                      placeholder="Specify property highlights, colony facilities, access roads..."
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Price in INR (₹) *</label>
                    <input 
                      type="number" 
                      required
                      placeholder="e.g. 7500000"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Property Type *</label>
                    <select
                      value={formData.propertyType}
                      onChange={(e) => setFormData(prev => ({ ...prev, propertyType: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    >
                      <option value="apartment">Apartment</option>
                      <option value="villa">Villa</option>
                      <option value="house">House</option>
                      <option value="plot">Plot</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">State of India *</label>
                    <select
                      value={formData.state}
                      onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    >
                      {indianStates.map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">City *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Rudrapur"
                      value={formData.city}
                      onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Colony / Locality Area *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Alliance City"
                      value={formData.area}
                      onChange={(e) => setFormData(prev => ({ ...prev, area: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Pincode *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. 263153"
                      value={formData.pincode}
                      onChange={(e) => setFormData(prev => ({ ...prev, pincode: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Size in Sq.Ft *</label>
                    <input 
                      type="number" 
                      required
                      placeholder="e.g. 1800"
                      value={formData.areaSqFt}
                      onChange={(e) => setFormData(prev => ({ ...prev, areaSqFt: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Bedrooms count (0 for plots)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 3"
                      value={formData.bedrooms}
                      onChange={(e) => setFormData(prev => ({ ...prev, bedrooms: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Bathrooms count</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 3"
                      value={formData.bathrooms}
                      onChange={(e) => setFormData(prev => ({ ...prev, bathrooms: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Construction Status</label>
                    <select
                      value={formData.constructionStatus}
                      onChange={(e) => setFormData(prev => ({ ...prev, constructionStatus: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    >
                      <option value="ready">Ready to Move</option>
                      <option value="under_construction">Under Construction</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-455 uppercase block">Image URL link</label>
                    <input 
                      type="text" 
                      placeholder="https://images.unsplash.com/... (optional)"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                      className="w-full text-xs p-3 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl mt-1 text-slate-200 outline-none"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-4 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => { setIsModalOpen(false); setFormError(''); }}
                    className="px-5 py-2.5 border border-slate-850 hover:bg-slate-800 text-slate-350 text-xs rounded-xl font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-6 py-2.5 rounded-xl font-bold cursor-pointer"
                  >
                    Publish Listing
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

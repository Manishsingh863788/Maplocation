import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../services/api';
import Modal from '../components/common/Modal';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Map as MapIcon, 
  Scale, 
  Building, 
  FileText, 
  MapPin, 
  ArrowRight, 
  Shield, 
  ArrowLeft, 
  BookOpen, 
  Coins, 
  Lock, 
  Check, 
  Info,
  ExternalLink,
  ChevronRight,
  Filter,
  Sparkles,
  Search,
  PlusCircle,
  Heart,
  Calendar,
  Send,
  AlertCircle
} from 'lucide-react';

export default function IndiaLawsPage() {
  const [step, setStep] = useState(1); // 1: India Map, 2: Uttarakhand RERA, 3: Places for Sale API, 4: Property Blogs
  const [properties, setProperties] = useState([]);
  
  // RERA Portal States
  const [reraActiveTab, setReraActiveTab] = useState('projects'); // 'projects', 'agents', 'complaint', 'guidelines'
  const [reraSearchQuery, setReraSearchQuery] = useState('');
  const [selectedReraProject, setSelectedReraProject] = useState(null);
  
  // Complaint Form State
  const [complaintForm, setComplaintForm] = useState({
    builderName: '',
    projectName: '',
    description: '',
    complainantName: '',
    complainantEmail: ''
  });
  const [complaintSubmitted, setComplaintSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState('');

  // Places for Sale (API) States
  const [apiSearchQuery, setApiSearchQuery] = useState('');
  const [apiLoading, setApiLoading] = useState(false);
  const [apiResults, setApiResults] = useState([]);
  const [selectedApiProperty, setSelectedApiProperty] = useState(null);
  const [apiError, setApiError] = useState('');

  // Blogs States
  const [blogs, setBlogs] = useState([]);
  const [blogLoading, setBlogLoading] = useState(false);
  const [writeBlogOpen, setWriteBlogOpen] = useState(false);
  const [readBlogOpen, setReadBlogOpen] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [newBlogData, setNewBlogData] = useState({
    title: '',
    subtitle: '',
    category: 'RERA & Legal',
    content: '',
    authorName: '',
    coverImage: ''
  });
  const [blogFormError, setBlogFormError] = useState('');

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const geojsonLayerRef = useRef(null);
  const markersGroupRef = useRef(null);

  // Mock UKRERA Projects
  const reraProjects = [
    {
      regNo: 'UKREP06170000101',
      name: 'Metropolis Luxury Villa',
      promoter: 'John Doe Developers',
      address: 'Delhi-Nainital Highway, Rudrapur',
      type: 'Residential (Villa)',
      status: 'Approved',
      escrowAccount: '9876543210 (SBI)',
      completionDate: 'December 2026',
      lat: 28.9950,
      lng: 79.4120
    },
    {
      regNo: 'UKREP08180000215',
      name: 'Doon Valley Residency',
      promoter: 'UK Infra Builders',
      address: 'Rajpur Road, Dehradun',
      type: 'Residential (Apartment)',
      status: 'Under Construction',
      escrowAccount: '4567890123 (HDFC)',
      completionDate: 'June 2027',
      lat: 30.3165,
      lng: 78.0322
    },
    {
      regNo: 'UKREP11190000344',
      name: 'Sidharth Enclave',
      promoter: 'Sidharth Builders Ltd',
      address: 'Bareilly Road, Haldwani',
      type: 'Residential (Apartment)',
      status: 'Completed',
      escrowAccount: 'N/A - Fully Completed',
      completionDate: 'Completed',
      lat: 29.2183,
      lng: 79.5126
    },
    {
      regNo: 'UKREP02200000492',
      name: 'Devbhoomi Greens',
      promoter: 'Devbhoomi Housing Group',
      address: 'Rishikesh-Haridwar Road, Haridwar',
      type: 'Residential (Plots)',
      status: 'Approved',
      escrowAccount: '7890123456 (ICICI)',
      completionDate: 'September 2027',
      lat: 29.9457,
      lng: 78.1642
    }
  ];

  // Mock UKRERA Agents
  const reraAgents = [
    { regNo: 'UKREA06170000012', name: 'Manoj Sharma Associates', location: 'Dehradun', status: 'Registered' },
    { regNo: 'UKREA08180000045', name: 'Garhwal Properties & Consulting', location: 'Rishikesh', status: 'Registered' },
    { regNo: 'UKREA11190000098', name: 'Kumaon Real Estate & Finance', location: 'Rudrapur', status: 'Registered' }
  ];

  // Fetch blogs on load
  const fetchBlogs = async () => {
    setBlogLoading(true);
    try {
      const res = await api.get('/blogs');
      setBlogs(res.data);
    } catch (err) {
      console.error('Error fetching blogs:', err.message);
    } finally {
      setBlogLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Leaflet map initializer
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

  // Map view and layer controller based on Steps
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !markersGroup) return;

    // Clear previous markers
    markersGroup.clearLayers();

    // Remove old GeoJSON boundaries if any
    if (geojsonLayerRef.current) {
      map.removeLayer(geojsonLayerRef.current);
      geojsonLayerRef.current = null;
    }

    if (step === 1) {
      // Zoom to India
      map.setView([22.9734, 78.6569], 5);

      // Fetch and draw India states boundaries with proper boundaries
      fetch('https://raw.githubusercontent.com/AnujTiwari/India-State-GeoJSON/master/india_states.geojson')
        .then(res => res.json())
        .then(data => {
          if (!mapInstanceRef.current || step !== 1) return; // check if unmounted/changed
          
          const layer = L.geoJSON(data, {
            style: (feature) => {
              const stateName = feature.properties.NAME_1 || feature.properties.state_name || feature.properties.State_Name || feature.properties.name || '';
              const isUttarakhand = stateName.toLowerCase() === 'uttarakhand' || stateName.toLowerCase() === 'uttaranchal';
              return {
                fillColor: isUttarakhand ? '#10b981' : '#3b82f6',
                weight: isUttarakhand ? 3.5 : 1,
                opacity: 1,
                color: isUttarakhand ? '#059669' : '#cbd5e1',
                fillOpacity: isUttarakhand ? 0.45 : 0.08
              };
            },
            onEachFeature: (feature, layer) => {
              const stateName = feature.properties.NAME_1 || feature.properties.state_name || feature.properties.State_Name || feature.properties.name || 'State';
              const isUttarakhand = stateName.toLowerCase() === 'uttarakhand' || stateName.toLowerCase() === 'uttaranchal';
              
              layer.bindTooltip(stateName, { 
                direction: 'center', 
                permanent: isUttarakhand,
                className: isUttarakhand 
                  ? 'bg-emerald-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow border-0' 
                  : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-[8px] px-1 py-0.5 rounded shadow-sm opacity-80'
              });

              if (isUttarakhand) {
                layer.on('click', () => {
                  setStep(2);
                });
                layer.on('mouseover', () => {
                  layer.setStyle({ fillOpacity: 0.65, weight: 4.5 });
                });
                layer.on('mouseout', () => {
                  layer.setStyle({ fillOpacity: 0.45, weight: 3.5 });
                });
              } else {
                layer.on('mouseover', () => {
                  layer.setStyle({ fillOpacity: 0.2 });
                });
                layer.on('mouseout', () => {
                  layer.setStyle({ fillOpacity: 0.08 });
                });
              }
            }
          }).addTo(map);
          geojsonLayerRef.current = layer;
        })
        .catch(err => {
          console.error('Error fetching India boundaries GeoJSON:', err);
          // Fallback glowing marker if fetch fails
          const ukPulseIcon = L.divIcon({
            className: 'custom-pulse-marker',
            html: `
              <div class="flex flex-col items-center">
                <div class="bg-emerald-600 dark:bg-emerald-500 text-white rounded-full px-3 py-1 text-xs font-bold shadow-lg border-2 border-white dark:border-slate-900 flex items-center gap-1 animate-bounce">
                  <span>🌲 Uttarakhand</span>
                </div>
                <div class="w-3 h-3 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping -mt-1.5 border border-white"></div>
              </div>
            `,
            iconSize: [120, 40],
            iconAnchor: [60, 20]
          });
          L.marker([30.0668, 79.0193], { icon: ukPulseIcon })
            .addTo(markersGroup)
            .on('click', () => setStep(2));
        });

    } else if (step === 2) {
      // Zoom to Uttarakhand
      map.setView([30.15, 79.0], 8);

      // Plot RERA Project Pins
      reraProjects.forEach(proj => {
        const reraPin = L.divIcon({
          className: 'rera-project-marker',
          html: `
            <div class="flex flex-col items-center">
              <div class="bg-amber-600 dark:bg-amber-500 text-white rounded-full px-2.5 py-1 text-[9px] font-extrabold shadow-md border-2 border-white dark:border-slate-900 flex items-center gap-1 hover:scale-110 transition-all">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                RERA Approved
              </div>
              <div class="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-amber-600 dark:border-t-amber-500 -mt-[1px]"></div>
            </div>
          `,
          iconSize: [90, 30],
          iconAnchor: [45, 30]
        });

        L.marker([proj.lat, proj.lng], { icon: reraPin })
          .addTo(markersGroup)
          .on('click', () => {
            setSelectedReraProject(proj);
            setReraActiveTab('projects');
            map.setView([proj.lat, proj.lng], 12);
          });
      });

    } else if (step === 3) {
      // Zoom to Uttarakhand Center by default, wait for OSM search results
      if (apiResults.length > 0) {
        const bounds = L.latLngBounds(apiResults.map(r => [r.lat, r.lng]));
        map.fitBounds(bounds, { padding: [50, 50] });
      } else {
        map.setView([29.9, 79.3], 8);
      }

      // Plot search results
      apiResults.forEach(item => {
        const propertyIcon = L.divIcon({
          className: 'api-property-marker-icon',
          html: `
            <div class="flex flex-col items-center">
              <div class="bg-emerald-600 dark:bg-emerald-500 text-white rounded-full px-3 py-1 text-[10px] font-black shadow-md border border-white dark:border-slate-900 flex items-center gap-1 hover:scale-110 transition-all">
                <span class="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse"></span>
                ₹${(item.price / 100000).toFixed(0)} Lakhs
              </div>
              <div class="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-emerald-600 dark:border-t-emerald-500 -mt-[1px]"></div>
            </div>
          `,
          iconSize: [110, 30],
          iconAnchor: [55, 30]
        });

        L.marker([item.lat, item.lng], { icon: propertyIcon })
          .addTo(markersGroup)
          .on('click', () => {
            setSelectedApiProperty(item);
            map.setView([item.lat, item.lng], 13);
          });
      });
    } else if (step === 4) {
      // Zoom to Uttarakhand
      map.setView([30.0668, 79.0193], 7);
    }
  }, [step, apiResults]);

  // Clean up Leaflet on component unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // File RERA Complaint Handler
  const handleComplaintSubmit = (e) => {
    e.preventDefault();
    if (!complaintForm.builderName || !complaintForm.projectName || !complaintForm.description || !complaintForm.complainantName) {
      alert('Please fill out all required fields.');
      return;
    }
    const generatedId = 'UK-RERA-COMP-2026-' + Math.floor(10000 + Math.random() * 90000);
    setComplaintId(generatedId);
    setComplaintSubmitted(true);
  };

  const resetComplaintForm = () => {
    setComplaintForm({
      builderName: '',
      projectName: '',
      description: '',
      complainantName: '',
      complainantEmail: ''
    });
    setComplaintSubmitted(false);
  };

  // Search Places using OSM Nominatim API
  const handleApiSearch = async (e) => {
    e.preventDefault();
    if (!apiSearchQuery.trim()) return;

    setApiLoading(true);
    setApiError('');
    setSelectedApiProperty(null);
    setApiResults([]);

    try {
      const q = encodeURIComponent(`${apiSearchQuery}, Uttarakhand, India`);
      const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=6`);
      
      if (!response.ok) {
        throw new Error('Network error fetching OSM Nominatim API');
      }

      const data = await response.json();
      
      if (data.length === 0) {
        setApiError(`No places found for "${apiSearchQuery}" in Uttarakhand. Try another query.`);
        setApiLoading(false);
        return;
      }

      // Map Nominatim places to mock property listings available for sale
      const listings = data.map((place, idx) => {
        const placeName = place.display_name.split(',')[0];
        const randomSeed = placeName.length + idx;
        const price = 2500000 + (randomSeed % 15) * 1000000; // between 25 Lakhs and 1.75 Crore
        const areaSqFt = 1000 + (randomSeed % 20) * 100;
        const beds = 1 + (randomSeed % 4);
        const baths = Math.max(1, beds - 1);
        const types = ['plot', 'villa', 'apartment', 'house', 'commercial'];
        const pType = types[randomSeed % types.length];
        
        // Random covers
        const images = [
          'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400',
          'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400',
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400',
          'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400',
          'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=400'
        ];
        
        return {
          id: place.place_id + '-' + idx,
          title: `Premium For-Sale ${pType.charAt(0).toUpperCase() + pType.slice(1)} in ${placeName}`,
          description: `An exceptional opportunity to own this highly desired ${pType} situated directly in ${placeName}, Uttarakhand. Connected via municipal pipelines, 24/7 power, and wide asphalt access roads.`,
          price,
          propertyType: pType,
          address: {
            area: placeName,
            city: place.display_name.split(',')[1]?.trim() || 'Uttarakhand',
            state: 'Uttarakhand',
            full: place.display_name
          },
          specifications: {
            areaSqFt,
            bedrooms: pType === 'plot' ? 0 : beds,
            bathrooms: pType === 'plot' ? 0 : baths,
            ownership: 'Freehold Registered'
          },
          image: images[randomSeed % images.length],
          lat: parseFloat(place.lat),
          lng: parseFloat(place.lon)
        };
      });

      setApiResults(listings);
      
      // Center map on the first result
      if (mapInstanceRef.current && listings.length > 0) {
        mapInstanceRef.current.setView([listings[0].lat, listings[0].lng], 12);
      }

    } catch (err) {
      console.error('Nominatim API search error:', err.message);
      setApiError('Unable to access public search API. Please check your network and try again.');
    } finally {
      setApiLoading(false);
    }
  };

  // Like blog inside laws page
  const handleLikeBlog = async (e, blogId) => {
    e.stopPropagation();
    try {
      const res = await api.put(`/blogs/${blogId}/like`);
      setBlogs(prev => prev.map(b => b._id === blogId ? res.data : b));
      if (selectedBlog && selectedBlog._id === blogId) {
        setSelectedBlog(res.data);
      }
    } catch (err) {
      console.error('Error liking blog:', err.message);
    }
  };

  // Create Blog inside laws page
  const handleCreateBlogSubmit = async (e) => {
    e.preventDefault();
    setBlogFormError('');
    if (!newBlogData.title.trim() || !newBlogData.content.trim()) {
      setBlogFormError('Please fill out Title and Content.');
      return;
    }

    try {
      const payload = { ...newBlogData };
      if (!payload.authorName || !payload.authorName.trim()) {
        payload.authorName = user ? user.name : 'Anonymous Author';
      }
      if (!payload.coverImage || !payload.coverImage.trim()) {
        payload.coverImage = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop&q=80';
      }
      await api.post('/blogs', payload);
      setNewBlogData({
        title: '',
        subtitle: '',
        category: 'RERA & Legal',
        content: '',
        authorName: user ? user.name : '',
        coverImage: ''
      });
      setWriteBlogOpen(false);
      fetchBlogs();
    } catch (err) {
      console.error('Error publishing blog:', err.message);
      setBlogFormError(err.response?.data?.message || err.message || 'Error creating blog. Please try again.');
    }
  };

  // Filtered RERA projects based on search query
  const filteredReraProjects = reraProjects.filter(p => 
    p.name.toLowerCase().includes(reraSearchQuery.toLowerCase()) ||
    p.regNo.toLowerCase().includes(reraSearchQuery.toLowerCase()) ||
    p.promoter.toLowerCase().includes(reraSearchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950">
      
      {/* 1. STEP NAVIGATION HEADER */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shadow-sm py-4 px-6 z-20">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Interactive Mapping & Regulations Portal
            </span>
            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
              India Boundaries, RERA Portal & API Property Finder
            </h2>
          </div>

          {/* Stepper Tabs */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
            <button
              onClick={() => { setStep(1); setSelectedReraProject(null); setSelectedApiProperty(null); }}
              className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                step === 1 
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-slate-150 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-750 dark:text-slate-400'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              1. India Map
            </button>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            
            <button
              onClick={() => { setStep(2); setSelectedReraProject(null); setSelectedApiProperty(null); }}
              className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                step === 2 
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-slate-150 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-750 dark:text-slate-400'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              2. Uttarakhand RERA
            </button>
            <ChevronRight className="h-3 w-3 text-slate-400" />

            <button
              onClick={() => { setStep(3); setSelectedReraProject(null); setSelectedApiProperty(null); }}
              className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                step === 3 
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-slate-150 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-750 dark:text-slate-400'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              3. Places For Sale (API)
            </button>
            <ChevronRight className="h-3 w-3 text-slate-400" />

            <button
              onClick={() => { setStep(4); setSelectedReraProject(null); setSelectedApiProperty(null); }}
              className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                step === 4 
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-slate-150 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-750 dark:text-slate-400'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              4. Property Blogs
            </button>
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC WORKSPACE SPLIT VIEW */}
      <div className="flex-1 flex flex-col md:flex-row relative">
        
        {/* LEFT WORKSPACE PANELS */}
        <div className="w-full md:w-5/12 border-r border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/60 backdrop-blur-md flex flex-col z-10 max-h-[calc(100vh-9.5rem)] overflow-y-auto">
          
          <AnimatePresence mode="wait">
            
            {/* STEP 1: INDIA GEOGRAPHIC BOUNDARIES */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.3 }}
                className="p-6 md:p-8 space-y-6 flex-1 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                    <MapIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">India Geographic Boundaries</h3>
                    <p className="text-xs text-slate-550 dark:text-slate-400 mt-1">
                      Our interactive map highlights the legal boundaries of Indian states. Click the glowing green region on the map representing the state of <strong>Uttarakhand</strong> to review regional RERA property listings and statutory rules.
                    </p>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/40 border dark:border-slate-800/60 p-4 rounded-2xl space-y-3">
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
                      <Info className="h-4 w-4 text-emerald-500" /> Geography & Boundary Details
                    </h4>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                      Uttarakhand borders Tibet to the north, Nepal to the east, and Uttar Pradesh to the south. Real estate regulation here is governed by the state division of the <strong>Real Estate Regulatory Authority (UKRERA)</strong>, based in Dehradun.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Click to Proceed</span>
                    <button 
                      onClick={() => setStep(2)}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 hover:border-emerald-250 dark:border-slate-800 dark:hover:border-emerald-900 bg-emerald-50/10 hover:bg-emerald-50/20 dark:bg-slate-900/40 transition-all text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450 text-xs font-black animate-pulse">UK</span>
                        <div>
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Explore Uttarakhand</p>
                          <p className="text-[10px] text-slate-450">RERA Projects, Agents & Laws</p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-emerald-500 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-100 dark:border-slate-850">
                  <button
                    onClick={() => setStep(2)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-2xl py-3.5 px-4 text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/10 transition-all group cursor-pointer"
                  >
                    Open Uttarakhand RERA Map
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: UTTARAKHAND RERA PORTAL */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.3 }}
                className="p-6 md:p-8 space-y-5 flex-1 flex flex-col justify-between"
              >
                <div className="space-y-4 flex-1 flex flex-col min-h-0">
                  
                  {/* Title */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-450 flex items-center gap-1">
                      <Shield className="h-3.5 w-3.5" /> Uttarakhand RERA Portal
                    </span>
                    <button 
                      onClick={() => setStep(1)} 
                      className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 hover:text-slate-700"
                    >
                      <ArrowLeft className="h-3 w-3" /> Back to India Map
                    </button>
                  </div>

                  <div>
                    <h3 className="text-xl font-black text-slate-850 dark:text-slate-100">UKRERA Regulatory Database</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Verify developers and agents registered under the Uttarakhand Real Estate Regulatory Authority. Click project pins on the map to inspect certifications.
                    </p>
                  </div>

                  {/* Sub-Tabs */}
                  <div className="grid grid-cols-4 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                    {['projects', 'agents', 'complaint', 'laws'].map(tab => (
                      <button
                        key={tab}
                        onClick={() => { setReraActiveTab(tab); setSelectedReraProject(null); }}
                        className={`text-[9px] font-black py-1.5 rounded-lg capitalize transition-all cursor-pointer ${
                          reraActiveTab === tab
                            ? 'bg-white dark:bg-slate-750 text-amber-600 dark:text-slate-150 shadow-sm'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {tab === 'laws' ? 'ZALR Laws' : tab}
                      </button>
                    ))}
                  </div>

                  {/* Sub-Tab Contents */}
                  <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-3">
                    
                    {/* Tab: PROJECTS */}
                    {reraActiveTab === 'projects' && (
                      <div className="space-y-3">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                            <Search className="h-3.5 w-3.5 text-slate-400" />
                          </span>
                          <input 
                            type="text" 
                            placeholder="Search project name or reg no..."
                            value={reraSearchQuery}
                            onChange={(e) => setReraSearchQuery(e.target.value)}
                            className="w-full text-[10px] pl-8 pr-3 py-2 border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg dark:text-slate-350"
                          />
                        </div>

                        {selectedReraProject ? (
                          <div className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl space-y-3">
                            <div className="flex justify-between items-start">
                              <span className="text-[9px] bg-amber-600 text-white font-extrabold px-2 py-0.5 rounded">RERA Registered</span>
                              <button 
                                onClick={() => setSelectedReraProject(null)}
                                className="text-[10px] text-amber-600 hover:underline font-bold"
                              >
                                View All Projects
                              </button>
                            </div>
                            <h4 className="text-xs font-black text-slate-800 dark:text-slate-150">{selectedReraProject.name}</h4>
                            
                            <table className="w-full text-[10px] text-slate-600 dark:text-slate-400 space-y-1">
                              <tbody>
                                <tr>
                                  <td className="font-extrabold pr-2 py-0.5">Reg Number:</td>
                                  <td className="font-mono text-blue-600 dark:text-blue-400">{selectedReraProject.regNo}</td>
                                </tr>
                                <tr>
                                  <td className="font-extrabold pr-2 py-0.5">Promoter:</td>
                                  <td>{selectedReraProject.promoter}</td>
                                </tr>
                                <tr>
                                  <td className="font-extrabold pr-2 py-0.5">Location:</td>
                                  <td>{selectedReraProject.address}</td>
                                </tr>
                                <tr>
                                  <td className="font-extrabold pr-2 py-0.5">Project Type:</td>
                                  <td>{selectedReraProject.type}</td>
                                </tr>
                                <tr>
                                  <td className="font-extrabold pr-2 py-0.5">Escrow Bank A/C:</td>
                                  <td className="font-mono text-emerald-600">{selectedReraProject.escrowAccount}</td>
                                </tr>
                                <tr>
                                  <td className="font-extrabold pr-2 py-0.5">Timeline:</td>
                                  <td>{selectedReraProject.completionDate}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {filteredReraProjects.map(proj => (
                              <div 
                                key={proj.regNo}
                                onClick={() => setSelectedReraProject(proj)}
                                className="p-3 border dark:border-slate-800/80 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850/40 cursor-pointer flex justify-between items-center transition-colors"
                              >
                                <div>
                                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{proj.name}</h4>
                                  <p className="text-[9px] text-slate-400 mt-0.5">Reg: <span className="font-mono">{proj.regNo}</span></p>
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-400" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tab: AGENTS */}
                    {reraActiveTab === 'agents' && (
                      <div className="space-y-2">
                        {reraAgents.map(agent => (
                          <div key={agent.regNo} className="p-3 border dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 rounded-xl">
                            <div className="flex justify-between items-center">
                              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{agent.name}</h4>
                              <span className="text-[8px] bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold">Registered</span>
                            </div>
                            <table className="w-full text-[9px] text-slate-500 dark:text-slate-400 mt-1">
                              <tbody>
                                <tr>
                                  <td className="font-semibold pr-2">Reg ID:</td>
                                  <td className="font-mono text-blue-600 dark:text-blue-400">{agent.regNo}</td>
                                </tr>
                                <tr>
                                  <td className="font-semibold pr-2">Jurisdiction:</td>
                                  <td>{agent.location}, Uttarakhand</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Tab: COMPLAINT FORM */}
                    {reraActiveTab === 'complaint' && (
                      <div className="bg-slate-50 dark:bg-slate-900/30 p-4 border dark:border-slate-800 rounded-2xl">
                        {complaintSubmitted ? (
                          <div className="text-center py-4 space-y-3">
                            <div className="h-10 w-10 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                              <Check className="h-5 w-5" />
                            </div>
                            <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Complaint Registered Successfully</h4>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                              Your complaint has been logged in the UKRERA system. The authority will issue a summons to the developer.
                            </p>
                            <div className="bg-white dark:bg-slate-950 p-2.5 rounded-lg border dark:border-slate-800/80">
                              <p className="text-[9px] font-bold text-slate-400 uppercase">Docket Ref ID</p>
                              <p className="text-[11px] font-mono font-extrabold text-blue-600 select-all">{complaintId}</p>
                            </div>
                            <button 
                              onClick={resetComplaintForm}
                              className="text-[10px] text-blue-600 hover:underline font-bold"
                            >
                              File Another Complaint
                            </button>
                          </div>
                        ) : (
                          <form onSubmit={handleComplaintSubmit} className="space-y-3">
                            <span className="text-[10px] font-extrabold text-slate-700 dark:text-slate-350 block border-b pb-1 dark:border-slate-800">
                              Register Grievance (Form M)
                            </span>
                            
                            <div>
                              <label className="text-[9px] font-bold text-slate-500 uppercase">Complainant Name *</label>
                              <input 
                                type="text"
                                required
                                value={complaintForm.complainantName}
                                onChange={(e) => setComplaintForm(prev => ({ ...prev, complainantName: e.target.value }))}
                                placeholder="Your full name"
                                className="w-full text-[10px] border dark:border-slate-800 bg-white dark:bg-slate-900 rounded p-2 mt-0.5 dark:text-slate-350"
                              />
                            </div>

                            <div>
                              <label className="text-[9px] font-bold text-slate-500 uppercase">Project Name *</label>
                              <input 
                                type="text"
                                required
                                value={complaintForm.projectName}
                                onChange={(e) => setComplaintForm(prev => ({ ...prev, projectName: e.target.value }))}
                                placeholder="e.g. Metropolis Housing Phase II"
                                className="w-full text-[10px] border dark:border-slate-800 bg-white dark:bg-slate-900 rounded p-2 mt-0.5 dark:text-slate-350"
                              />
                            </div>

                            <div>
                              <label className="text-[9px] font-bold text-slate-500 uppercase">Builder/Promoter Name *</label>
                              <input 
                                type="text"
                                required
                                value={complaintForm.builderName}
                                onChange={(e) => setComplaintForm(prev => ({ ...prev, builderName: e.target.value }))}
                                placeholder="Builder name"
                                className="w-full text-[10px] border dark:border-slate-800 bg-white dark:bg-slate-900 rounded p-2 mt-0.5 dark:text-slate-350"
                              />
                            </div>

                            <div>
                              <label className="text-[9px] font-bold text-slate-500 uppercase">Description of Default *</label>
                              <textarea 
                                rows={3}
                                required
                                value={complaintForm.description}
                                onChange={(e) => setComplaintForm(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="State reasons (e.g. delay in possession, poor construction)"
                                className="w-full text-[10px] border dark:border-slate-800 bg-white dark:bg-slate-900 rounded p-2 mt-0.5 dark:text-slate-350 leading-relaxed"
                              />
                            </div>

                            <button
                              type="submit"
                              className="w-full bg-rose-600 hover:bg-rose-700 text-white rounded py-2 text-[10px] font-bold shadow transition-colors cursor-pointer"
                            >
                              Submit Grievance to Tribunal
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* Tab: LAWS (ZALR) */}
                    {reraActiveTab === 'laws' && (
                      <div className="space-y-3">
                        <div className="p-3.5 border border-rose-500/25 bg-rose-500/5 rounded-xl space-y-1.5">
                          <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/10 px-1.5 py-0.5 text-[8px] font-black text-rose-600">
                            <Info className="h-3 w-3" /> ZALR Land restriction
                          </span>
                          <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">250 Sqm Agricultural Purchase Limit</h4>
                          <p className="text-[10px] text-slate-650 dark:text-slate-400 leading-relaxed font-medium">
                            In Uttarakhand, any non-resident can purchase a maximum of <strong>250 square meters</strong> of agricultural land for residential purposes without special state government cabinet approval. Larger lands require specific commercial clearances.
                          </p>
                        </div>

                        <div className="p-3 border dark:border-slate-800 rounded-xl space-y-1.5">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Stamp Duty Rates in Uttarakhand</h4>
                          <p className="text-[10px] text-slate-500 dark:text-slate-405 leading-relaxed">
                            - <strong>Male Purchasers</strong>: 5% of property circle rate.<br />
                            - <strong>Female Purchasers</strong>: 3.75% of circle rate.<br />
                            - <strong>Joint Ownership (Male + Female)</strong>: 4.37% of circle rate.
                          </p>
                        </div>
                      </div>
                    )}

                  </div>

                </div>

                <div className="pt-6 border-t border-slate-100 dark:border-slate-850 flex gap-2">
                  <button 
                    onClick={() => setStep(1)}
                    className="flex-1 border border-slate-200 dark:border-slate-800 dark:text-slate-350 hover:bg-slate-50 rounded-xl py-3 text-[10px] font-bold cursor-pointer text-center"
                  >
                    Back to India
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 text-[10px] font-extrabold flex items-center justify-center gap-1.5 shadow cursor-pointer"
                  >
                    Open Place-Search API <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: PLACES FOR SALE (API SEARCH) */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.3 }}
                className="p-6 md:p-8 space-y-6 flex-1 flex flex-col justify-between"
              >
                <div className="space-y-4 flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-450 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> OSM Place Search API
                    </span>
                    <button 
                      onClick={() => setStep(2)} 
                      className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 hover:text-slate-700"
                    >
                      <ArrowLeft className="h-3 w-3" /> Back to RERA
                    </button>
                  </div>

                  <div>
                    <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">Find Places Available For Sale</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Query coordinates using the OpenStreetMap API. We fetch geographic points in Uttarakhand and list properties for sale at those spots.
                    </p>
                  </div>

                  {/* API Search Form */}
                  <form onSubmit={handleApiSearch} className="flex gap-2">
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Haridwar, Dehradun, Pantnagar..."
                      value={apiSearchQuery}
                      onChange={(e) => setApiSearchQuery(e.target.value)}
                      className="flex-1 text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={apiLoading}
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 text-xs font-black shadow flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {apiLoading ? 'Searching...' : 'Search API'}
                    </button>
                  </form>

                  {/* Search Results / Error Panel */}
                  <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-3">
                    {apiLoading && (
                      <div className="flex flex-col items-center justify-center py-10 space-y-2">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600"></div>
                        <p className="text-[10px] text-slate-455">Requesting OpenStreetMap Nominatim...</p>
                      </div>
                    )}

                    {apiError && (
                      <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30 rounded-xl text-[10px] font-bold flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{apiError}</span>
                      </div>
                    )}

                    {apiResults.length > 0 && !apiLoading && (
                      <div className="space-y-3">
                        <span className="text-[9px] font-black uppercase text-slate-400">Found {apiResults.length} Places for Sale</span>
                        
                        {apiResults.map(item => {
                          const isSelected = selectedApiProperty && selectedApiProperty.id === item.id;
                          return (
                            <div 
                              key={item.id}
                              onClick={() => {
                                setSelectedApiProperty(item);
                                if (mapInstanceRef.current) {
                                  mapInstanceRef.current.setView([item.lat, item.lng], 13);
                                }
                              }}
                              className={`p-3 rounded-2xl border transition-all cursor-pointer flex gap-3 ${
                                isSelected 
                                  ? 'border-blue-500 bg-blue-50/15 dark:bg-blue-900/10 shadow-sm' 
                                  : 'border-slate-100 hover:border-slate-200 dark:border-slate-800 dark:hover:border-slate-750'
                              }`}
                            >
                              <img src={item.image} alt={item.title} className="w-14 h-14 object-cover rounded-xl shadow-sm shrink-0" />
                              <div className="min-w-0 flex-1 flex flex-col justify-between">
                                <div>
                                  <span className="text-[8px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider">{item.propertyType}</span>
                                  <h4 className="text-xs font-bold text-slate-850 dark:text-slate-150 truncate mt-0.5">{item.title}</h4>
                                  <p className="text-[9px] text-slate-400 truncate">{item.address.full}</p>
                                </div>
                                <div className="flex items-center justify-between border-t dark:border-slate-800/60 pt-1 mt-1">
                                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-450">₹{(item.price / 100000).toFixed(2)} L</span>
                                  <span className="text-[9px] text-slate-400">{item.specifications.areaSqFt} SqFt</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {!apiLoading && apiResults.length === 0 && !apiError && (
                      <div className="text-center py-10">
                        <BookOpen className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto" />
                        <p className="text-[10px] text-slate-400 mt-2">Enter an Uttarakhand locality above and search standard OSM spatial nodes.</p>
                      </div>
                    )}
                  </div>

                </div>

                <div className="pt-6 border-t border-slate-100 dark:border-slate-850 flex gap-2">
                  <button 
                    onClick={() => setStep(2)}
                    className="flex-1 border border-slate-200 dark:border-slate-800 dark:text-slate-305 hover:bg-slate-50 rounded-xl py-3 text-[10px] font-bold cursor-pointer text-center"
                  >
                    Back to RERA
                  </button>
                  <button 
                    onClick={() => setStep(4)}
                    className="flex-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 text-[10px] font-extrabold flex items-center justify-center gap-1.5 shadow cursor-pointer"
                  >
                    Open Property Blogs <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: PROPERTY BLOGS PLATFORM */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.3 }}
                className="p-6 md:p-8 space-y-6 flex-1 flex flex-col justify-between"
              >
                <div className="space-y-4 flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-450 flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" /> Property Knowledge blogs
                    </span>
                    <button 
                      onClick={() => setStep(3)} 
                      className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 hover:text-slate-700"
                    >
                      <ArrowLeft className="h-3 w-3" /> Back to API search
                    </button>
                  </div>

                  <div className="flex justify-between items-center gap-4">
                    <div>
                      <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">Law & Buying Blogs</h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        Read or write real estate articles directly saved to our database registry.
                      </p>
                    </div>
                    <button
                      onClick={() => setWriteBlogOpen(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-[9px] font-extrabold px-3 py-2 rounded-xl flex items-center gap-1.5 shrink-0 shadow-md cursor-pointer hover:scale-102 transition-all"
                    >
                      <PlusCircle className="h-3.5 w-3.5" /> Write Post
                    </button>
                  </div>

                  {/* Blog feed container */}
                  <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-3">
                    {blogLoading ? (
                      <div className="flex flex-col items-center justify-center py-10 space-y-2">
                        <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600"></div>
                        <p className="text-[10px] text-slate-450">Loading articles...</p>
                      </div>
                    ) : blogs.length === 0 ? (
                      <p className="text-center text-xs text-slate-400 py-10">No blogs posted yet.</p>
                    ) : (
                      blogs.map(blog => (
                        <div 
                          key={blog._id || Math.random()}
                          onClick={() => { setSelectedBlog(blog); setReadBlogOpen(true); }}
                          className="p-3.5 border dark:border-slate-800/80 rounded-2xl hover:border-blue-300 dark:hover:border-slate-700 cursor-pointer transition-all flex gap-3.5 bg-white dark:bg-slate-900/40"
                        >
                          <img src={blog?.coverImage || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop&q=80'} alt={blog?.title || 'Blog'} className="w-14 h-14 object-cover rounded-xl shrink-0" />
                          <div className="min-w-0 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-center">
                                <span className="text-[8px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider">{blog?.category || 'General'}</span>
                                <span className="text-[8px] text-slate-400">{blog?.createdAt ? new Date(blog.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'Recent'}</span>
                              </div>
                              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate mt-0.5">{blog?.title || 'Untitled Blog'}</h4>
                              <p className="text-[10px] text-slate-450 line-clamp-1 mt-0.5">{blog?.subtitle || blog?.content || ''}</p>
                            </div>
                            <div className="flex items-center justify-between border-t dark:border-slate-800/50 pt-1 mt-1 text-[9px] text-slate-400">
                              <span className="font-semibold text-slate-650 dark:text-slate-350">✍️ {blog?.authorName || 'Anonymous Author'}</span>
                              <button 
                                onClick={(e) => handleLikeBlog(e, blog._id)}
                                className="flex items-center gap-0.5 text-slate-400 hover:text-rose-500 transition-colors"
                              >
                                <Heart className={`h-3 w-3 ${blog?.likes > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
                                <span className="font-bold">{blog?.likes || 0}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 dark:border-slate-850 flex gap-2">
                  <a
                    href="/blogs"
                    className="flex-1 border border-slate-250 dark:border-slate-800 dark:text-slate-350 hover:bg-slate-50 rounded-xl py-3 text-[10px] font-bold text-center"
                  >
                    Open Standalone Blog Page
                  </a>
                  <button 
                    onClick={() => setStep(1)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 text-[10px] font-extrabold text-center shadow cursor-pointer"
                  >
                    Return to Step 1 (India Map)
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

        </div>

        {/* RIGHT WORKSPACE: DYNAMIC LEAFLET MAP CONTAINER */}
        <div className="flex-1 h-[350px] md:h-auto relative z-0">
          
          <div ref={mapRef} className="w-full h-full min-h-[350px]" style={{ zIndex: 0 }}></div>

          {/* Map Overlay Badge */}
          <div className="absolute top-4 left-4 bg-white/95 dark:bg-slate-900/95 border dark:border-slate-800 rounded-2xl px-4 py-2 text-xs shadow-lg backdrop-blur-md flex items-center gap-2 z-10 animate-float pointer-events-none">
            <span className={`h-2.5 w-2.5 rounded-full ${
              step === 1 ? 'bg-blue-600 animate-pulse' :
              step === 2 ? 'bg-amber-500 animate-pulse' :
              'bg-emerald-500 animate-pulse'
            }`}></span>
            <span className="font-black text-slate-700 dark:text-slate-200">
              {step === 1 ? 'Focus: India Map (Click Uttarakhand)' : 
               step === 2 ? 'Focus: Uttarakhand RERA Project Pins' :
               step === 3 ? 'Focus: OSM Places For Sale (API)' :
               'Focus: Uttarakhand Real Estate blogs'}
            </span>
          </div>

          {/* Floating Selected RERA Project Overlay on Map */}
          {step === 2 && selectedReraProject && (
            <div className="absolute bottom-4 right-4 bg-white/95 dark:bg-slate-900/95 border dark:border-slate-800 rounded-3xl p-4 shadow-2xl backdrop-blur-md max-w-xs w-[90%] z-10 animate-slide-up flex flex-col gap-2.5">
              <button 
                onClick={() => setSelectedReraProject(null)}
                className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:scale-105 rounded-full p-1 transition-all"
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="space-y-1">
                <span className="text-[8px] font-black uppercase text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">RERA CERTIFIED</span>
                <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 pr-5 truncate mt-1">
                  {selectedReraProject.name}
                </h4>
                <p className="text-[9px] text-slate-400 font-mono">Reg ID: {selectedReraProject.regNo}</p>
                <p className="text-[10px] text-slate-550 dark:text-slate-350 pt-1">
                  Promoter: <strong>{selectedReraProject.promoter}</strong>
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Address: {selectedReraProject.address}
                </p>
                <div className="flex gap-2 text-[9px] text-emerald-600 pt-1 font-bold">
                  <span>🏦 Escrow Active</span>
                  <span>📅 Delivery: {selectedReraProject.completionDate}</span>
                </div>
              </div>
            </div>
          )}

          {/* Floating Selected API Property Overlay on Map */}
          {step === 3 && selectedApiProperty && (
            <div className="absolute bottom-4 right-4 bg-white/95 dark:bg-slate-900/95 border dark:border-slate-800 rounded-3xl p-4 shadow-2xl backdrop-blur-md max-w-xs w-[90%] z-10 animate-slide-up flex flex-col gap-3">
              <button 
                onClick={() => setSelectedApiProperty(null)}
                className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:scale-105 rounded-full p-1 transition-all"
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <img 
                src={selectedApiProperty.image} 
                alt={selectedApiProperty.title}
                className="w-full h-24 object-cover rounded-2xl shadow-sm"
              />

              <div className="space-y-1">
                <span className="text-[8px] font-black uppercase text-emerald-600 dark:text-emerald-450">
                  For Sale (OSM Node)
                </span>
                <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 pr-5 truncate">
                  {selectedApiProperty.title}
                </h4>
                <p className="text-[10px] text-slate-400 leading-normal line-clamp-2">
                  {selectedApiProperty.description}
                </p>
              </div>

              <div className="border-t dark:border-slate-800 pt-2 flex items-center justify-between">
                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                  ₹{(selectedApiProperty.price / 100000).toFixed(2)} Lakhs
                </span>
                <span className="text-[9px] text-slate-500 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                  📐 {selectedApiProperty.specifications.areaSqFt} SqFt
                </span>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* MODAL: WRITE BLOG INLINE */}
      <Modal
        isOpen={writeBlogOpen}
        onClose={() => setWriteBlogOpen(false)}
        title="Compose Property Article"
        size="lg"
      >
        <form onSubmit={handleCreateBlogSubmit} className="space-y-4">
          {blogFormError && (
            <div className="p-3 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl text-xs font-bold">
              {blogFormError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Blog Title *</label>
              <input 
                type="text" 
                required
                value={newBlogData.title}
                onChange={(e) => setNewBlogData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Title..."
                className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Subtitle</label>
              <input 
                type="text" 
                value={newBlogData.subtitle}
                onChange={(e) => setNewBlogData(prev => ({ ...prev, subtitle: e.target.value }))}
                placeholder="Catchy subtitle..."
                className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Category *</label>
              <select
                value={newBlogData.category}
                onChange={(e) => setNewBlogData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300"
              >
                <option value="RERA & Legal">RERA & Legal</option>
                <option value="Land Buying">Land Buying</option>
                <option value="Investment">Investment</option>
                <option value="General">General</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Author Name *</label>
              <input 
                type="text" 
                required
                value={newBlogData.authorName}
                onChange={(e) => setNewBlogData(prev => ({ ...prev, authorName: e.target.value }))}
                placeholder="Your name"
                className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Content Body *</label>
            <textarea 
              rows={5}
              required
              value={newBlogData.content}
              onChange={(e) => setNewBlogData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Start typing..."
              className="w-full text-xs border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-3 mt-1 dark:text-slate-300 leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-3 border-t dark:border-slate-800 pt-4">
            <button 
              type="button" 
              onClick={() => setWriteBlogOpen(false)}
              className="px-4 py-2 border dark:border-slate-800 dark:text-slate-350 hover:bg-slate-50 text-xs rounded-xl font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 py-2 rounded-xl font-bold flex items-center gap-1 cursor-pointer"
            >
              Publish Post <Send className="h-3 w-3" />
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: READ BLOG INLINE */}
      <Modal
        isOpen={readBlogOpen}
        onClose={() => { setReadBlogOpen(false); setSelectedBlog(null); }}
        title={selectedBlog?.category + " Blog"}
        size="lg"
      >
        {selectedBlog && (
          <div className="space-y-4">
            <h1 className="text-xl font-black text-slate-800 dark:text-slate-100 leading-tight">{selectedBlog.title}</h1>
            {selectedBlog.subtitle && <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{selectedBlog.subtitle}</p>}
            
            <div className="flex items-center justify-between text-[10px] text-slate-450 border-b border-slate-100 dark:border-slate-800/70 pb-3">
              <span>✍️ Written by <strong>{selectedBlog.authorName}</strong></span>
              <div className="flex items-center gap-3">
                <span>{new Date(selectedBlog.createdAt).toLocaleDateString()}</span>
                <button 
                  onClick={(e) => handleLikeBlog(e, selectedBlog._id)}
                  className="flex items-center gap-1 text-slate-500 hover:text-rose-500 font-bold"
                >
                  <Heart className={`h-3.5 w-3.5 text-rose-500 ${selectedBlog.likes > 0 ? 'fill-rose-500' : ''}`} />
                  <span>{selectedBlog.likes || 0} Likes</span>
                </button>
              </div>
            </div>

            <div className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed whitespace-pre-line font-sans pt-2">
              {selectedBlog.content}
            </div>

            <div className="flex justify-end pt-4 border-t dark:border-slate-800">
              <button 
                onClick={() => { setReadBlogOpen(false); setSelectedBlog(null); }}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-750 dark:text-slate-350 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}

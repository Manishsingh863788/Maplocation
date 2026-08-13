import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { 
  Building, 
  Upload, 
  Trash2, 
  Check, 
  X, 
  Plus, 
  Sliders, 
  Users, 
  Eye, 
  TrendingUp, 
  FileText,
  MapPin,
  Video
} from 'lucide-react';
import PropertyCard from '../components/property/PropertyCard';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [activeTab, setActiveTab] = useState('listings'); // 'listings', 'upload', 'leads'
  
  // Listings State
  const [myListings, setMyListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(false);

  // Leads State
  const [leads, setLeads] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  // Form Property Upload State
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    propertyType: 'apartment',
    city: 'Rudrapur',
    area: 'Metropolis City',
    landmark: '',
    pincode: '263153',
    lat: 28.9950,
    lng: 79.4120,
    areaSqFt: '',
    bedrooms: '',
    bathrooms: '',
    parkingSpaces: '',
    constructionStatus: 'ready',
    amenities: [],
    images: [],
    videoUrl: ''
  });

  const [uploading, setUploading] = useState(false);
  const [videoUploading, setVideoUploading] = useState(false);
  const [imageInput, setImageInput] = useState('');

  // Fetch Owner listings
  const loadMyListings = async () => {
    setLoadingListings(true);
    try {
      const res = await api.get('/properties', {
        params: { owner: user.id }
      });
      setMyListings(res.data);
    } catch (err) {
      console.error('Error fetching owner listings:', err.message);
    } finally {
      setLoadingListings(false);
    }
  };

  // Fetch Leads / Visits scheduled on Owner properties
  const loadLeads = async () => {
    setLoadingLeads(true);
    try {
      const res = await api.get('/appointments');
      setLeads(res.data);
    } catch (err) {
      console.error('Error fetching leads:', err.message);
    } finally {
      setLoadingLeads(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'listings') loadMyListings();
    if (activeTab === 'leads') loadLeads();
  }, [activeTab]);

  // Handle lead approval status update
  const handleLeadStatus = async (leadId, newStatus, buyerId, propertyName) => {
    try {
      const res = await api.put(`/appointments/${leadId}`, { status: newStatus });
      // Update local state
      setLeads((prev) => prev.map((l) => (l._id === leadId ? res.data : l)));
      
      // Emit alert update via Socket.io to notify buyer
      if (socket) {
        socket.emit('appointment_update', {
          buyerId,
          ownerId: user.id,
          status: newStatus,
          propertyName
        });
      }
      alert(`Appointment successfully ${newStatus}!`);
    } catch (err) {
      console.error('Error updating appointment:', err.message);
    }
  };

  // Video file upload handler
  const handleVideoFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setVideoUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.url) {
        setForm((prev) => ({ ...prev, videoUrl: res.data.url }));
        alert('Video uploaded successfully!');
      }
    } catch (err) {
      console.error('Error uploading video file:', err);
      alert(err.response?.data?.message || 'Error uploading video file.');
    } finally {
      setVideoUploading(false);
    }
  };

  // Add listing submit
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      const payload = {
        title: form.title,
        description: form.description,
        price: Number(form.price),
        propertyType: form.propertyType,
        address: {
          city: form.city,
          area: form.area,
          landmark: form.landmark,
          pincode: form.pincode,
          coordinates: {
            lat: Number(form.lat),
            lng: Number(form.lng)
          }
        },
        specifications: {
          areaSqFt: Number(form.areaSqFt),
          bedrooms: Number(form.bedrooms || 0),
          bathrooms: Number(form.bathrooms || 0),
          parkingSpaces: Number(form.parkingSpaces || 0),
          constructionStatus: form.constructionStatus
        },
        amenities: form.amenities,
        videoUrl: form.videoUrl,
        images: form.images.length > 0 ? form.images : [
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'
        ]
      };

      const res = await api.post('/properties', payload);
      
      // Notify all users in real-time about new property listed
      if (socket) {
        socket.emit('new_property_listed', res.data);
      }

      alert('Property listed successfully! Pending Admin verification approvals.');
      
      // Reset form
      setForm({
        title: '',
        description: '',
        price: '',
        propertyType: 'apartment',
        city: 'Rudrapur',
        area: 'Metropolis City',
        landmark: '',
        pincode: '263153',
        lat: 28.9950,
        lng: 79.4120,
        areaSqFt: '',
        bedrooms: '',
        bathrooms: '',
        parkingSpaces: '',
        constructionStatus: 'ready',
        amenities: [],
        images: [],
        videoUrl: ''
      });
      setActiveTab('listings');
    } catch (err) {
      console.error('Error creating property listing:', err.message);
      alert('Error creating listing.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddImage = () => {
    if (!imageInput.trim()) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, imageInput]
    }));
    setImageInput('');
  };

  const toggleAmenity = (val) => {
    const list = form.amenities;
    if (list.includes(val)) {
      setForm((prev) => ({ ...prev, amenities: list.filter((a) => a !== val) }));
    } else {
      setForm((prev) => ({ ...prev, amenities: [...list, val] }));
    }
  };

  const deleteProperty = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.delete(`/properties/${id}`);
      setMyListings((prev) => prev.filter((p) => p._id !== id));
      alert('Listing deleted successfully.');
    } catch (err) {
      console.error('Error deleting property:', err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 pb-12">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        
        {/* Analytics Section */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900/60 shadow-sm flex items-center gap-4">
            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-600 dark:bg-blue-900/20"><Building className="h-6 w-6" /></div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">My Listings</p>
              <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{myListings.length}</p>
            </div>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900/60 shadow-sm flex items-center gap-4">
            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600 dark:bg-emerald-900/20"><Users className="h-6 w-6" /></div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Total Leads</p>
              <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{leads.length}</p>
            </div>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900/60 shadow-sm flex items-center gap-4">
            <div className="rounded-xl bg-amber-500/10 p-3 text-amber-600 dark:bg-amber-900/20"><Eye className="h-6 w-6" /></div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Views Count</p>
              <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">1,240</p>
            </div>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900/60 shadow-sm flex items-center gap-4">
            <div className="rounded-xl bg-purple-500/10 p-3 text-purple-600 dark:bg-purple-900/20"><TrendingUp className="h-6 w-6" /></div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Rating Average</p>
              <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">4.7 ⭐</p>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold gap-6">
          <button 
            onClick={() => setActiveTab('listings')}
            className={`pb-3 flex items-center gap-1.5 transition-colors border-b-2 ${activeTab === 'listings' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Building className="h-4 w-4" />
            My Listings
          </button>
          <button 
            onClick={() => setActiveTab('upload')}
            className={`pb-3 flex items-center gap-1.5 transition-colors border-b-2 ${activeTab === 'upload' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Plus className="h-4 w-4" />
            Add Property
          </button>
          <button 
            onClick={() => setActiveTab('leads')}
            className={`pb-3 flex items-center gap-1.5 transition-colors border-b-2 ${activeTab === 'leads' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Users className="h-4 w-4" />
            Manage Inquiries ({leads.filter(l => l.status === 'pending').length})
          </button>
        </div>

        {/* TAB CONTENTS */}

        {/* TAB 1: listings */}
        {activeTab === 'listings' && (
          <div>
            {loadingListings ? (
              <p className="text-xs text-slate-400">Loading listings...</p>
            ) : myListings.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl space-y-3">
                <Building className="h-10 w-10 text-slate-200 mx-auto" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-350">No properties uploaded yet</p>
                <button onClick={() => setActiveTab('upload')} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white">
                  Add first listing
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
                {myListings.map((prop) => (
                  <div key={prop._id} className="relative group">
                    <PropertyCard property={prop} />
                    <button 
                      onClick={() => deleteProperty(prop._id)}
                      className="absolute top-3 left-3 bg-red-600 text-white rounded-lg p-2 hover:bg-red-700 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-30"
                      title="Delete Property"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Upload Property */}
        {activeTab === 'upload' && (
          <form onSubmit={handleUploadSubmit} className="bg-white dark:bg-slate-900 border dark:border-slate-800 p-6 rounded-3xl space-y-6 text-xs animate-fadeIn">
            
            <div className="border-b pb-3 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-850 dark:text-slate-200">List New Property</h2>
              <p className="text-[10px] text-slate-400 mt-0.5">Fill out specifications, amenities, and coordinates details</p>
            </div>

            {/* Grid form layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="space-y-4 md:col-span-2">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-400">Property Title</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Modern Glass Malibu Penthouse" 
                    value={form.title}
                    onChange={(e) => setForm({...form, title: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-400">Description</label>
                  <textarea 
                    rows={4}
                    required 
                    placeholder="Describe listing amenities, views, structural age, floor levels..."
                    value={form.description}
                    onChange={(e) => setForm({...form, description: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                  />
                </div>
              </div>

              {/* Price & Types */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-400">Price ($)</label>
                  <input 
                    type="number" 
                    required 
                    placeholder="e.g. 1250000" 
                    value={form.price}
                    onChange={(e) => setForm({...form, price: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl border border-slate-250 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-400">Property Type</label>
                  <select
                    value={form.propertyType}
                    onChange={(e) => setForm({...form, propertyType: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl border border-slate-250 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                  >
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="villa">Villa</option>
                    <option value="commercial">Commercial</option>
                    <option value="plot">Plot</option>
                  </select>
                </div>
              </div>

            </div>

            {/* Addressing and Coordinates */}
            <div className="border-t border-slate-100 pt-4 dark:border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-400">City</label>
                <input 
                  type="text" 
                  required 
                  value={form.city}
                  onChange={(e) => setForm({...form, city: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-400">Area Locality</label>
                <input 
                  type="text" 
                  required 
                  value={form.area}
                  onChange={(e) => setForm({...form, area: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-400">Latitude coordinate</label>
                <input 
                  type="number" 
                  step="0.0001"
                  required 
                  value={form.lat}
                  onChange={(e) => setForm({...form, lat: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-400">Longitude coordinate</label>
                <input 
                  type="number" 
                  step="0.0001"
                  required 
                  value={form.lng}
                  onChange={(e) => setForm({...form, lng: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                />
              </div>
            </div>

            {/* Specifications */}
            <div className="border-t border-slate-100 pt-4 dark:border-slate-800 grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-400">Area Sq Ft</label>
                <input type="number" required placeholder="e.g. 2400" value={form.areaSqFt} onChange={(e) => setForm({...form, areaSqFt: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none" />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-400">Bedrooms</label>
                <input type="number" placeholder="e.g. 3" value={form.bedrooms} onChange={(e) => setForm({...form, bedrooms: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none" />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-400">Bathrooms</label>
                <input type="number" placeholder="e.g. 2" value={form.bathrooms} onChange={(e) => setForm({...form, bathrooms: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none" />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-400">Parking Spaces</label>
                <input type="number" placeholder="e.g. 1" value={form.parkingSpaces} onChange={(e) => setForm({...form, parkingSpaces: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none" />
              </div>
              <div className="space-y-1 col-span-2 md:col-span-1">
                <label className="font-bold text-slate-600 dark:text-slate-400">Build Status</label>
                <select value={form.constructionStatus} onChange={(e) => setForm({...form, constructionStatus: e.target.value})} className="w-full px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none">
                  <option value="ready">Ready to Move</option>
                  <option value="under_construction">Under Construction</option>
                </select>
              </div>
            </div>

            {/* Images upload simulation */}
            <div className="border-t border-slate-100 pt-4 dark:border-slate-800 space-y-3">
              <label className="font-bold text-slate-600 dark:text-slate-400 block">Property Images Showcase (URLs)</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Paste direct Unsplash/Web image URLs here..." 
                  value={imageInput} 
                  onChange={(e) => setImageInput(e.target.value)} 
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-205 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                />
                <button 
                  type="button" 
                  onClick={handleAddImage}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-4 rounded-xl text-slate-750 font-bold"
                >
                  Add Image URL
                </button>
              </div>
              {form.images.length > 0 && (
                <div className="flex flex-wrap gap-2.5 mt-2">
                  {form.images.map((url, idx) => (
                    <div key={idx} className="relative rounded-lg overflow-hidden h-14 w-16 border bg-slate-100">
                      <img src={url} alt="upload" className="h-full w-full object-cover" />
                      <button 
                        type="button" 
                        onClick={() => setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))}
                        className="absolute top-0 right-0 bg-red-600 text-white rounded-bl p-0.5 hover:bg-red-750"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Property Video Tour Upload */}
            <div className="border-t border-slate-100 pt-4 dark:border-slate-800 space-y-3">
              <label className="font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Video className="h-4 w-4 text-blue-600" />
                Property Video Tour (Upload File or Paste Video URL)
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Direct Video File Upload */}
                <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-center hover:border-blue-500 transition-colors bg-slate-50/50 dark:bg-slate-850/50">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="space-y-1">
                    <Upload className="h-6 w-6 text-blue-500 mx-auto" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {videoUploading ? 'Uploading Video...' : 'Click to Upload Video File'}
                    </p>
                    <p className="text-[10px] text-slate-400">MP4, WebM, MOV, AVI up to 100MB</p>
                  </div>
                </div>

                {/* Video URL Input */}
                <div className="space-y-2 flex flex-col justify-center">
                  <label className="text-[11px] font-semibold text-slate-500">Or enter Direct Video Link / URL</label>
                  <input
                    type="text"
                    placeholder="https://example.com/property-tour.mp4"
                    value={form.videoUrl}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none text-xs"
                  />
                </div>
              </div>

              {/* Video Player Live Preview */}
              {form.videoUrl && (
                <div className="mt-3 rounded-2xl overflow-hidden border dark:border-slate-800 bg-black max-w-lg mx-auto relative group">
                  <video
                    src={form.videoUrl}
                    controls
                    className="w-full max-h-56 object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, videoUrl: '' }))}
                    className="absolute top-2 right-2 rounded-full bg-rose-600 p-1.5 text-white hover:bg-rose-700 shadow-md"
                    title="Remove Video"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Amenities Checklist checkboxes */}
            <div className="border-t border-slate-100 pt-4 dark:border-slate-800 space-y-2">
              <label className="font-bold text-slate-600 dark:text-slate-400 block">Select Conveniences</label>
              <div className="flex flex-wrap gap-2">
                {['swimming_pool', 'gym', 'garden', 'lift', 'pet_friendly', 'smart_home', 'security'].map((amenity) => {
                  const isActive = form.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`px-3 py-1.5 rounded-full border text-[10px] font-bold transition-all ${isActive ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/20 dark:text-blue-450 dark:border-blue-900' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-350'}`}
                    >
                      {amenity.replace('_', ' ')}
                    </button>
                  );
                })}
              </div>
            </div>

            <button 
              type="submit" 
              disabled={uploading}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {uploading ? 'Publishing listing...' : 'Upload Property Listing'}
            </button>
          </form>
        )}

        {/* TAB 3: Leads/Appointments Manager */}
        {activeTab === 'leads' && (
          <div className="space-y-4">
            {loadingLeads ? (
              <p className="text-xs text-slate-400">Loading leads...</p>
            ) : leads.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl space-y-3">
                <Users className="h-10 w-10 text-slate-200 mx-auto" />
                <p className="text-xs font-bold text-slate-850 dark:text-slate-300">No tour requests received yet</p>
                <p className="text-[10px] text-slate-400">Active requests submitted by buyers will reflect here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                {leads.map((lead) => (
                  <div 
                    key={lead._id}
                    className="bg-white dark:bg-slate-900 border dark:border-slate-800 p-5 rounded-2xl flex flex-col justify-between gap-4 text-xs shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-4">
                        <span className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${lead.type === 'meeting' ? 'bg-purple-100 text-purple-600 dark:bg-purple-950/20' : 'bg-blue-100 text-blue-600 dark:bg-blue-950/20'}`}>
                          {lead.type === 'meeting' ? 'Google Meet Video' : 'Physical Visit'}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold capitalize ${lead.status === 'approved' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : lead.status === 'rejected' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20'}`}>
                          {lead.status}
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-850 dark:text-slate-205 mt-2">
                        {lead.propertyName}
                      </h4>
                      
                      <div className="mt-3 border-t pt-2 dark:border-slate-850 space-y-1 text-slate-400 text-[10px]">
                        <p>Buyer: <span className="font-bold text-slate-655 dark:text-slate-300">{lead.buyerName}</span></p>
                        <p className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(lead.dateTime).toLocaleDateString()} at {new Date(lead.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>

                    {lead.status === 'pending' && (
                      <div className="flex gap-2 pt-2 border-t dark:border-slate-850">
                        <button 
                          onClick={() => handleLeadStatus(lead._id, 'approved', lead.buyerId, lead.propertyName)}
                          className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-emerald-500 hover:bg-emerald-600 py-2 font-bold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button 
                          onClick={() => handleLeadStatus(lead._id, 'rejected', lead.buyerId, lead.propertyName)}
                          className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-rose-500 hover:bg-rose-600 py-2 font-bold text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    )}

                    {lead.status === 'approved' && lead.meetLink && (
                      <p className="text-[10px] bg-slate-50 dark:bg-slate-850 p-2 rounded-lg text-slate-400 truncate">
                        Google Meet Link: <a href={lead.meetLink} target="_blank" rel="noreferrer" className="text-purple-600 underline font-semibold">{lead.meetLink}</a>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

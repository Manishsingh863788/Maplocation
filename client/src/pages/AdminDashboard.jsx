import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  Trash2, 
  Check, 
  X, 
  Users, 
  Building, 
  DollarSign, 
  ShieldAlert, 
  CheckCircle,
  Clock
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('moderation'); // 'moderation', 'users', 'properties'
  
  // States
  const [pendingProperties, setPendingProperties] = useState([]);
  const [allProperties, setAllProperties] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadModerationQueue = async () => {
    setLoading(true);
    try {
      const res = await api.get('/properties');
      // Filter out properties that are not verified
      const pending = res.data.filter((p) => !p.verification?.isVerified);
      setPendingProperties(pending);
      setAllProperties(res.data);
    } catch (err) {
      console.error('Error fetching admin details:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadAllUsers = async () => {
    setLoading(true);
    try {
      // In mock DB mode we can expose lists, or query profile records.
      // We will define a simulated list for admin preview if no users table is returned
      const res = await api.get('/properties'); // mock data check
      // For testing, since we don't have a direct users list REST api route yet, 
      // we'll simulate fetching seeded users (Sarah Connor, John Doe, Alex Mercer)
      setAllUsers([
        { _id: 'admin_id_seeder_2026', name: 'Sarah Connor', email: 'admin@estate.com', role: 'admin', phoneNumber: '+1 (555) 019-9231' },
        { _id: 'owner_id_seeder_2026', name: 'John Doe', email: 'owner@estate.com', role: 'owner', phoneNumber: '+1 (555) 014-2849' },
        { _id: 'buyer_id_seeder_2026', name: 'Alex Mercer', email: 'buyer@estate.com', role: 'buyer', phoneNumber: '+1 (555) 012-4822' }
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'moderation') loadModerationQueue();
    if (activeTab === 'users') loadAllUsers();
    if (activeTab === 'properties') loadModerationQueue(); // loads all properties
  }, [activeTab]);

  // Approve listing handler
  const handleApproveListing = async (propertyId) => {
    try {
      // Approve listing updates isVerified to true
      await api.put(`/properties/${propertyId}`, {
        verification: { isVerified: true, verifiedBy: user.name }
      });
      setPendingProperties((prev) => prev.filter((p) => p._id !== propertyId));
      alert('Listing successfully verified & published!');
    } catch (err) {
      console.error('Approval failed:', err.message);
    }
  };

  // Reject listing handler (deletes it)
  const handleRejectListing = async (propertyId) => {
    if (!window.confirm('Reject and delete this property listing?')) return;
    try {
      await api.delete(`/properties/${propertyId}`);
      setPendingProperties((prev) => prev.filter((p) => p._id !== propertyId));
      setAllProperties((prev) => prev.filter((p) => p._id !== propertyId));
      alert('Listing rejected & deleted.');
    } catch (err) {
      console.error('Rejection failed:', err.message);
    }
  };

  // Delete general listing
  const handleDeleteListing = async (propertyId) => {
    if (!window.confirm('Delete this listing from platform database?')) return;
    try {
      await api.delete(`/properties/${propertyId}`);
      setAllProperties((prev) => prev.filter((p) => p._id !== propertyId));
      alert('Listing deleted.');
    } catch (err) {
      console.error('Delete failed:', err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 pb-12">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        
        {/* Admin Dashboard header */}
        <div className="glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900/60 shadow-sm flex flex-col sm:flex-row items-center gap-4 justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Sarah Connor</h1>
              <p className="text-xs text-slate-400 mt-0.5">Admin Platform Console • System Moderation Dashboard</p>
            </div>
          </div>

          <div className="flex gap-4 text-xs font-semibold text-slate-655 dark:text-slate-400">
            <div className="text-center px-4 py-2 bg-slate-50 dark:bg-slate-850 rounded-xl border dark:border-slate-800">
              <p className="text-[10px] text-slate-450 uppercase">Total Volume</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">$425,000</p>
            </div>
            <div className="text-center px-4 py-2 bg-slate-50 dark:bg-slate-850 rounded-xl border dark:border-slate-800">
              <p className="text-[10px] text-slate-450 uppercase">Commision Revenue</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">$12,750</p>
            </div>
          </div>
        </div>

        {/* Tab selector */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold gap-6">
          <button 
            onClick={() => setActiveTab('moderation')}
            className={`pb-3 flex items-center gap-1.5 transition-colors border-b-2 ${activeTab === 'moderation' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <ShieldAlert className="h-4 w-4 text-amber-500" />
            Approvals Queue ({pendingProperties.length})
          </button>
          <button 
            onClick={() => setActiveTab('properties')}
            className={`pb-3 flex items-center gap-1.5 transition-colors border-b-2 ${activeTab === 'properties' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Building className="h-4 w-4" />
            All Properties ({allProperties.length})
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`pb-3 flex items-center gap-1.5 transition-colors border-b-2 ${activeTab === 'users' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Users className="h-4 w-4" />
            Manage Users ({allUsers.length})
          </button>
        </div>

        {/* TAB 1: Moderation Queue */}
        {activeTab === 'moderation' && (
          <div className="space-y-4">
            {loading ? (
              <p className="text-xs text-slate-400">Loading approvals...</p>
            ) : pendingProperties.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl space-y-3">
                <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-205">Approvals Queue Cleared</p>
                <p className="text-[10px] text-slate-400">All properties listed by owners are verified & published.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                {pendingProperties.map((prop) => (
                  <div 
                    key={prop._id}
                    className="bg-white dark:bg-slate-900 border dark:border-slate-800 p-5 rounded-2xl flex flex-col justify-between gap-4 text-xs shadow-sm hover:shadow-md"
                  >
                    <div>
                      <div className="flex gap-4">
                        <img src={prop.images[0]} alt={prop.title} className="h-20 w-24 object-cover rounded-xl border dark:border-slate-800" />
                        <div>
                          <span className="text-[9px] font-extrabold uppercase text-blue-500">{prop.propertyType}</span>
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 mt-1">{prop.title}</h4>
                          <p className="text-emerald-500 font-extrabold mt-1">${prop.price.toLocaleString()}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{prop.address.area}, {prop.address.city}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-3 border-t dark:border-slate-850">
                      <button 
                        onClick={() => handleApproveListing(prop._id)}
                        className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-emerald-500 hover:bg-emerald-600 py-2 font-bold text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Verify Approve
                      </button>
                      <button 
                        onClick={() => handleRejectListing(prop._id)}
                        className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-rose-500 hover:bg-rose-600 py-2 font-bold text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: All Properties Database */}
        {activeTab === 'properties' && (
          <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl overflow-hidden animate-fadeIn text-xs shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 border-b dark:border-slate-800 font-bold text-slate-500">
                  <th className="p-4">Property</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Verification</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {allProperties.map((prop) => (
                  <tr key={prop._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200">{prop.title}</td>
                    <td className="p-4 capitalize text-slate-550 dark:text-slate-400">{prop.propertyType}</td>
                    <td className="p-4 font-extrabold text-emerald-500">${prop.price.toLocaleString()}</td>
                    <td className="p-4">
                      {prop.verification?.isVerified ? (
                        <span className="text-emerald-500 font-bold flex items-center gap-1"><CheckCircle className="h-3.5 w-3.5" /> Verified</span>
                      ) : (
                        <span className="text-amber-500 font-bold flex items-center gap-1"><Clock className="h-3.5 w-3.5 animate-pulse" /> Under Review</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleDeleteListing(prop._id)}
                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                        title="Delete listing permanently"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: Users Database */}
        {activeTab === 'users' && (
          <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl overflow-hidden animate-fadeIn text-xs shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 border-b dark:border-slate-800 font-bold text-slate-500">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Contact Phone</th>
                  <th className="p-4">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {allUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="p-4 font-bold text-slate-850 dark:text-slate-200">{u.name}</td>
                    <td className="p-4 text-slate-550 dark:text-slate-400">{u.email}</td>
                    <td className="p-4 text-slate-550 dark:text-slate-400">{u.phoneNumber}</td>
                    <td className="p-4 capitalize">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${u.role === 'admin' ? 'bg-purple-100 text-purple-600 dark:bg-purple-950/20' : u.role === 'owner' ? 'bg-blue-100 text-blue-600 dark:bg-blue-950/20' : 'bg-slate-100 text-slate-655 dark:bg-slate-800 dark:text-slate-400'}`}>
                        {u.role}
                      </span>
                    </td>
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

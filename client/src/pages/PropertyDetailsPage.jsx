import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  MapPin, 
  BedDouble, 
  Bath, 
  Maximize, 
  Car, 
  CheckCircle2, 
  Star, 
  Compass, 
  Phone, 
  Mail, 
  MessageSquare, 
  Calendar, 
  Calculator, 
  School, 
  Compass as Train, 
  ShieldAlert,
  ArrowLeft,
  ChevronRight,
  Send,
  Video
} from 'lucide-react';
import MapContainer from '../components/map/MapContainer';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  
  // Image Viewer
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  // Mortgage EMI Calculator States
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(6.5);
  const [tenureYears, setTenureYears] = useState(30);

  // Booking / Visit States
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('');
  const [visitType, setVisitType] = useState('site_visit'); // 'site_visit' or 'meeting'
  const [bookingStatus, setBookingStatus] = useState('');

  // Live Review Form States
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    const fetchPropertyData = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/properties/${id}`);
        setData(res.data.property);
        setReviews(res.data.reviews || []);
      } catch (err) {
        console.error('Error fetching property details:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPropertyData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl text-center py-20 space-y-4">
        <ShieldAlert className="h-12 w-12 text-rose-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Listing Not Found</h3>
        <button onClick={() => navigate('/')} className="text-blue-600 font-bold hover:underline">
          Return to homepage
        </button>
      </div>
    );
  }

  // EMI Calculator Calculation logic
  const loanAmount = data.price * (1 - downPaymentPct / 100);
  const monthlyRate = (interestRate / 12) / 100;
  const totalMonths = tenureYears * 12;
  const emi = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
  
  const totalPayment = emi * totalMonths;
  const totalInterest = totalPayment - loanAmount;

  // Handle visit request creation
  const handleScheduleVisit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!visitDate || !visitTime) {
      alert('Please fill in both Date and Time.');
      return;
    }

    try {
      const dateTime = `${visitDate}T${visitTime}`;
      await api.post('/appointments', {
        propertyId: data._id,
        dateTime,
        type: visitType
      });
      setBookingStatus('success');
      alert(`Visit schedule request successfully created!`);
    } catch (err) {
      console.error('Visit booking error:', err.message);
      alert('Failed to book appointment. Please try again.');
    }
  };

  // Handle direct owner chat navigation
  const handleStartChat = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    // Redirect buyer dashboard directly to chat room with this owner
    navigate(`/buyer?chatWith=${data.ownerDetails?._id || data.owner}&propertyId=${data._id}`);
  };

  // Submit review form
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user.role !== 'buyer') {
      setReviewError('Only buyers can submit reviews.');
      return;
    }

    try {
      setReviewError('');
      const res = await api.post(`/properties/${data._id}/reviews`, {
        rating: newRating,
        comment: newComment
      });
      setReviews((prev) => [res.data, ...prev]);
      setNewComment('');
      alert('Review successfully posted!');
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Error submitting review.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 dark:bg-slate-950">
      
      {/* Back button */}
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => navigate('/')} 
          className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-350 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </button>
      </div>

      {/* Gallery Slider Banner */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-4 h-[400px]">
        {/* Large Main Image */}
        <div className="md:col-span-2 relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 border dark:border-slate-800">
          <img 
            src={data.images[activeImgIdx] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800'} 
            alt={data.title} 
            className="h-full w-full object-cover"
          />
          {data.verification?.isVerified && (
            <span className="absolute top-4 left-4 rounded-full bg-emerald-500 px-3 py-1 text-xs font-extrabold uppercase text-white shadow-md">
              Verified Listing
            </span>
          )}
        </div>

        {/* Smaller thumb grid */}
        <div className="grid grid-cols-2 md:grid-cols-1 gap-4 overflow-y-auto">
          {data.images.map((img, idx) => (
            <button 
              key={idx}
              onClick={() => setActiveImgIdx(idx)}
              className={`relative rounded-xl overflow-hidden h-[120px] md:h-[188px] border-2 transition-all ${activeImgIdx === idx ? 'border-blue-600 scale-95 shadow-md' : 'border-slate-100 hover:border-slate-300 dark:border-slate-800'}`}
            >
              <img src={img} alt="property thumbnail" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Page Body Details Grid */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Property Specs and Info */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Headline Details */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-4">
            <div className="flex justify-between items-start flex-wrap gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2.5 py-1 rounded-lg">
                  {data.propertyType}
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">
                  {data.title}
                </h1>
                <p className="flex items-center gap-1.5 text-xs text-slate-400 mt-1.5">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  {data.address.landmark}, {data.address.area}, {data.address.city}, {data.address.pincode}
                </p>
              </div>

              <div className="text-left sm:text-right bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl border dark:border-slate-800 min-w-[150px]">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Valuation Price</p>
                <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">
                  ${data.price.toLocaleString()}
                </p>
                <p className="text-[9px] text-slate-400 mt-0.5">Estimated fair market rate</p>
              </div>
            </div>

            {/* Core specs box */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-100 pt-4 dark:border-slate-850 text-xs text-slate-500 font-semibold dark:text-slate-400">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-850 text-slate-400"><BedDouble className="h-4 w-4" /></div>
                <div>
                  <p className="text-[10px] text-slate-400">Bedrooms</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300">{data.specifications.bedrooms || '0'} Beds</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-850 text-slate-400"><Bath className="h-4 w-4" /></div>
                <div>
                  <p className="text-[10px] text-slate-400">Bathrooms</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300">{data.specifications.bathrooms || '0'} Baths</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-850 text-slate-400"><Maximize className="h-4 w-4" /></div>
                <div>
                  <p className="text-[10px] text-slate-400">Area Sq Ft</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300">{data.specifications.areaSqFt} SqFt</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-850 text-slate-400"><Car className="h-4 w-4" /></div>
                <div>
                  <p className="text-[10px] text-slate-400">Parking Space</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300">{data.specifications.parkingSpaces || '0'} Park</p>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">About this Property</h3>
            <p className="text-xs leading-relaxed text-slate-655 dark:text-slate-400 whitespace-pre-line">
              {data.description}
            </p>
          </div>

          {/* Property Video Tour */}
          {data.videoUrl && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-4">
              <div className="flex items-center gap-2">
                <Video className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Property Video Tour</h3>
              </div>
              <div className="rounded-2xl overflow-hidden border dark:border-slate-800 bg-slate-950 flex items-center justify-center">
                {data.videoUrl.includes('youtube.com') || data.videoUrl.includes('youtu.be') || data.videoUrl.includes('vimeo.com') ? (
                  <iframe
                    title="Property Video Tour"
                    src={data.videoUrl}
                    className="w-full h-80 border-0"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={data.videoUrl}
                    controls
                    className="w-full max-h-96 object-contain"
                  />
                )}
              </div>
            </div>
          )}

          {/* Location Map */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Exact Location Map</h3>
            <div className="h-64 w-full rounded-2xl overflow-hidden border dark:border-slate-800 bg-slate-100">
              <iframe
                title="Property Exact Location"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                src={`https://maps.google.com/maps?q=${data.address.coordinates.lat},${data.address.coordinates.lng}&z=15&output=embed`}
              ></iframe>
            </div>
          </div>

          {/* Property Specifications Detail Grid */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Listing Specifications</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex justify-between border-b pb-2 dark:border-slate-800">
                <span className="text-slate-400">Construction Status</span>
                <span className="font-semibold text-slate-700 dark:text-slate-350 capitalize">{data.specifications.constructionStatus}</span>
              </div>
              <div className="flex justify-between border-b pb-2 dark:border-slate-800">
                <span className="text-slate-400">Property Age</span>
                <span className="font-semibold text-slate-700 dark:text-slate-350">{data.specifications.propertyAge} Years</span>
              </div>
              <div className="flex justify-between border-b pb-2 dark:border-slate-800">
                <span className="text-slate-400">Water Supply</span>
                <span className="font-semibold text-slate-700 dark:text-slate-350">{data.specifications.waterSupply}</span>
              </div>
              <div className="flex justify-between border-b pb-2 dark:border-slate-800">
                <span className="text-slate-400">Electricity Backup</span>
                <span className="font-semibold text-slate-700 dark:text-slate-350">{data.specifications.electricity}</span>
              </div>
              <div className="flex justify-between border-b pb-2 dark:border-slate-800">
                <span className="text-slate-400">Floor Level</span>
                <span className="font-semibold text-slate-700 dark:text-slate-350">{data.specifications.floor}</span>
              </div>
              <div className="flex justify-between border-b pb-2 dark:border-slate-800">
                <span className="text-slate-400">Ownership Type</span>
                <span className="font-semibold text-slate-700 dark:text-slate-350">{data.specifications.ownership}</span>
              </div>
            </div>
          </div>

          {/* Amenities checklist */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Amenities & Conveniences</h3>
            <div className="flex flex-wrap gap-2.5">
              {data.amenities.map((amenity, idx) => (
                <div 
                  key={idx}
                  className="flex items-center gap-1.5 rounded-full bg-slate-50 border border-slate-100 px-3.5 py-1.5 text-[10px] font-bold text-slate-600 dark:bg-slate-850 dark:border-slate-800 dark:text-slate-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="capitalize">{amenity.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Nearby Important POIs check (Simulated distances) */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Nearby Localities & Distances</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border dark:border-slate-800">
                <School className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-bold text-slate-700 dark:text-slate-300">Local Schools</p>
                  <p className="text-[10px] text-slate-400">Oakland Academy (0.4 mi), Malibu High (1.2 mi)</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border dark:border-slate-800">
                <Train className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="font-bold text-slate-700 dark:text-slate-300">Metro Stations</p>
                  <p className="text-[10px] text-slate-400">Metro Gold Line (0.5 mi), Union Station (2.8 mi)</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border dark:border-slate-800">
                <MapPin className="h-5 w-5 text-red-600" />
                <div>
                  <p className="font-bold text-slate-700 dark:text-slate-300">Shopping Centers</p>
                  <p className="text-[10px] text-slate-400">Westfield Shopping Plaza (0.8 mi), Civic Square (1.5 mi)</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border dark:border-slate-800">
                <Compass className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="font-bold text-slate-700 dark:text-slate-300">Hospitals & Care</p>
                  <p className="text-[10px] text-slate-400">St. Mary Urgent Care (0.3 mi), Central City Hospital (1.6 mi)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Mortgage EMI Calculator Section */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-6">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Mortgage EMI Estimator</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              {/* Sliders Input */}
              <div className="md:col-span-2 space-y-4 text-xs font-semibold text-slate-655 dark:text-slate-400">
                
                {/* Down Payment slider */}
                <div className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Down Payment</span>
                    <span className="text-blue-600 dark:text-blue-400">{downPaymentPct}% (${(data.price * downPaymentPct / 100).toLocaleString()})</span>
                  </div>
                  <input 
                    type="range" 
                    min={10} 
                    max={50} 
                    value={downPaymentPct} 
                    onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>

                {/* Interest rate slider */}
                <div className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Interest Rate</span>
                    <span className="text-blue-600 dark:text-blue-400">{interestRate}%</span>
                  </div>
                  <input 
                    type="range" 
                    min={3} 
                    max={12} 
                    step={0.1}
                    value={interestRate} 
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>

                {/* Tenure slider */}
                <div className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Loan Duration</span>
                    <span className="text-blue-600 dark:text-blue-400">{tenureYears} Years</span>
                  </div>
                  <input 
                    type="range" 
                    min={10} 
                    max={30} 
                    step={5}
                    value={tenureYears} 
                    onChange={(e) => setTenureYears(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>

              </div>

              {/* Outputs display */}
              <div className="bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl text-center space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Estimated Payment</p>
                <div>
                  <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">${Math.round(emi).toLocaleString()}</p>
                  <p className="text-[9px] text-slate-400">Per Month</p>
                </div>
                <div className="border-t border-slate-200 dark:border-slate-800 pt-3 text-[10px] space-y-1 text-slate-400 text-left">
                  <div className="flex justify-between"><span>Loan Principal:</span> <span className="font-bold text-slate-600 dark:text-slate-300">${Math.round(loanAmount).toLocaleString()}</span></div>
                  <div className="flex justify-between"><span>Total Interest:</span> <span className="font-bold text-slate-600 dark:text-slate-300">${Math.round(totalInterest).toLocaleString()}</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews section */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-6">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Reviews & Ratings</h3>
            
            {/* Review Form */}
            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4 border-b pb-6 dark:border-slate-800">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-350">Add a Review</p>
                
                {reviewError && <p className="text-xs text-rose-500 font-semibold">{reviewError}</p>}
                
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-400">Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button 
                      key={star}
                      type="button" 
                      onClick={() => setNewRating(star)}
                      className="text-slate-300 hover:scale-110 transition-transform"
                    >
                      <Star className={`h-5 w-5 ${newRating >= star ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'}`} />
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input 
                    type="text"
                    placeholder="Write your review comments here..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    required
                    className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white/50 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                  />
                  <button 
                    type="submit"
                    className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 flex items-center gap-1"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Post
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-xs text-slate-400 text-center py-2 border-b dark:border-slate-850">
                Please <a href="/login" className="text-blue-600 font-bold hover:underline">login</a> to write a verified review.
              </p>
            )}

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-6">No reviews submitted for this property yet.</p>
              ) : (
                reviews.map((rev, idx) => (
                  <div key={idx} className="space-y-1.5 text-xs border-b pb-3 last:border-b-0 dark:border-slate-800">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-750 dark:text-slate-300">{rev.buyerName}</span>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        <Star className="h-3 w-3 fill-amber-400" />
                        <span className="font-semibold text-slate-750 dark:text-slate-300">{rev.rating}</span>
                      </div>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 italic">"{rev.comment}"</p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Side Sticky Card: Booking schedule and owner contact */}
        <div className="lg:col-span-4 sticky top-24 space-y-6">
          
          {/* Owner details card */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-4 shadow-sm text-center">
            <img 
              src={data.ownerDetails?.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=owner`} 
              alt={data.ownerDetails?.name || 'Owner Avatar'} 
              className="h-20 w-20 rounded-full object-cover mx-auto bg-slate-100 border border-slate-200 dark:border-slate-800"
            />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Property Listed By</p>
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {data.ownerDetails?.name || 'John Doe (Owner)'}
              </h4>
              <p className="text-[11px] text-slate-400 capitalize">{data.ownerDetails?.role || 'owner'}</p>
            </div>

            {/* Direct Contact triggers */}
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <a 
                href={`tel:${data.ownerDetails?.phoneNumber || '+15550199000'}`}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-250 py-2 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-850"
              >
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                Call Owner
              </a>
              <a 
                href={`mailto:${data.ownerDetails?.email || 'owner@estate.com'}`}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-250 py-2 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-850"
              >
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                Email
              </a>
            </div>

            <button 
              onClick={handleStartChat}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white hover:bg-blue-700 shadow-md hover:shadow-blue-500/10 transition-all"
            >
              <MessageSquare className="h-4 w-4" />
              Start Live Chat
            </button>
          </div>

          {/* Schedule visit Form */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Book Tour/Meeting</h3>
            
            <form onSubmit={handleScheduleVisit} className="space-y-3.5 text-xs">
              
              {/* Visit Type selector */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVisitType('site_visit')}
                  className={`py-2 rounded-lg border font-semibold text-center flex items-center justify-center gap-1 ${visitType === 'site_visit' ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-800 dark:text-slate-350'}`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Site Tour
                </button>
                <button
                  type="button"
                  onClick={() => setVisitType('meeting')}
                  className={`py-2 rounded-lg border font-semibold text-center flex items-center justify-center gap-1 ${visitType === 'meeting' ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-800 dark:text-slate-350'}`}
                >
                  <Video className="h-3.5 w-3.5" />
                  Google Meet
                </button>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-450">Select Date</label>
                <input 
                  type="date"
                  required
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600 dark:text-slate-450">Select Time</label>
                <input 
                  type="time"
                  required
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                />
              </div>

              <button 
                type="submit"
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-3 text-xs font-bold text-white hover:bg-emerald-600 shadow-md hover:shadow-emerald-500/10 transition-all"
              >
                <Calendar className="h-4 w-4" />
                Send Booking Request
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}

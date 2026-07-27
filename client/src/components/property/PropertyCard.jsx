import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Share2, 
  MapPin, 
  BedDouble, 
  Bath, 
  Maximize, 
  Car, 
  CheckCircle2, 
  Star, 
  ChevronLeft, 
  ChevronRight,
  PlusSquare,
  MinusSquare
} from 'lucide-react';

export default function PropertyCard({ 
  property, 
  onCompareToggle, 
  isComparing = false,
  isSelected = false,
  onSelect 
}) {
  const [currentImgIdx, setCurrentImgIdx] = useState(0);
  const [isFavorite, setIsFavorite] = useState(() => {
    const favs = JSON.parse(localStorage.getItem('wishlist') || '[]');
    return favs.includes(property._id);
  });

  const images = property.images && property.images.length > 0 
    ? property.images 
    : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&auto=format&fit=crop&q=80'];

  const handleNextImage = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImgIdx((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImgIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  const toggleFavorite = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const favs = JSON.parse(localStorage.getItem('wishlist') || '[]');
    let updatedFavs;
    if (isFavorite) {
      updatedFavs = favs.filter(id => id !== property._id);
    } else {
      updatedFavs = [...favs, property._id];
    }
    localStorage.setItem('wishlist', JSON.stringify(updatedFavs));
    setIsFavorite(!isFavorite);
    // Custom window event to notify other page elements of wishlist updates
    window.dispatchEvent(new Event('wishlistUpdated'));
  };

  const handleShare = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const url = `${window.location.origin}/property/${property._id}`;
    navigator.clipboard.writeText(url);
    alert('Listing link copied to clipboard!');
  };

  return (
    <div 
      onClick={() => onSelect && onSelect(property)}
      className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-slate-900 border ${isSelected ? 'border-blue-500 shadow-md shadow-blue-500/10' : 'border-slate-100 dark:border-slate-800'}`}
    >
      {/* Image Slider Section */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-850">
        <img 
          src={images[currentImgIdx]} 
          alt={property.title} 
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        
        {/* Verification Badge */}
        {property.verification?.isVerified && (
          <span className="absolute top-3 left-3 z-10 flex items-center gap-1 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[9px] font-extrabold uppercase text-white backdrop-blur-md">
            <CheckCircle2 className="h-3 w-3" />
            Verified
          </span>
        )}

        {/* Carousel buttons */}
        {images.length > 1 && (
          <>
            <button 
              onClick={handlePrevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-white/70 backdrop-blur-sm text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button 
              onClick={handleNextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-white/70 backdrop-blur-sm text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Action Overlays */}
        <div className="absolute top-3 right-3 z-10 flex gap-1.5">
          <button 
            onClick={toggleFavorite}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-md text-slate-600 hover:text-rose-500 hover:scale-105 transition-all dark:bg-slate-900/80"
            title="Add to Wishlist"
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
          <button 
            onClick={handleShare}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-md text-slate-600 hover:text-blue-500 hover:scale-105 transition-all dark:bg-slate-900/80"
            title="Share Property"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        {/* Status Tag Overlay */}
        <div className="absolute bottom-3 left-3 z-10">
          <span className={`rounded-lg px-2 py-0.5 text-[9px] font-bold text-white shadow-sm capitalize ${property.status === 'sold' ? 'bg-rose-500' : property.status === 'under_negotiation' ? 'bg-amber-500' : 'bg-emerald-500'}`}>
            {property.status === 'under_negotiation' ? 'Negotiating' : property.status}
          </span>
        </div>
      </div>

      {/* Info Content Section */}
      <div className="flex flex-1 flex-col p-4">
        {/* Rating and Price */}
        <div className="flex items-center justify-between">
          <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
            ${property.price.toLocaleString()}
          </span>
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {property.ratings?.average > 0 ? property.ratings.average : 'New'}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className="mt-2 text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-1">
          {property.title}
        </h3>

        {/* Address */}
        <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
          <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
          <span className="truncate">{property.address.area}, {property.address.city}</span>
        </div>

        {/* Specifications Icons */}
        <div className="mt-4 grid grid-cols-4 gap-2 border-t border-slate-50 pt-3 dark:border-slate-850 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
          {property.specifications.bedrooms > 0 && (
            <div className="flex flex-col items-center gap-0.5">
              <BedDouble className="h-3.5 w-3.5 text-slate-400" />
              <span>{property.specifications.bedrooms} Bed</span>
            </div>
          )}
          {property.specifications.bathrooms > 0 && (
            <div className="flex flex-col items-center gap-0.5">
              <Bath className="h-3.5 w-3.5 text-slate-400" />
              <span>{property.specifications.bathrooms} Bath</span>
            </div>
          )}
          <div className="flex flex-col items-center gap-0.5">
            <Maximize className="h-3.5 w-3.5 text-slate-400" />
            <span>{property.specifications.areaSqFt} SqFt</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <Car className="h-3.5 w-3.5 text-slate-400" />
            <span>{property.specifications.parkingSpaces || 0} Park</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex gap-2 border-t border-slate-50 pt-3 dark:border-slate-850">
          <Link 
            to={`/property/${property._id}`}
            className="flex-1 rounded-xl bg-slate-100 py-2.5 text-center text-xs font-bold text-slate-700 hover:bg-blue-600 hover:text-white transition-all dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-blue-600"
          >
            View Details
          </Link>
          {onCompareToggle && (
            <button 
              onClick={(e) => { e.stopPropagation(); onCompareToggle(property); }}
              className={`rounded-xl p-2.5 transition-all ${isComparing ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 hover:bg-rose-100' : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600 dark:bg-slate-800 dark:text-slate-300'}`}
              title={isComparing ? "Remove from comparison" : "Add to comparison"}
            >
              {isComparing ? <MinusSquare className="h-4.5 w-4.5" /> : <PlusSquare className="h-4.5 w-4.5" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

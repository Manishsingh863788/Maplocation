import React, { useState, useRef, useEffect } from 'react';
import { 
  MapPin, 
  Navigation, 
  ZoomIn, 
  ZoomOut, 
  Compass, 
  PenTool, 
  RefreshCw, 
  Eye, 
  Phone, 
  ArrowRight,
  Info,
  X
} from 'lucide-react';
import Modal from '../common/Modal';

// Boundary variables mapping Rudrapur Uttarakhand coordinate box
const LAT_MIN = 28.93;
const LAT_MAX = 29.06;
const LNG_MIN = 79.33;
const LNG_MAX = 79.47;

export default function MapContainer({ properties = [], onPolygonChange, selectedProperty, setSelectedProperty }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // Geolocation
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);

  // Polygon Drawing States
  const [drawingMode, setDrawingMode] = useState(false);
  const [drawnPoints, setDrawnPoints] = useState([]); // [{lat, lng}]
  
  // Street view simulation
  const [streetViewOpen, setStreetViewOpen] = useState(false);
  const [streetViewProp, setStreetViewProp] = useState(null);

  // Live Map toggle
  const [useLiveMap, setUseLiveMap] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);

  const containerRef = useRef(null);

  // Map projection utilities
  const width = 1000;
  const height = 700;

  const toXY = (lat, lng) => {
    const x = ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * width;
    const y = (1 - (lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * height;
    return { x, y };
  };

  const toLatLng = (x, y) => {
    const lng = LNG_MIN + (x / width) * (LNG_MAX - LNG_MIN);
    const lat = LAT_MIN + (1 - y / height) * (LAT_MAX - LAT_MIN);
    return { lat: Math.round(lat * 10000) / 10000, lng: Math.round(lng * 10000) / 10000 };
  };

  // Center on property when selected in listing sidebar
  useEffect(() => {
    if (selectedProperty) {
      const { lat, lng } = selectedProperty.address.coordinates;
      const xy = toXY(lat, lng);
      // Center in container
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setPan({
          x: rect.width / 2 - xy.x * zoom,
          y: rect.height / 2 - xy.y * zoom
        });
      }
    }
  }, [selectedProperty]);

  // Handle Dragging / Panning
  const handleMouseDown = (e) => {
    if (drawingMode) return; // don't pan when drawing
    // Only drag with left click
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Handle Map Click (Adding Drawing Points or deselecting)
  const handleMapClick = (e) => {
    if (!drawingMode) return;
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left - pan.x;
    const clientY = e.clientY - rect.top - pan.y;

    const mapX = clientX / zoom;
    const mapY = clientY / zoom;

    const coords = toLatLng(mapX, mapY);
    setDrawnPoints((prev) => [...prev, coords]);
  };

  // Get Geolocation
  const detectUserLocation = () => {
    setLocating(true);
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setLocating(false);

        // Center map on user
        const xy = toXY(latitude, longitude);
        if (containerRef.current) {
          const rect = containerRef.current.getBoundingClientRect();
          setPan({
            x: rect.width / 2 - xy.x * zoom,
            y: rect.height / 2 - xy.y * zoom
          });
        }
      },
      (err) => {
        console.error('Browser Location error:', err.message);
        // Fallback user location in Central LA
        setUserLocation({ lat: 34.0522, lng: -118.2437 });
        setLocating(false);
      }
    );
  };

  // Zoom Operations
  const handleZoom = (direction) => {
    const factor = direction === 'in' ? 1.25 : 0.8;
    setZoom((prev) => Math.max(0.5, Math.min(prev * factor, 4)));
  };

  // Reset filter polygon drawing
  const clearPolygon = () => {
    setDrawnPoints([]);
    if (onPolygonChange) onPolygonChange(null);
  };

  // Finish Drawing Polygon
  const applyPolygonFilter = () => {
    if (drawnPoints.length >= 3) {
      if (onPolygonChange) {
        onPolygonChange(drawnPoints);
      }
    }
    setDrawingMode(false);
  };

  const getMarkerColor = (status) => {
    if (status === 'sold') return '#f87171'; // Red
    if (status === 'under_negotiation') return '#fbbf24'; // Yellow
    return '#34d399'; // Green Available
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl border border-slate-100 bg-blue-50/20 dark:bg-slate-950 dark:border-slate-800 flex flex-col">
      {/* Map Control Overlay */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="flex rounded-xl bg-white/90 p-1 shadow-md backdrop-blur-md dark:bg-slate-900/90 dark:border dark:border-slate-800">
          <button 
            onClick={() => handleZoom('in')}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button 
            onClick={() => handleZoom('out')}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col rounded-xl bg-white/90 p-1 shadow-md backdrop-blur-md dark:bg-slate-900/90 dark:border dark:border-slate-800 gap-1">
          <button 
            onClick={detectUserLocation}
            className={`rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 ${locating ? 'animate-spin text-blue-600' : 'text-slate-600 dark:text-slate-300'}`}
            title="Find My Location"
          >
            <Navigation className="h-4 w-4" />
          </button>
          
          <button 
            onClick={() => {
              setDrawingMode(!drawingMode);
              if (!drawingMode) setDrawnPoints([]);
            }}
            className={`rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 ${drawingMode ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400' : 'text-slate-600 dark:text-slate-300'}`}
            title="Draw Custom Filter Area"
          >
            <PenTool className="h-4 w-4" />
          </button>

          {drawnPoints.length > 0 && (
            <button 
              onClick={clearPolygon}
              className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
              title="Clear Drawn Area"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="absolute top-4 right-4 z-10 flex gap-2">
        {/* Toggle Live Map vs Mock Simulation */}
        <button
          onClick={() => setUseLiveMap(!useLiveMap)}
          className="rounded-xl bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-md backdrop-blur-md hover:bg-slate-100 dark:bg-slate-900 dark:border dark:border-slate-800 dark:text-slate-300"
        >
          {useLiveMap ? 'View Simulated Map' : 'View Live Google Map'}
        </button>

        {!useLiveMap && (
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold shadow-md backdrop-blur-md dark:border dark:border-slate-800 ${showHeatmap ? 'bg-orange-500 text-white border-orange-600' : 'bg-white/90 text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-350'}`}
          >
            {showHeatmap ? 'Hide Heatmap' : 'Show Price Heatmap'}
          </button>
        )}

        {/* Legend */}
        {!useLiveMap && (
          <div className="hidden sm:flex items-center gap-3 rounded-xl bg-white/90 px-3 py-1.5 text-[10px] font-semibold text-slate-600 shadow-md backdrop-blur-md dark:bg-slate-900 dark:border dark:border-slate-800 dark:text-slate-300">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-400"></span> Available</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-yellow-400"></span> Negotiating</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-400"></span> Sold</span>
          </div>
        )}
      </div>

      {/* Polygon Drawing Banner */}
      {drawingMode && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 rounded-2xl bg-white px-4 py-2.5 shadow-xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 max-w-sm w-[90%] justify-between">
          <div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Area Filter Drawing</p>
            <p className="text-[10px] text-slate-400">Click coordinates on the map. Add 3+ nodes.</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={clearPolygon}
              className="rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-slate-500 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button 
              onClick={applyPolygonFilter}
              disabled={drawnPoints.length < 3}
              className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-[10px] font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Search Area
            </button>
          </div>
        </div>
      )}

      {/* LIVE MAP MODE */}
      {useLiveMap ? (
        <div className="h-full w-full bg-slate-100 dark:bg-slate-950 flex items-center justify-center relative">
          <iframe
            title="Google Map Live"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            src={
              selectedProperty
                ? `https://maps.google.com/maps?q=${selectedProperty.address.coordinates.lat},${selectedProperty.address.coordinates.lng}&z=14&output=embed`
                : `https://maps.google.com/maps?q=Rudrapur,Uttarakhand,India&z=13&output=embed`
            }
          ></iframe>
        </div>
      ) : (
        /* SIMULATED MAP SVG CANVAS */
        <div 
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={handleMapClick}
          className={`relative h-full w-full select-none overflow-hidden bg-slate-50 dark:bg-slate-900 ${isDragging ? 'cursor-grabbing' : drawingMode ? 'cursor-crosshair' : 'cursor-grab'}`}
        >
          {/* Vector SVGs drawing roads and coasts */}
          <svg 
            width={width * zoom} 
            height={height * zoom} 
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px)`,
              transition: isDragging ? 'none' : 'transform 0.05s ease-out'
            }}
            className="absolute top-0 left-0 bg-[#e3f2fd] dark:bg-[#0f172a]"
          >
            {/* Ocean Bay Malibu Coastline */}
            <path 
              d={`M 0 ${600 * zoom} Q ${250 * zoom} ${550 * zoom}, ${600 * zoom} ${700 * zoom} L 0 ${700 * zoom} Z`} 
              fill="#90caf9" 
              className="dark:fill-[#1e293b]"
            />
            <path 
              d={`M 0 ${600 * zoom} Q ${250 * zoom} ${550 * zoom}, ${600 * zoom} ${700 * zoom}`} 
              fill="none" 
              stroke="#64b5f6" 
              strokeWidth={4} 
              className="dark:stroke-[#334155]"
            />

            {/* Griffith Park green zone */}
            <rect 
              x={550 * zoom} 
              y={80 * zoom} 
              width={200 * zoom} 
              height={140 * zoom} 
              rx={15 * zoom} 
              fill="#c8e6c9" 
              className="dark:fill-[#14532d]/40"
            />
            <text x={650 * zoom} y={150 * zoom} fontSize={10 * zoom} textAnchor="middle" className="fill-emerald-800/60 dark:fill-emerald-400/30 font-bold">Griffith Park</text>

            {/* Point Dume park Malibu */}
            <path 
              d={`M 30 * zoom ${520 * zoom} A ${40 * zoom} ${40 * zoom} 0 0 1 ${90 * zoom} ${580 * zoom}`}
              fill="none" 
              stroke="#a5d6a7" 
              strokeWidth={20} 
              className="dark:stroke-[#14532d]/30"
            />

            {/* LA River Vector */}
            <path 
              d={`M ${620 * zoom} 0 Q ${600 * zoom} ${250 * zoom}, ${680 * zoom} ${450 * zoom} T ${850 * zoom} ${700 * zoom}`} 
              fill="none" 
              stroke="#90caf9" 
              strokeWidth={6 * zoom} 
              className="dark:stroke-[#1e293b]"
            />

            {/* Price Heatmap Overlay */}
            {showHeatmap && (
              <g opacity="0.45" style={{ mixBlendMode: 'multiply' }} className="dark:opacity-30">
                <circle cx={80 * zoom} cy={500 * zoom} r={140 * zoom} fill="url(#malibu-heat)" />
                <circle cx={420 * zoom} cy={350 * zoom} r={160 * zoom} fill="url(#sm-heat)" />
                <circle cx={850 * zoom} cy={100 * zoom} r={170 * zoom} fill="url(#pasadena-heat)" />
                <defs>
                  <radialGradient id="malibu-heat">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="sm-heat">
                    <stop offset="0%" stopColor="#f97316" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="pasadena-heat">
                    <stop offset="0%" stopColor="#eab308" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
                  </radialGradient>
                </defs>
              </g>
            )}

            {/* Highways */}
            {/* Pacific Coast Hwy */}
            <path 
              d={`M 0 ${595 * zoom} Q ${245 * zoom} ${545 * zoom}, ${595 * zoom} ${695 * zoom}`} 
              fill="none" 
              stroke="#cbd5e1" 
              strokeWidth={3 * zoom} 
              className="dark:stroke-[#334155]"
            />
            {/* Freeway 10 */}
            <path 
              d={`M 0 ${400 * zoom} L ${1000 * zoom} ${500 * zoom}`} 
              fill="none" 
              stroke="#cbd5e1" 
              strokeWidth={4 * zoom} 
              className="dark:stroke-[#475569]/50"
            />
            {/* Freeway 210 */}
            <path 
              d={`M 0 ${80 * zoom} L ${1000 * zoom} ${180 * zoom}`} 
              fill="none" 
              stroke="#cbd5e1" 
              strokeWidth={4 * zoom} 
              className="dark:stroke-[#475569]/50"
            />

            {/* Area Text labels */}
            <text x={80 * zoom} y={500 * zoom} fontSize={12 * zoom} className="fill-slate-400 dark:fill-slate-500 font-bold opacity-60">DINESHPUR RD</text>
            <text x={420 * zoom} y={350 * zoom} fontSize={12 * zoom} className="fill-slate-400 dark:fill-slate-500 font-bold opacity-60">AWAS VIKAS</text>
            <text x={680 * zoom} y={290 * zoom} fontSize={12 * zoom} className="fill-slate-400 dark:fill-slate-500 font-bold opacity-60">CIVIL LINES</text>
            <text x={850 * zoom} y={100 * zoom} fontSize={12 * zoom} className="fill-slate-400 dark:fill-slate-500 font-bold opacity-60">SIDCUL</text>

            {/* Draw active filter polygon lines */}
            {drawnPoints.length > 0 && (
              <g>
                <polygon 
                  points={drawnPoints.map(p => {
                    const xy = toXY(p.lat, p.lng);
                    return `${xy.x * zoom},${xy.y * zoom}`;
                  }).join(' ')} 
                  fill="rgba(37, 99, 235, 0.12)"
                  stroke="#2563eb"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
                {drawnPoints.map((pt, idx) => {
                  const xy = toXY(pt.lat, pt.lng);
                  return (
                    <circle 
                      key={idx}
                      cx={xy.x * zoom}
                      cy={xy.y * zoom}
                      r={5}
                      fill="#2563eb"
                      stroke="#fff"
                      strokeWidth={1.5}
                    />
                  );
                })}
              </g>
            )}
          </svg>

          {/* DOM Element Pins placed on top of Map */}
          <div 
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px)`,
              transition: isDragging ? 'none' : 'transform 0.05s ease-out',
              width: width * zoom,
              height: height * zoom
            }}
            className="absolute top-0 left-0 pointer-events-none"
          >
            {/* Geolocation Pin */}
            {userLocation && (
              <div 
                style={{
                  position: 'absolute',
                  left: toXY(userLocation.lat, userLocation.lng).x * zoom,
                  top: toXY(userLocation.lat, userLocation.lng).y * zoom,
                  transform: 'translate(-50%, -50%)'
                }}
                className="pointer-events-auto z-10"
              >
                <div className="relative flex h-6 w-6 items-center justify-center">
                  <div className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></div>
                  <div className="relative rounded-full bg-blue-600 p-1.5 text-white border border-white">
                    <Compass className="h-3 w-3" />
                  </div>
                </div>
              </div>
            )}

            {/* Property Marker Pins */}
            {properties.map((prop) => {
              const { lat, lng } = prop.address.coordinates;
              const xy = toXY(lat, lng);
              const isSelected = selectedProperty && selectedProperty._id === prop._id;
              const color = getMarkerColor(prop.status);

              return (
                <div 
                  key={prop._id}
                  style={{
                    position: 'absolute',
                    left: xy.x * zoom,
                    top: xy.y * zoom,
                    transform: 'translate(-50%, -100%)'
                  }}
                  className="pointer-events-auto z-20 group"
                >
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProperty(prop);
                    }}
                    className={`flex flex-col items-center drop-shadow-md transition-transform hover:scale-110 ${isSelected ? 'scale-125 z-30' : ''}`}
                  >
                    <div 
                      style={{ backgroundColor: color }}
                      className="flex h-8 items-center gap-1 rounded-full px-2.5 text-[10px] font-bold text-white shadow-lg border border-white"
                    >
                      <MapPin className="h-3 w-3" />
                      <span>${(prop.price / 1000).toFixed(0)}k</span>
                    </div>
                    {/* Small triangle under marker */}
                    <div 
                      style={{ borderTopColor: color }}
                      className="h-0 w-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] -mt-[1px]"
                    />
                  </button>
                </div>
              );
            })}

            {/* Selected Property Popup Info Window */}
            {selectedProperty && (
              <div 
                style={{
                  position: 'absolute',
                  left: toXY(selectedProperty.address.coordinates.lat, selectedProperty.address.coordinates.lng).x * zoom,
                  top: (toXY(selectedProperty.address.coordinates.lat, selectedProperty.address.coordinates.lng).y * zoom) - 40,
                  transform: 'translate(-50%, -100%)'
                }}
                className="pointer-events-auto z-45 w-64 glass-card p-3 rounded-2xl animate-float"
              >
                {/* Close window */}
                <button 
                  onClick={() => setSelectedProperty(null)}
                  className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500"
                >
                  <X className="h-3 w-3" />
                </button>

                <div className="space-y-2">
                  <img 
                    src={selectedProperty.images[0]} 
                    alt={selectedProperty.title} 
                    className="h-28 w-full rounded-xl object-cover"
                  />
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-blue-600 dark:text-blue-400">
                      {selectedProperty.propertyType}
                    </span>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate pr-4">
                      {selectedProperty.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 truncate">
                      {selectedProperty.address.area}, {selectedProperty.address.city}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-850">
                    <span className="text-xs font-bold text-emerald-500">
                      ${selectedProperty.price.toLocaleString()}
                    </span>
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => {
                          setStreetViewProp(selectedProperty);
                          setStreetViewOpen(true);
                        }}
                        className="rounded-lg p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-500 transition-colors"
                        title="View Street Panoramic"
                      >
                        <Eye className="h-3 w-3" />
                      </button>
                      <button 
                        onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${selectedProperty.address.coordinates.lat},${selectedProperty.address.coordinates.lng}`)}
                        className="rounded-lg p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-500 transition-colors"
                        title="Navigate Directions"
                      >
                        <Navigation className="h-3 w-3" />
                      </button>
                      <a 
                        href={`/property/${selectedProperty._id}`}
                        className="rounded-lg bg-blue-600 p-1.5 text-white hover:bg-blue-700 transition-colors"
                        title="View Details Page"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Street View Simulation Modal */}
      <Modal 
        isOpen={streetViewOpen} 
        onClose={() => { setStreetViewOpen(false); setStreetViewProp(null); }}
        title={`Street Panoramic View: ${streetViewProp?.title}`}
        size="lg"
      >
        <div className="relative h-96 w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
          {/* Simulated 360 tour */}
          <img 
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&auto=format&fit=crop&q=80" 
            alt="360 view panorama" 
            className="absolute inset-0 h-full w-full object-cover opacity-80 animate-pulse-slow"
          />
          {/* Compass overlay */}
          <div className="absolute top-4 left-4 bg-black/60 text-white rounded-lg px-2.5 py-1.5 text-[10px] font-bold flex items-center gap-1.5 backdrop-blur-md">
            <Compass className="h-3.5 w-3.5 animate-spin" />
            <span>Facing North-West (Coordinates: {streetViewProp?.address.coordinates.lat}, {streetViewProp?.address.coordinates.lng})</span>
          </div>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white rounded-xl px-4 py-2 text-[10px] text-center max-w-sm backdrop-blur-md">
            <p className="font-bold">Interact Panoramic View</p>
            <p className="text-slate-300 mt-0.5">Drag to rotate 360° street view perspective. Double click to walk path.</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}

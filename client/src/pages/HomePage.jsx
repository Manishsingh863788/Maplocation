import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Scale, 
  Search, 
  MapPin, 
  Map as MapIcon, 
  ExternalLink, 
  Shield, 
  Info, 
  Coins, 
  BookOpen, 
  Sparkles, 
  Building, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';

// Comprehensive Real Estate Laws and Rules Database for Indian States & UTs
const stateLawsDatabase = {
  "uttarakhand": {
    name: "Uttarakhand",
    type: "state",
    reraName: "UKRERA (Uttarakhand Real Estate Regulatory Authority)",
    reraUrl: "https://rera.uk.gov.in",
    stampDuty: "Male: 5.0% | Female: 3.75% | Joint: 4.37%",
    agriculturalLimit: "Max 250 Sq. Meters (approx. 2700 sq.ft) of agricultural land for residential use without state cabinet permission.",
    lawsSummary: "The Uttarakhand Zamindari Abolition and Land Reforms (ZALR) Act governs land purchases. Non-residents face stringent verification for buying properties outside municipal limits. Projects with land size above 500 sqm or exceeding 8 apartments must register with UKRERA.",
    reraStatus: "Active & Enforced",
    keyRules: [
      "Mandatory RERA registration for all promoters/agents.",
      "70% of buyer funds must be kept in a separate escrow account for construction costs.",
      "Developers cannot change project designs without consent of 2/3rd of allottees.",
      "Five-year structural defect liability clause on the developer."
    ]
  },
  "uttar pradesh": {
    name: "Uttar Pradesh",
    type: "state",
    reraName: "UP RERA (Uttar Pradesh Real Estate Regulatory Authority)",
    reraUrl: "https://up-rera.in",
    stampDuty: "Male: 7% | Female: 6% (with 10,000 INR rebate up to 10 Lakh value)",
    agriculturalLimit: "Non-agriculturists must obtain permission from the District Collector under Section 89 of UP Revenue Code to buy agricultural land.",
    lawsSummary: "UP RERA is one of the most active regulatory bodies in India, dealing with major hubs in Noida, Greater Noida, Ghaziabad, and Lucknow. Stamp duty is calculated based on circle rates, which are updated periodically by district administrations.",
    reraStatus: "Highly Active",
    keyRules: [
      "Strict enforcement of possession timelines with standard interest penalties for delays.",
      "Mandatory registration of joint development agreements.",
      "Clear demarcation of carpet area over super built-up area.",
      "Escrow account compliance monitored via online portal quarterly audits."
    ]
  },
  "maharashtra": {
    name: "Maharashtra",
    type: "state",
    reraName: "MahaRERA (Maharashtra Real Estate Regulatory Authority)",
    reraUrl: "https://maharera.maharashtra.gov.in",
    stampDuty: "Male: 6% | Female: 5% (Depends on Municipal Corporation limits; includes Metro Cess)",
    agriculturalLimit: "Only verified agriculturists can purchase agricultural land. Non-agriculturists require special permission from the Commissioner.",
    lawsSummary: "MahaRERA was the pioneer in establishing state-level real estate oversight. It features robust dispute resolution, conciliation benches, and strict mandates on title insurance and builder declarations.",
    reraStatus: "Fully Integrated & Active",
    keyRules: [
      "Strict penalization for advertising unregistered projects.",
      "Compulsory disclosure of layout plans, approvals, and sub-lease agreements.",
      "Consent of 2/3rd of buyers required for structural modifications.",
      "Standardised sale agreement format with mandatory registration before taking booking amounts > 10%."
    ]
  },
  "karnataka": {
    name: "Karnataka",
    type: "state",
    reraName: "Karnataka RERA (K-RERA)",
    reraUrl: "https://rera.karnataka.gov.in",
    stampDuty: "Male: 5% | Female: 5% (Additionally, 2% surcharge & 10% cess on stamp duty applies)",
    agriculturalLimit: "Section 79A & B of the Karnataka Land Reforms Act was repealed in 2020, allowing non-agriculturists to buy agricultural land, subject to overall holding limits.",
    lawsSummary: "Governs major property markets in Bangalore, Mysore, and Mangalore. Real estate developers must register project updates on the online portal monthly.",
    reraStatus: "Highly Active",
    keyRules: [
      "Compulsory occupancy certificate (OC) before handing over units to buyers.",
      "Interest for delay is aligned with SBI lending rate + 2%.",
      "Strict verification of land titles and encumbrance certificates.",
      "All advertisements must prominently display the K-RERA registration number."
    ]
  },
  "delhi": {
    name: "Delhi",
    type: "union_territory",
    reraName: "Delhi Real Estate Regulatory Authority (D-RERA)",
    reraUrl: "https://rera.delhi.gov.in",
    stampDuty: "Male: 6% | Female: 4% | Joint: 5% (Plus 1% transfer duty for commercial properties)",
    agriculturalLimit: "Agricultural land purchase is subject to the Delhi Land Reforms Act, highly restricted and subject to DDA zoning maps.",
    lawsSummary: "Real estate in the national capital is managed under D-RERA, in coordination with the Delhi Development Authority (DDA) Master Plan 2021/2041 and MCD building bylaws.",
    reraStatus: "Active",
    keyRules: [
      "Covers all commercial and residential developments over 500 square meters.",
      "Requires fire safety clearances, environment certificates, and structural stability certifications.",
      "Strict check on unauthorized colony constructions.",
      "Mandatory allocation of parking slots within building plans."
    ]
  },
  "haryana": {
    name: "Haryana",
    type: "state",
    reraName: "HARERA (Gurugram & Panchkula Benches)",
    reraUrl: "https://haryanarera.gov.in",
    stampDuty: "Urban Male: 7% | Urban Female: 5% | Rural: 5% Male / 3% Female",
    agriculturalLimit: "Requires registry clearance and compliance with the Haryana Development and Regulation of Urban Areas Act.",
    lawsSummary: "Haryana RERA is bifurcated into Gurugram Bench (for the NCR tech hub) and Panchkula Bench (for the rest of Haryana). Gurugram deals with high-value commercial and luxury housing project disputes.",
    reraStatus: "Highly Active (Two Benches)",
    keyRules: [
      "Developer must provide clear title certificate verified by a legal advocate.",
      "Escrow compliance with monthly bank verification audits.",
      "Strict enforcement of licensing by the Town & Country Planning Department.",
      "Adherence to carpet area definitions with compensation metrics for deficit."
    ]
  },
  "gujarat": {
    name: "Gujarat",
    type: "state",
    reraName: "GujRERA (Gujarat Real Estate Regulatory Authority)",
    reraUrl: "https://gujrera.gujarat.gov.in",
    stampDuty: "Male: 4.9% | Female: 4.9% (Basic Stamp Duty 3.5% + Registration Fee 1.0% + Surcharge)",
    agriculturalLimit: "Strictly restricted to verified agriculturists of Gujarat state only.",
    lawsSummary: "GujRERA regulates developments in Ahmedabad, Surat, Vadodara, and GIFT City. It features highly automated project registration, digital certificate issuances, and grievance resolution.",
    reraStatus: "Highly Active & Digitalized",
    keyRules: [
      "Online builder profile scoring and project progress bar.",
      "Mandatory display of project approvals from local urban development bodies (AUDA/SUDA).",
      "24/7 online helpdesk for filing customer complaints.",
      "Registration is completed within 30 days of submission under normal conditions."
    ]
  },
  "tamil nadu": {
    name: "Tamil Nadu",
    type: "state",
    reraName: "TNRERA (Tamil Nadu Real Estate Regulatory Authority)",
    reraUrl: "https://www.tnrera.in",
    stampDuty: "Male: 7% | Female: 7% (Registration fee is an additional 4% of market value)",
    agriculturalLimit: "No specific restrictions on buying agricultural land, but Conversion to non-agricultural status (DTCP approval) is mandatory for plotting.",
    lawsSummary: "Covers Tamil Nadu, Andaman & Nicobar Islands, and Puducherry. Governs land developments, layout approvals, and apartments in Chennai, Coimbatore, and Madurai.",
    reraStatus: "Active",
    keyRules: [
      "All layouts and subdivisions must obtain DTCP/CMDA approvals prior to RERA registration.",
      "Regular updates on status of basic infrastructure (water, electricity, roads) must be posted.",
      "Promoters must register within 3 months of project launch.",
      "Structural guarantee for five years from date of possession."
    ]
  },
  "rajasthan": {
    name: "Rajasthan",
    type: "state",
    reraName: "RajRERA (Rajasthan Real Estate Regulatory Authority)",
    reraUrl: "https://rera.rajasthan.gov.in",
    stampDuty: "Male: 6% | Female: 5% (Additional 30% surcharge on stamp duty for cow conservation & water resources)",
    agriculturalLimit: "Non-residents can buy agricultural land, but ceiling limits apply and land conversion requires 90-A approval under Land Revenue Act.",
    lawsSummary: "Active regulatory environment governing real estate in Jaipur, Jodhpur, Udaipur, and Bhiwadi. Emphasizes architectural heritage conservation alongside modern developments.",
    reraStatus: "Active",
    keyRules: [
      "Compulsory registration of projects on land size exceeding 500 sqm or 8 units.",
      "Detailed accounting of funds drawn from escrow for construction stages.",
      "Registration of real estate agents is valid for 5 years.",
      "Regular public disclosures of defaulting builders."
    ]
  },
  "west bengal": {
    name: "West Bengal",
    type: "state",
    reraName: "WBRERA (West Bengal Real Estate Regulatory Authority)",
    reraUrl: "https://rera.wb.gov.in",
    stampDuty: "Urban: 6% (above 40L) / 5% (below 40L) | Rural: 5% / 4%. (1% rebate for females)",
    agriculturalLimit: "Governed by West Bengal Land Reforms Act. Buying agricultural land requires conversion permission (Mutations).",
    lawsSummary: "West Bengal initially had a separate act (WBHIRA) which was replaced by standard RERA (WBRERA) in 2022 under Supreme Court orders. It is now fully aligned with Central RERA provisions.",
    reraStatus: "Active & Re-aligned",
    keyRules: [
      "Full alignment with central RERA guidelines.",
      "Mandatory registration for all real estate agents operating in Kolkata, Howrah, and Siliguri.",
      "Strict monitoring of developer credentials and title deeds.",
      "Quarterly development updates on site photographs and civil progress."
    ]
  }
};

// Fallback template for states not explicitly mapped above
const getFallbackStateData = (stateName) => {
  const formattedName = stateName.charAt(0).toUpperCase() + stateName.slice(1);
  return {
    name: formattedName,
    type: "state",
    reraName: `${formattedName} Real Estate Regulatory Authority`,
    reraUrl: `https://rera.${stateName.toLowerCase().replace(/\s+/g, '')}.gov.in`,
    stampDuty: "General: 5% - 7% of circle rate (Subject to local municipal guidelines)",
    agriculturalLimit: "Agricultural land purchase may require agriculturist status or local collector permissions under state revenue acts.",
    lawsSummary: `Real estate in ${formattedName} is governed by the State division of RERA. Promoters must register projects exceeding 500 square meters or 8 apartments. Document registration is managed by the State Inspector General of Registration and Stamp Duty.`,
    reraStatus: "Operational",
    keyRules: [
      "Mandatory RERA registration before project marketing or bookings.",
      "Separate escrow bank account keeping 70% of buyer bookings.",
      "Written agreements required prior to accepting booking amounts over 10%.",
      "5-Year developer warranty for structural and plumbing defaults."
    ]
  };
};

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('uttarakhand');
  const [activeTab, setActiveTab] = useState('laws'); // 'laws', 'rules', 'limits'
  const [indiaGeoJson, setIndiaGeoJson] = useState(null);

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const geojsonLayerRef = useRef(null);
  const markersGroupRef = useRef(null);

  const stateData = stateLawsDatabase[selectedState.toLowerCase()] || getFallbackStateData(selectedState);

  // Search filtered states
  const statesList = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", 
    "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", 
    "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", 
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", 
    "Uttarakhand", "West Bengal", "Delhi", "Jammu and Kashmir", "Ladakh", "Chandigarh", 
    "Puducherry", "Andaman and Nicobar"
  ];

  const filteredStates = statesList.filter(s => 
    s.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Initialize Map
  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([22.9734, 78.6569], 4.5); // Center of India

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

  // Load GeoJSON and bind interactions
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (geojsonLayerRef.current) {
      map.removeLayer(geojsonLayerRef.current);
      geojsonLayerRef.current = null;
    }

    fetch('https://raw.githubusercontent.com/AnujTiwari/India-State-GeoJSON/master/india_states.geojson')
      .then(res => res.json())
      .then(data => {
        setIndiaGeoJson(data);
        drawGeoJson(data);
      })
      .catch(err => {
        console.error('Error fetching India boundaries GeoJSON:', err);
        // Fallback default marker for key states
        plotFallbackMarkers();
      });
  }, []);

  const drawGeoJson = (data) => {
    const map = mapInstanceRef.current;
    if (!map || !data) return;

    const layer = L.geoJSON(data, {
      style: (feature) => {
        const featureName = (feature.properties.NAME_1 || feature.properties.state_name || feature.properties.State_Name || feature.properties.name || '').toLowerCase();
        const isCurrentSelected = featureName === selectedState.toLowerCase() || 
                                (selectedState.toLowerCase() === 'uttarakhand' && featureName === 'uttaranchal');
        
        return {
          fillColor: isCurrentSelected ? '#3b82f6' : '#64748b',
          weight: isCurrentSelected ? 3 : 1,
          opacity: 1,
          color: isCurrentSelected ? '#2563eb' : '#cbd5e1',
          fillOpacity: isCurrentSelected ? 0.35 : 0.08
        };
      },
      onEachFeature: (feature, layer) => {
        const featureName = feature.properties.NAME_1 || feature.properties.state_name || feature.properties.State_Name || feature.properties.name || 'State';
        
        layer.bindTooltip(featureName, { 
          direction: 'center', 
          className: 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-medium text-[8px] px-1.5 py-0.5 rounded shadow-sm opacity-80 border-0'
        });

        layer.on('click', () => {
          setSelectedState(featureName);
          // Highlight it
          highlightState(featureName);
        });

        layer.on('mouseover', () => {
          layer.setStyle({ fillOpacity: 0.25 });
        });

        layer.on('mouseout', () => {
          const featureLower = featureName.toLowerCase();
          const isCurrentSelected = featureLower === selectedState.toLowerCase() || 
                                    (selectedState.toLowerCase() === 'uttarakhand' && featureLower === 'uttaranchal');
          layer.setStyle({ fillOpacity: isCurrentSelected ? 0.35 : 0.08 });
        });
      }
    }).addTo(map);

    geojsonLayerRef.current = layer;
  };

  const highlightState = (stateName) => {
    if (!geojsonLayerRef.current) return;
    geojsonLayerRef.current.eachLayer((layer) => {
      const featureName = (layer.feature.properties.NAME_1 || layer.feature.properties.state_name || layer.feature.properties.State_Name || layer.feature.properties.name || '').toLowerCase();
      const isCurrentSelected = featureName === stateName.toLowerCase() || 
                              (stateName.toLowerCase() === 'uttarakhand' && featureName === 'uttaranchal');
      
      layer.setStyle({
        fillColor: isCurrentSelected ? '#3b82f6' : '#64748b',
        weight: isCurrentSelected ? 3 : 1,
        color: isCurrentSelected ? '#2563eb' : '#cbd5e1',
        fillOpacity: isCurrentSelected ? 0.35 : 0.08
      });

      if (isCurrentSelected) {
        // Fit bounds for small states, or pan map slightly
        const bounds = layer.getBounds();
        mapInstanceRef.current.fitBounds(bounds, { padding: [100, 100], maxZoom: 7 });
      }
    });
  };

  const plotFallbackMarkers = () => {
    const map = mapInstanceRef.current;
    const markers = markersGroupRef.current;
    if (!map || !markers) return;

    markers.clearLayers();

    // Coordinates of major states
    const majorLocations = [
      { name: "Uttarakhand", lat: 30.0668, lng: 79.0193 },
      { name: "Uttar Pradesh", lat: 26.8467, lng: 80.9462 },
      { name: "Maharashtra", lat: 19.7515, lng: 75.7139 },
      { name: "Karnataka", lat: 15.3173, lng: 75.7139 },
      { name: "Delhi", lat: 28.7041, lng: 77.1025 },
      { name: "Gujarat", lat: 22.2587, lng: 71.1924 },
      { name: "Tamil Nadu", lat: 11.1271, lng: 78.6569 },
      { name: "West Bengal", lat: 22.9868, lng: 87.8550 },
      { name: "Goa", lat: 15.2993, lng: 74.1240 },
      { name: "Rajasthan", lat: 27.0238, lng: 74.2179 }
    ];

    majorLocations.forEach(loc => {
      const isSelected = loc.name.toLowerCase() === selectedState.toLowerCase();
      const divIcon = L.divIcon({
        className: 'custom-state-pin',
        html: `
          <div class="flex flex-col items-center">
            <div class="${isSelected ? 'bg-blue-600 border-blue-800 scale-110' : 'bg-slate-700 border-slate-900'} text-white rounded-xl px-2 py-0.5 text-[9px] font-bold shadow-md border flex items-center gap-1 transition-all">
              <span class="w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-400 animate-ping' : 'bg-slate-400'}"></span>
              ${loc.name}
            </div>
            <div class="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[3px] ${isSelected ? 'border-t-blue-600' : 'border-t-slate-700'}"></div>
          </div>
        `,
        iconSize: [80, 25],
        iconAnchor: [40, 25]
      });

      L.marker([loc.lat, loc.lng], { icon: divIcon })
        .addTo(markers)
        .on('click', () => {
          setSelectedState(loc.name);
          plotFallbackMarkers(); // re-draw pins to update active classes
          map.setView([loc.lat, loc.lng], 6);
        });
    });
  };

  const handleStateSelect = (stateName) => {
    setSelectedState(stateName);
    highlightState(stateName);
    if (!indiaGeoJson) {
      // If geojson fetch failed, redraw fallback pins to update active class
      plotFallbackMarkers();
    }
  };

  const handleNavigateToInvestments = () => {
    navigate(`/investment?state=${encodeURIComponent(stateData.name)}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-white font-sans overflow-x-hidden">
      
      {/* Dynamic Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-blue-950/20 to-slate-950 py-10 border-b border-slate-900 text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-400 border border-blue-500/20">
          <Sparkles className="h-3.5 w-3.5 animate-pulse" />
          RERA & Real Estate Laws Registry
        </span>
        <h1 className="text-3xl font-extrabold sm:text-5xl bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
          Indian States & UTs Land Laws
        </h1>
        <p className="mx-auto max-w-xl text-xs sm:text-sm text-slate-400 leading-relaxed px-4">
          Navigate the statutory frameworks, RERA regulations, stamp duty percentages, and land purchase restrictions for every state in India.
        </p>
      </div>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex flex-col lg:flex-row relative">
        
        {/* LEFT PANEL: FIND YOUR HEAVEN */}
        <div className="w-full lg:w-[420px] shrink-0 border-r border-slate-900 bg-slate-900/40 backdrop-blur-md flex flex-col p-6 space-y-6 max-h-none lg:max-h-[calc(100vh-14rem)] overflow-y-auto">
          
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest flex items-center gap-1">
              <Shield className="h-4 w-4" /> State Laws Directory
            </span>
            <h2 className="text-xl font-black bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              Find Your Heaven
            </h2>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Select any Indian state or union territory from the list or map to instantly inspect its governing property acts.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-500" />
            </span>
            <input 
              type="text" 
              placeholder="Search State or UT..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl text-slate-200 placeholder-slate-500 outline-none transition-all"
            />
          </div>

          {/* States Selector Grid */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">List of Territories</span>
            <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1 border border-slate-800/40 p-2 rounded-xl bg-slate-950/20">
              {filteredStates.map((name) => {
                const isActive = name.toLowerCase() === selectedState.toLowerCase();
                return (
                  <button
                    key={name}
                    onClick={() => handleStateSelect(name)}
                    className={`text-left px-3 py-2 rounded-lg text-[10px] font-extrabold transition-all truncate border cursor-pointer ${
                      isActive 
                        ? 'bg-blue-600/20 border-blue-500/40 text-blue-400 shadow-sm' 
                        : 'bg-slate-900/40 border-transparent hover:border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* State Details Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={stateData.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl"
            >
              <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-blue-500" />
                    {stateData.name}
                  </h3>
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mt-0.5">
                    {stateData.type === 'state' ? 'State of India' : 'Union Territory'}
                  </span>
                </div>
                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-black shrink-0">
                  {stateData.reraStatus}
                </span>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-slate-800 text-[10px] font-bold">
                <button 
                  onClick={() => setActiveTab('laws')}
                  className={`flex-1 pb-2 border-b-2 text-center transition-all cursor-pointer ${activeTab === 'laws' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500'}`}
                >
                  Overview
                </button>
                <button 
                  onClick={() => setActiveTab('rules')}
                  className={`flex-1 pb-2 border-b-2 text-center transition-all cursor-pointer ${activeTab === 'rules' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500'}`}
                >
                  RERA Rules
                </button>
                <button 
                  onClick={() => setActiveTab('limits')}
                  className={`flex-1 pb-2 border-b-2 text-center transition-all cursor-pointer ${activeTab === 'limits' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500'}`}
                >
                  Land Limits
                </button>
              </div>

              {/* Tab Contents */}
              <div className="space-y-3 min-h-[140px] text-xs">
                {activeTab === 'laws' && (
                  <div className="space-y-3">
                    <p className="text-slate-350 leading-relaxed text-[11px]">
                      {stateData.lawsSummary}
                    </p>
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/40">
                        <span className="text-[9px] font-bold text-slate-500 uppercase block">Stamp Duty Rate</span>
                        <span className="text-[10px] font-bold text-emerald-400 block mt-0.5">{stateData.stampDuty}</span>
                      </div>
                      <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/40">
                        <span className="text-[9px] font-bold text-slate-500 uppercase block">Regulatory Authority</span>
                        <span className="text-[10px] font-bold text-blue-400 block truncate mt-0.5" title={stateData.reraName}>
                          {stateData.reraName.split(' ')[0]}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'rules' && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Key Compliance Mandates</span>
                    <ul className="space-y-2">
                      {stateData.keyRules.map((rule, idx) => (
                        <li key={idx} className="flex gap-2 text-[11px] text-slate-305 leading-relaxed">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === 'limits' && (
                  <div className="space-y-3">
                    <div className="p-3 border border-amber-500/20 bg-amber-500/5 rounded-xl space-y-1">
                      <span className="text-[9px] font-black text-amber-450 uppercase tracking-wider flex items-center gap-1">
                        <Scale className="h-3.5 w-3.5" /> Agricultural Restrictions
                      </span>
                      <p className="text-[11px] leading-relaxed text-slate-300">
                        {stateData.agriculturalLimit}
                      </p>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      * Purchasing non-agricultural lands or residential houses within urban municipal corporations does not fall under land ceiling restrictions in most territories.
                    </p>
                  </div>
                )}
              </div>

              {/* CTA Panel Actions */}
              <div className="border-t border-slate-800 pt-4 flex gap-2">
                <a
                  href={stateData.reraUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 text-[10px] font-extrabold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Visit RERA
                </a>
                <button
                  onClick={handleNavigateToInvestments}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-extrabold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-600/10 cursor-pointer"
                >
                  <Building className="h-3.5 w-3.5" /> Invest in State
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

        </div>

        {/* RIGHT PANEL: INTERACTIVE MAP OF INDIA */}
        <div className="flex-1 h-[400px] lg:h-auto relative z-0 bg-slate-900/10">
          
          <div ref={mapRef} className="w-full h-full min-h-[400px]" style={{ zIndex: 0 }}></div>

          {/* Map Overlay HUD */}
          <div className="absolute top-4 left-4 bg-slate-900/95 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs shadow-lg backdrop-blur-md flex items-center gap-2.5 z-10 pointer-events-none">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse"></span>
            <span className="font-bold text-slate-300">
              Interactive GeoJSON Boundary Mode: <strong className="text-white">{stateData.name}</strong>
            </span>
          </div>

          {/* Side Info Overlay */}
          <div className="absolute bottom-4 left-4 bg-slate-950/90 border border-slate-800 p-3.5 rounded-2xl max-w-[200px] z-10 hidden sm:block backdrop-blur-md space-y-1.5 pointer-events-none">
            <span className="text-[9px] font-bold text-slate-500 uppercase block">Map Instructions</span>
            <p className="text-[10px] text-slate-400 leading-normal">
              Click on any state boundary polygon directly on the map to switch context and load regional rules.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

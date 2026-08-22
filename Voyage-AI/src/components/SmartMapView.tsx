import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapPin,
  Navigation,
  Zap,
  Play,
  Pause,
  Clock,
  Compass,
  Building,
  Coffee,
  Cross,
  Shield,
  HelpCircle,
  Banknote,
  Fuel,
  Maximize2,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { TripPlan, TripItem, MapPoi } from '../types';

interface SmartMapViewProps {
  tripPlan: TripPlan;
  onOptimizeRoute: () => void;
  selectedLocation?: { lat: number; lng: number } | null;
}

export const SmartMapView: React.FC<SmartMapViewProps> = ({
  tripPlan,
  onOptimizeRoute,
  selectedLocation,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polylineRef = useRef<L.Polyline | null>(null);

  const [activeDayIdx, setActiveDayIdx] = useState<number>(0);
  const [filterPoiType, setFilterPoiType] = useState<string>('all');
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [currentNavStep, setCurrentNavStep] = useState<number>(0);

  const dayItems = tripPlan.days[activeDayIdx]?.items || [];

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [tripPlan.centerLat || 27.7172, tripPlan.centerLng || 85.324],
        zoom: 13,
        zoomControl: false,
      });

      // Dark Mode Tiles for sleek modern UI
      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; <a href="https://carto.com/">CARTO</a> & Google AI Studio',
          maxZoom: 19,
        }
      ).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      // Keep map alive across tab toggles
    };
  }, []);

  // Center map on selectedLocation when provided
  useEffect(() => {
    if (mapInstanceRef.current && selectedLocation) {
      mapInstanceRef.current.setView([selectedLocation.lat, selectedLocation.lng], 15, {
        animate: true,
      });
    }
  }, [selectedLocation]);

  // Render Markers and Polyline Route on active day change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear previous markers & polylines
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    const routeCoordinates: L.LatLngExpression[] = [];

    // Custom Icon Creator
    const createCustomIcon = (number: number, category: string) => {
      let bg = '#0d9488'; // teal
      if (category === 'food') bg = '#f59e0b';
      if (category === 'hotel') bg = '#6366f1';
      if (category === 'relax') bg = '#10b981';

      return L.divIcon({
        className: 'custom-leaflet-marker',
        html: `<div style="background-color: ${bg}; color: #ffffff; width: 32px; height: 32px; border-radius: 50%; display: flex; items-center; justify-content: center; font-weight: 800; font-size: 13px; border: 3px solid #0f172a; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.5); font-family: sans-serif;">${number}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
    };

    // Add Itinerary Markers
    dayItems.forEach((item, index) => {
      const latLng: L.LatLngExpression = [item.lat, item.lng];
      routeCoordinates.push(latLng);

      const marker = L.marker(latLng, {
        icon: createCustomIcon(index + 1, item.category),
      }).addTo(map);

      const popupContent = `
        <div style="font-family: sans-serif; padding: 4px; color: #0f172a;">
          <div style="font-size: 10px; font-weight: 700; color: #0d9488; text-transform: uppercase;">Stop #${index + 1} • ${item.time}</div>
          <div style="font-weight: 700; font-size: 14px; margin-top: 2px;">${item.title}</div>
          <div style="font-size: 12px; color: #64748b; margin-top: 2px;">${item.locationName}</div>
          <div style="font-size: 11px; font-weight: 600; color: #059669; margin-top: 4px;">Recommended Stay: ${item.recommendedStay}</div>
        </div>
      `;
      marker.bindPopup(popupContent);
      markersRef.current.push(marker);
    });

    // Draw Route Polyline
    if (routeCoordinates.length > 1) {
      const polyline = L.polyline(routeCoordinates, {
        color: '#0d9488',
        weight: 4,
        dashArray: '8, 8',
        opacity: 0.9,
      }).addTo(map);

      polylineRef.current = polyline;

      // Fit map bounds
      map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
    }

    // Add POIs (Hospitals, ATMs, Police, Toilets, Cafes)
    if (tripPlan.nearbyPois && tripPlan.nearbyPois.length > 0) {
      tripPlan.nearbyPois.forEach((poi) => {
        if (filterPoiType !== 'all' && poi.type !== filterPoiType) return;

        let iconChar = '📍';
        if (poi.type === 'hospital') iconChar = '🏥';
        if (poi.type === 'police') iconChar = '👮';
        if (poi.type === 'atm') iconChar = '🏧';
        if (poi.type === 'toilet') iconChar = '🚻';
        if (poi.type === 'cafe') iconChar = '☕';
        if (poi.type === 'fuel') iconChar = '⚓';

        const poiIcon = L.divIcon({
          className: 'custom-poi-marker',
          html: `<div style="font-size: 18px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));">${iconChar}</div>`,
          iconSize: [24, 24],
        });

        const poiMarker = L.marker([poi.lat, poi.lng], { icon: poiIcon }).addTo(map);
        poiMarker.bindPopup(`
          <div style="font-family: sans-serif; color: #0f172a;">
            <div style="font-[700]; font-size: 12px;">${poi.name}</div>
            <div style="font-size: 10px; color: #64748b;">${poi.address}</div>
            ${poi.phone ? `<div style="font-size: 10px; font-weight: 700; color: #2563eb; margin-top: 2px;">📞 ${poi.phone}</div>` : ''}
          </div>
        `);
        markersRef.current.push(poiMarker);
      });
    }
  }, [activeDayIdx, tripPlan, filterPoiType]);

  // Navigation simulation ticker
  useEffect(() => {
    let interval: any = null;
    if (isNavigating && dayItems.length > 0) {
      interval = setInterval(() => {
        setCurrentNavStep((prev) => {
          const next = (prev + 1) % dayItems.length;
          const target = dayItems[next];
          if (mapInstanceRef.current && target) {
            mapInstanceRef.current.setView([target.lat, target.lng], 16, { animate: true });
          }
          return next;
        });
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isNavigating, dayItems]);

  const activeNavSpot = dayItems[currentNavStep] || dayItems[0];

  return (
    <div className="space-y-4">
      {/* Map Control Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-display">Smart Route & Navigation Engine</h3>
            <p className="text-[11px] text-slate-400">
              Interactive Leaflet GIS map with TSP route ordering & POI overlays
            </p>
          </div>
        </div>

        {/* Day Selector */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          {tripPlan.days.map((day, idx) => (
            <button
              key={day.dayNumber}
              onClick={() => {
                setActiveDayIdx(idx);
                setCurrentNavStep(0);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                activeDayIdx === idx
                  ? 'bg-teal-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Day {day.dayNumber}
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsNavigating(!isNavigating)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              isNavigating
                ? 'bg-amber-500 text-slate-950 animate-pulse'
                : 'bg-teal-500/20 text-teal-300 border border-teal-500/30 hover:bg-teal-500/30'
            }`}
          >
            {isNavigating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isNavigating ? 'Pause Tour' : 'Simulate Route'}</span>
          </button>

          <button
            onClick={onOptimizeRoute}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 text-cyan-300 border border-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-700"
          >
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>TSP Optimize</span>
          </button>
        </div>
      </div>

      {/* POI Overlay Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
        <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider shrink-0 mr-1">
          Nearby POIs:
        </span>
        {[
          { id: 'all', label: 'All Markers', icon: MapPin },
          { id: 'hospital', label: 'Hospitals', icon: Cross },
          { id: 'police', label: 'Police', icon: Shield },
          { id: 'atm', label: 'ATMs', icon: Banknote },
          { id: 'toilet', label: 'Public Restrooms', icon: HelpCircle },
          { id: 'cafe', label: 'Artisan Cafes', icon: Coffee },
          { id: 'fuel', label: 'Fuel/Charging', icon: Fuel },
        ].map((f) => {
          const Icon = f.icon;
          const isSel = filterPoiType === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setFilterPoiType(f.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border whitespace-nowrap transition-all ${
                isSel
                  ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* Map Container & Real-time Live Navigation Overlay */}
      <div className="relative w-full h-[540px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Floating Navigation Card Banner */}
        {activeNavSpot && (
          <div className="absolute top-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-10 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2 mb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-teal-400 uppercase tracking-wider">
                <Navigation className="w-3.5 h-3.5 animate-bounce" />
                <span>Next Stop #{currentNavStep + 1} of {dayItems.length}</span>
              </div>
              <span className="text-[11px] font-bold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">
                ETA: {activeNavSpot.time}
              </span>
            </div>

            <div className="flex items-start gap-3">
              {activeNavSpot.image && (
                <img
                  src={activeNavSpot.image}
                  alt={activeNavSpot.title}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-700"
                />
              )}
              <div>
                <h4 className="text-sm font-bold text-white leading-tight">
                  {activeNavSpot.title}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">{activeNavSpot.locationName}</p>

                <div className="flex items-center gap-3 mt-2 text-[11px] text-teal-300 font-semibold">
                  <span>Stay: {activeNavSpot.recommendedStay}</span>
                  <span>•</span>
                  <span>{activeNavSpot.transportType} ({activeNavSpot.travelTimeMin} min)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Legend Overlay at bottom right */}
        <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-2 text-[10px] text-slate-300 flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
            <span>Attractions</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Food & Dining</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            <span>Hotels</span>
          </div>
        </div>
      </div>
    </div>
  );
};

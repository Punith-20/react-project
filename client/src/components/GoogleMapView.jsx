import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation } from 'lucide-react';
import { formatCurrency } from '../services/api';
import { useAuth } from '../context/AuthContext';

let googleMapsLoaderPromise = null;

function loadGoogleMapsScript(apiKey) {
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (googleMapsLoaderPromise) return googleMapsLoaderPromise;

  googleMapsLoaderPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google.maps);
    script.onerror = (err) => reject(err);
    document.head.appendChild(script);
  });
  return googleMapsLoaderPromise;
}

export default function GoogleMapView({
  properties = [],
  centerLat = 12.9716,
  centerLng = 77.5946,
  zoom = 11,
  heightClass = 'h-72',
  pickerMode = false,
  onPickLocation,
  onSelectProperty
}) {
  const { user } = useAuth();
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
  const googleContainerRef = useRef(null);
  const leafletContainerRef = useRef(null);
  const leafletMapRef = useRef(null);

  const [mapsReady, setMapsReady] = useState(false);
  const [mapsError, setMapsError] = useState(false);
  const [activeId, setActiveId] = useState(properties[0]?.id || null);

  const useGoogle = Boolean(apiKey && !mapsError);

  // Google Maps JS API mode (when VITE_GOOGLE_MAPS_API_KEY is set)
  useEffect(() => {
    if (!useGoogle || !googleContainerRef.current) return;
    let cancelled = false;

    loadGoogleMapsScript(apiKey)
      .then((gmaps) => {
        if (cancelled || !googleContainerRef.current) return;
        setMapsReady(true);

        const map = new gmaps.Map(googleContainerRef.current, {
          center: { lat: Number(centerLat), lng: Number(centerLng) },
          zoom,
          mapTypeControl: false,
          streetViewControl: false
        });

        if (pickerMode && onPickLocation) {
          const marker = new gmaps.Marker({
            position: { lat: Number(centerLat), lng: Number(centerLng) },
            map,
            draggable: true
          });
          map.addListener('click', (e) => {
            const lat = Number(e.latLng.lat().toFixed(5));
            const lng = Number(e.latLng.lng().toFixed(5));
            marker.setPosition({ lat, lng });
            onPickLocation({ lat, lng });
          });
          marker.addListener('dragend', (e) => {
            const lat = Number(e.latLng.lat().toFixed(5));
            const lng = Number(e.latLng.lng().toFixed(5));
            onPickLocation({ lat, lng });
          });
        } else {
          const bounds = new gmaps.LatLngBounds();
          properties.forEach((prop) => {
            const pos = { lat: Number(prop.lat || centerLat), lng: Number(prop.lng || centerLng) };
            bounds.extend(pos);
            const marker = new gmaps.Marker({ position: pos, map, title: prop.title });
            marker.addListener('click', () => {
              setActiveId(prop.id);
              if (onSelectProperty) onSelectProperty(prop);
            });
          });
          if (properties.length > 1) {
            map.fitBounds(bounds, 50);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setMapsError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [useGoogle, apiKey, centerLat, centerLng, zoom, pickerMode, properties]);

  // OpenStreetMap + Leaflet interactive map mode (zero API key required)
  useEffect(() => {
    if (useGoogle || !leafletContainerRef.current) return;

    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    const map = L.map(leafletContainerRef.current, {
      center: [Number(centerLat), Number(centerLng)],
      zoom: properties.length > 1 && !pickerMode ? 5 : zoom,
      scrollWheelZoom: false
    });
    leafletMapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    if (pickerMode && onPickLocation) {
      const pinIcon = L.divIcon({
        className: 'estatehub-pin',
        html: `<div style="background:#065f46;color:#fff;padding:4px 10px;border-radius:9999px;font-size:11px;font-weight:700;box-shadow:0 4px 10px rgba(0,0,0,0.25);white-space:nowrap;transform:translate(-50%,-100%);">Selected Pin</div>`,
        iconSize: [0, 0]
      });
      const marker = L.marker([Number(centerLat), Number(centerLng)], {
        icon: pinIcon,
        draggable: true
      }).addTo(map);

      map.on('click', (e) => {
        const lat = Number(e.latlng.lat.toFixed(5));
        const lng = Number(e.latlng.lng.toFixed(5));
        marker.setLatLng([lat, lng]);
        onPickLocation({ lat, lng });
      });

      marker.on('dragend', (e) => {
        const pos = e.target.getLatLng();
        onPickLocation({
          lat: Number(pos.lat.toFixed(5)),
          lng: Number(pos.lng.toFixed(5))
        });
      });
    } else if (properties.length > 0) {
      const latLngs = [];
      properties.forEach((prop) => {
        const lat = Number(prop.lat || centerLat);
        const lng = Number(prop.lng || centerLng);
        latLngs.push([lat, lng]);

        const priceLabel = user
          ? formatCurrency(prop.price, prop.listingType)
          : prop.city?.split(',')[0] || 'Login for price';
        const isSelected = prop.id === activeId;
        const badgeIcon = L.divIcon({
          className: 'estatehub-price-pin',
          html: `<div style="background:${isSelected ? '#065f46' : '#ffffff'};color:${
            isSelected ? '#ffffff' : '#0f172a'
          };border:1px solid ${
            isSelected ? '#065f46' : '#cbd5e1'
          };padding:4px 9px;border-radius:9999px;font-size:11px;font-weight:700;box-shadow:0 3px 8px rgba(15,23,42,0.18);white-space:nowrap;cursor:pointer;">${priceLabel}</div>`,
          iconSize: [0, 0]
        });

        const marker = L.marker([lat, lng], { icon: badgeIcon }).addTo(map);
        marker.bindTooltip(`${prop.title} (${prop.city})`, { direction: 'top' });
        marker.on('click', () => {
          setActiveId(prop.id);
          if (onSelectProperty) onSelectProperty(prop);
        });
      });

      if (latLngs.length > 1) {
        map.fitBounds(latLngs, { padding: [40, 40], maxZoom: 13 });
      }
    }

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [useGoogle, centerLat, centerLng, zoom, pickerMode, properties, activeId, user]);

  if (useGoogle) {
    return (
      <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 bg-slate-100`}>
        <div ref={googleContainerRef} className="w-full h-full" />
        {!mapsReady && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-500">
            Loading Google Maps...
          </div>
        )}
      </div>
    );
  }

  const activeProp = properties.find((p) => p.id === activeId) || properties[0];

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 bg-slate-100`}>
      <div ref={leafletContainerRef} className="w-full h-full z-0" />

      <div className="absolute top-3 right-3 z-[400] flex items-center gap-2 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 border border-slate-200 text-xs font-semibold text-slate-700 shadow-sm">
          <Navigation className="w-3.5 h-3.5 text-emerald-700" />
          {pickerMode ? 'Click map or drag pin' : 'Bengaluru Local Map'}
        </span>
      </div>

      {!pickerMode && activeProp && (
        <div className="absolute bottom-3 left-3 right-3 z-[400] bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-3 shadow-sm">
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-900 truncate flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              {activeProp.title}
            </div>
            <div className="text-[11px] text-slate-500 truncate pl-5">
              {activeProp.address}, {activeProp.city}
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-800 shrink-0">
            {user ? formatCurrency(activeProp.price, activeProp.listingType) : 'Login to view price'}
          </span>
        </div>
      )}
    </div>
  );
}

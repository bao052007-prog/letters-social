import { useEffect, useRef, useState } from 'react';
import * as mapboxgl from 'mapbox-gl/esm';
import 'mapbox-gl/dist/mapbox-gl.css';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';

const HCM = [106.7009, 10.7769]; // [longitude, latitude]

const MAP_STYLES = [
  { id: 'streets-v12', label: '🗺️ Đường phố', url: 'mapbox://styles/mapbox/streets-v12' },
  { id: 'satellite-streets-v12', label: '🛰️ Vệ tinh', url: 'mapbox://styles/mapbox/satellite-streets-v12' },
  { id: 'dark-v11', label: '🌙 Ban đêm', url: 'mapbox://styles/mapbox/dark-v11' },
];

function MapView({ onLocationChange, focusLocation = null, postLocations = [] }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const postMarkersRef = useRef([]);
  const callbackRef = useRef(onLocationChange);
  const [mapStyle, setMapStyle] = useState(MAP_STYLES[0].url);
  const [locating, setLocating] = useState(false);
  const [mapError, setMapError] = useState('');
  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  const isValidToken = Boolean(token) && !token.includes('DAN_TOKEN_PUBLIC');

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!isValidToken || !containerRef.current) return;

    const initialCenter = focusLocation
      ? [focusLocation.lng, focusLocation.lat]
      : HCM;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: mapStyle,
      center: initialCenter,
      zoom: focusLocation ? 14 : 11,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    function handleMapError(event) {
      if (event?.error?.status === 401) {
        setMapError('Token Mapbox không hợp lệ (401). Vui lòng kiểm tra lại VITE_MAPBOX_TOKEN trong .env.local.');
      }
    }
    map.on('error', handleMapError);

    const marker = new mapboxgl.Marker({ color: '#e63946' })
      .setLngLat(initialCenter)
      .addTo(map);
    markerRef.current = marker;

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: 'Tìm địa điểm...',
    });
    map.addControl(geocoder, 'top-left');

    function handleGeocoderResult(event) {
      const [lng, lat] = event.result.center;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    }
    geocoder.on('result', handleGeocoderResult);

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    }
    map.on('click', selectPoint);

    return () => {
      geocoder.off('result', handleGeocoderResult);
      map.off('click', selectPoint);
      map.off('error', handleMapError);
      postMarkersRef.current.forEach(m => m.remove());
      postMarkersRef.current = [];
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, isValidToken]);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !focusLocation) return;
    const coords = [focusLocation.lng, focusLocation.lat];
    markerRef.current.setLngLat(coords);
    mapRef.current.flyTo({ center: coords, zoom: 14, essential: true });
  }, [focusLocation]);

  useEffect(() => {
    if (!mapRef.current) return;
    postMarkersRef.current.forEach(m => m.remove());
    postMarkersRef.current = postLocations.map(item => {
      const popup = new mapboxgl.Popup({ offset: 20 }).setText(
        `${item.author}: ${item.content.slice(0, 60)}${item.content.length > 60 ? '...' : ''}`
      );
      return new mapboxgl.Marker({ color: '#6366f1', scale: 0.85 })
        .setLngLat([item.location.lng, item.location.lat])
        .setPopup(popup)
        .addTo(mapRef.current);
    });
  }, [postLocations]);

  function handleStyleChange(nextUrl) {
    setMapStyle(nextUrl);
    if (mapRef.current) {
      mapRef.current.setStyle(nextUrl);
    }
  }

  function handleLocateMe() {
    if (!navigator.geolocation || !mapRef.current || !markerRef.current) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lng = pos.coords.longitude;
        const lat = pos.coords.latitude;
        markerRef.current?.setLngLat([lng, lat]);
        mapRef.current?.flyTo({ center: [lng, lat], zoom: 14, essential: true });
        callbackRef.current?.({ lng, lat });
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  if (!isValidToken) {
    return (
      <p role="alert" className="map-alert">
        Chưa cấu hình VITE_MAPBOX_TOKEN hợp lệ. Hãy mở file <code>.env.local</code>, dán Public Access Token thật từ Mapbox (bắt đầu bằng <code>pk.eyJ...</code>) rồi khởi động lại <code>npm run dev</code>.
      </p>
    );
  }

  return (
    <div>
      {mapError && <p role="alert" className="map-alert" style={{ marginBottom: 10 }}>{mapError}</p>}
      <div className="map-toolbar">
        <div className="map-style-pills">
          {MAP_STYLES.map(s => (
            <button
              key={s.id}
              type="button"
              className={`map-style-btn ${mapStyle === s.url ? 'active' : ''}`}
              onClick={() => handleStyleChange(s.url)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="locate-me-btn"
          onClick={handleLocateMe}
          disabled={locating}
        >
          {locating ? '⏳ Đang định vị...' : '🧭 Vị trí của tôi'}
        </button>
      </div>
      <div
        ref={containerRef}
        className="map-container"
        aria-label="Bản đồ chọn vị trí"
      />
    </div>
  );
}

export default MapView;

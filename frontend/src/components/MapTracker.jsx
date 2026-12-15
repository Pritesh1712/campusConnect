import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { io } from 'socket.io-client';

const SOCKET_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? window.location.origin : 'http://localhost:5000');

// Fix leaflet default icon issue (required for Leaflet + React)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Calculates the straight-line distance between two GPS coordinates in kilometers
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Auto-pans the map whenever the delivery person's position changes
const RecenterMap = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView(position, map.getZoom(), { animate: true });
  }, [position, map]);
  return null;
};

const MapTracker = ({ order, onClose }) => {
  // deliveryLocation = the moving delivery person's GPS pin
  const [deliveryLocation, setDeliveryLocation] = useState(null);
  // shopLocation = where the order was picked up (first delivery GPS ping)
  const [shopLocation, setShopLocation] = useState(null);
  // userLocation = offset point simulating the delivery destination
  const [userLocation, setUserLocation] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [eta, setEta] = useState(null);

  // mapCenter stays null until we get a REAL location.
  // The map is NOT shown until we have real coordinates (avoids the Delhi problem).
  const [mapCenter, setMapCenter] = useState(null);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    // Step 1: Ask the browser for the user's actual GPS location to center the map.
    // This works on laptop and mobile. If user denies, we show a message instead.
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          // Got the real location! Center the map here, not on Delhi.
          setMapCenter([pos.coords.latitude, pos.coords.longitude]);
        },
        () => {
          // User denied location access - show a helpful message
          setLocationError(
            'Location access denied. Waiting for delivery person to start sharing...'
          );
        }
      );
    } else {
      setLocationError('Your browser does not support GPS location.');
    }

    // Step 2: Listen on Socket.io for the delivery person's live pings
    const socket = io(SOCKET_URL);
    socket.emit('joinOrder', order._id);

    socket.on('deliveryLocationUpdated', (data) => {
      if (data.orderId !== order._id) return;

      const currentLoc = [data.lat, data.lng];
      setDeliveryLocation(currentLoc);
      setMapCenter(currentLoc); // Follow the delivery person's live location
      setLastUpdate(new Date(data.timestamp));
      setLocationError(''); // Clear error once real data arrives

      // Pin the shop at the FIRST GPS location the delivery person broadcasts
      setShopLocation((prev) => prev || currentLoc);

      // Pin the user destination slightly offset from the shop to simulate campus route
      setUserLocation((prev) => {
        if (!prev) {
          return [data.lat + 0.012, data.lng + 0.008]; // ~1.5 km offset
        }
        // ETA: distance from delivery person to destination / 15 km/h
        const distKm = getDistanceKm(data.lat, data.lng, prev[0], prev[1]);
        const timeMins = Math.max(1, Math.round((distKm / 15) * 60));
        setEta(timeMins);
        return prev;
      });
    });

    return () => socket.disconnect();
  }, [order._id]);

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.75)', zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="card" style={{ width: '92%', maxWidth: '900px', height: '87vh', display: 'flex', flexDirection: 'column' }}>

        {/* Header bar */}
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0 }}>📍 Live Delivery Tracking</h3>

            {/* ETA displayed prominently below the title */}
            {eta ? (
              <div style={{
                marginTop: '0.4rem', padding: '0.35rem 0.75rem',
                background: 'linear-gradient(90deg, #22c55e20, #22c55e40)',
                border: '1px solid #22c55e',
                borderRadius: '8px', display: 'inline-block'
              }}>
                <span style={{ fontWeight: '700', fontSize: '1rem', color: '#22c55e' }}>
                  ⏳ ETA: ~{eta} minute{eta !== 1 ? 's' : ''}
                </span>
              </div>
            ) : (
              <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {deliveryLocation
                  ? `📡 Last ping: ${lastUpdate?.toLocaleTimeString()}`
                  : '🚴 Waiting for delivery person to share location...'}
              </p>
            )}

            {/* Color legend so user understands the map lines */}
            {shopLocation && (
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span><span style={{ color: '#22c55e', fontWeight: '700' }}>━</span> Travelled</span>
                <span><span style={{ color: '#f97316', fontWeight: '700' }}>╌</span> Remaining Route</span>
                <span>🏪 Shop &nbsp; 🚴 Delivery &nbsp; 🏠 Destination</span>
              </div>
            )}
          </div>
          <button onClick={onClose} className="btn btn-danger btn-sm">❌ Close</button>
        </div>

        {/* Map area */}
        <div style={{ flex: 1, position: 'relative' }}>
          {/* Show a spinner INSTEAD of Delhi while we wait for real GPS */}
          {!mapCenter ? (
            <div style={{
              height: '100%', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: '1rem',
              color: 'var(--text-muted)'
            }}>
              <div className="spinner" />
              <p style={{ fontSize: '0.9rem', textAlign: 'center', maxWidth: '320px' }}>
                {locationError || 'Getting your location to show the map...'}
              </p>
              <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>
                Tip: Allow location access in your browser for best results
              </p>
            </div>
          ) : (
            // Map is ONLY rendered once we have a real coordinate
            <MapContainer center={mapCenter} zoom={15} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* 🟠 Highlighted route path between Shop and Delivery Destination */}
              {shopLocation && userLocation && (
                <Polyline
                  positions={[shopLocation, userLocation]}
                  pathOptions={{
                    color: '#f97316',   // Orange highlighted route line
                    weight: 5,          // Thick line so it's easy to see
                    opacity: 0.85,
                    dashArray: '10, 8', // Dashed to look like a route
                  }}
                />
              )}

              {/* 🔵 Trail from shop to current delivery person position */}
              {shopLocation && deliveryLocation && (
                <Polyline
                  positions={[shopLocation, deliveryLocation]}
                  pathOptions={{
                    color: '#22c55e',   // Green = already travelled section
                    weight: 5,
                    opacity: 0.9,
                  }}
                />
              )}
              {shopLocation && (
                <Marker position={shopLocation}>
                  <Popup>🏪 <b>{order.shop?.name || 'Campus Shop'}</b><br />Pickup Location</Popup>
                </Marker>
              )}

              {/* 🏠 Delivery Destination Pin */}
              {userLocation && (
                <Marker position={userLocation}>
                  <Popup>🏠 <b>Delivery Address</b><br />{order.deliveryAddress}</Popup>
                </Marker>
              )}

              {/* 🚴 Delivery Person's Moving Pin */}
              {deliveryLocation && (
                <>
                  <Marker position={deliveryLocation}>
                    <Popup>🚴 <b>{order.deliveryPerson?.name || 'Delivery Person'}</b><br />Moving live...</Popup>
                  </Marker>
                  {/* This auto-pans the map as the delivery person moves */}
                  <RecenterMap position={deliveryLocation} />
                </>
              )}
            </MapContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapTracker;

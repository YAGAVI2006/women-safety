import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { 
  MapPin, 
  Share2, 
  ShieldCheck, 
  Battery, 
  Radio, 
  Navigation, 
  Building2, 
  HeartPulse, 
  Copy, 
  Check,
  Compass
} from 'lucide-react';
import { DEFAULT_LOCATION, MOCK_SAFE_HAVENS } from '../utils/safetyEngine';

// Custom Leaflet Icons using L.divIcon
const createCustomIcon = (emoji, color) => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `<div style="background:${color}; width:36px; height:36px; border-radius:50%; border:2px solid #ffffff; display:flex; align-items:center; justify-content:center; font-size:18px; box-shadow:0 0 12px ${color}80;">${emoji}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18]
  });
};

const userIcon = createCustomIcon('👩', '#ff2e63');
const policeIcon = createCustomIcon('👮', '#3b82f6');
const hospitalIcon = createCustomIcon('🏥', '#ef4444');
const havenIcon = createCustomIcon('🛡️', '#00f5d4');
const pharmacyIcon = createCustomIcon('💊', '#10b981');

export default function LocationSharingModule({ currentLocation }) {
  const [filterType, setFilterType] = useState('ALL');
  const [copiedLink, setCopiedLink] = useState(false);
  const [expiryTime, setExpiryTime] = useState('2h');
  const [sharePin, setSharePin] = useState('8921');

  const shareableUrl = `https://aura-safety.app/track/live?id=usr-9821&pin=${sharePin}&exp=${expiryTime}`;

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareableUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const filteredHavens = MOCK_SAFE_HAVENS.filter(haven => {
    if (filterType === 'ALL') return true;
    return haven.type === filterType;
  });

  const getHavenIcon = (type) => {
    switch (type) {
      case 'police': return policeIcon;
      case 'hospital': return hospitalIcon;
      case 'haven': return havenIcon;
      case 'pharmacy': return pharmacyIcon;
      default: return havenIcon;
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      
      {/* Map Interactive Panel */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Map Header & Filter Pills */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MapPin size={24} color="var(--neon-cyan)" />
              Live Location & Safe Hub Map
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              GPS Live Coordinates: {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}
            </p>
          </div>

          {/* Filter Pills */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { id: 'ALL', label: 'All Safe Hubs' },
              { id: 'police', label: '👮 Police' },
              { id: 'hospital', label: '🏥 Hospital' },
              { id: 'haven', label: '🛡️ Women Haven' },
              { id: 'pharmacy', label: '💊 24h Pharmacy' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id)}
                style={{
                  background: filterType === f.id ? 'var(--neon-cyan)' : 'rgba(15, 20, 35, 0.6)',
                  color: filterType === f.id ? '#090d16' : 'var(--text-muted)',
                  border: '1px solid var(--border-glass)',
                  borderRadius: '16px',
                  padding: '4px 10px',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Leaflet Map Component */}
        <div style={{ height: '420px', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
          <MapContainer 
            center={[currentLocation.lat, currentLocation.lng]} 
            zoom={15} 
            scrollWheelZoom={false}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Current User Marker */}
            <Marker position={[currentLocation.lat, currentLocation.lng]} icon={userIcon}>
              <Popup>
                <div style={{ padding: '6px', textAlign: 'center' }}>
                  <strong style={{ color: '#ff2e63' }}>Your Live Location</strong>
                  <br />
                  <span style={{ fontSize: '0.8rem' }}>{currentLocation.address}</span>
                </div>
              </Popup>
            </Marker>

            {/* Safe Radius Circle */}
            <Circle 
              center={[currentLocation.lat, currentLocation.lng]} 
              radius={500} 
              pathOptions={{ color: '#00f5d4', fillColor: '#00f5d4', fillOpacity: 0.08 }} 
            />

            {/* Safe Haven Markers */}
            {filteredHavens.map(haven => (
              <Marker key={haven.id} position={[haven.lat, haven.lng]} icon={getHavenIcon(haven.type)}>
                <Popup>
                  <div style={{ padding: '6px' }}>
                    <strong style={{ color: '#090d16' }}>{haven.name}</strong>
                    <div style={{ fontSize: '0.78rem', margin: '4px 0', color: '#475569' }}>{haven.address}</div>
                    <div style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: '700' }}>✓ 24/7 Verified Safe Hub • {haven.phone}</div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

      </div>

      {/* Sharing & Safe Haven Directory Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Secure Live Location Sharing Link Generator */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Share2 size={20} color="var(--neon-cyan)" />
            Share Live Tracking Link
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>
            Generate a secure, encrypted tracking URL for your family or friends to track your movement in real-time.
          </p>

          <div style={{ marginBottom: '16px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ flex: '1', minWidth: '130px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: '600' }}>LINK EXPIRY</label>
              <select 
                value={expiryTime} 
                onChange={(e) => setExpiryTime(e.target.value)} 
                className="glass-input"
                style={{ width: '100%', marginTop: '4px', fontSize: '0.85rem' }}
              >
                <option value="30m">30 Minutes</option>
                <option value="2h">2 Hours</option>
                <option value="8h">8 Hours</option>
                <option value="arrival">Until I reach Destination</option>
              </select>
            </div>
            <div style={{ flex: '1', minWidth: '130px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: '600' }}>SECURITY PIN</label>
              <input 
                type="text" 
                value={sharePin} 
                onChange={(e) => setSharePin(e.target.value)} 
                className="glass-input" 
                style={{ width: '100%', marginTop: '4px', fontSize: '0.85rem' }}
              />
            </div>
          </div>

          <div style={{ background: 'rgba(15, 20, 35, 0.8)', border: '1px solid var(--border-glass)', padding: '12px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--neon-cyan)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {shareableUrl}
            </span>
            <button onClick={copyShareLink} className="btn-neon" style={{ padding: '6px 12px', fontSize: '0.8rem', flexShrink: 0 }}>
              {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              {copiedLink ? 'Copied!' : 'Copy Link'}
            </button>
          </div>
        </div>

        {/* Nearby Verified Safe Havens List */}
        <div className="glass-panel" style={{ padding: '24px', flex: '1' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={20} color="var(--neon-cyan)" />
            Verified Safe Havens Nearby ({filteredHavens.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '220px', overflowY: 'auto' }}>
            {filteredHavens.map(haven => (
              <div key={haven.id} className="glass-panel" style={{ padding: '12px 14px', background: 'rgba(15, 20, 35, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>{haven.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{haven.address} • {haven.distance} away</div>
                </div>
                <a 
                  href={`tel:${haven.phone}`}
                  className="btn-neon"
                  style={{ padding: '6px 10px', fontSize: '0.75rem', textDecoration: 'none' }}
                >
                  Call {haven.phone.split('/')[0]}
                </a>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}

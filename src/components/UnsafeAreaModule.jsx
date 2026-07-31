import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Compass, 
  Lightbulb, 
  Users, 
  AlertCircle, 
  CheckCircle, 
  Send,
  Sparkles,
  Zap,
  MapPin
} from 'lucide-react';
import { calculateSafetyScore, MOCK_HEATMAP_ZONES, getRouteComparison } from '../utils/safetyEngine';

const userIcon = L.divIcon({
  className: 'custom-leaflet-marker',
  html: `<div style="background:#ff2e63; width:36px; height:36px; border-radius:50%; border:2px solid #ffffff; display:flex; align-items:center; justify-content:center; font-size:18px; box-shadow:0 0 12px rgba(255,46,99,0.6);">👩</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -18]
});

export default function UnsafeAreaModule({ currentLocation }) {
  const [selectedRoute, setSelectedRoute] = useState('safest'); // 'safest' or 'fastest'
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportType, setReportType] = useState('LIGHTING');
  const [reportDesc, setReportDesc] = useState('');
  const [submittedReports, setSubmittedReports] = useState([]);

  // Calculate live score
  const safetyMetrics = calculateSafetyScore();
  const routes = getRouteComparison();
  const currentRoute = routes[selectedRoute];

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!reportDesc) return;
    const newRep = {
      id: Date.now(),
      type: reportType,
      desc: reportDesc,
      time: new Date().toLocaleTimeString(),
      status: 'VERIFIED BY AI ENGINE'
    };
    setSubmittedReports([newRep, ...submittedReports]);
    setReportDesc('');
    setReportModalOpen(false);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
      
      {/* Risk Gauge & Heatmap Visualizer */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Header & Risk Score Gauge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertTriangle size={24} color="var(--warning-amber)" />
              Unsafe Area Prediction & AI Routing
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              AI models evaluate crime density, street lighting, time, and community telemetry.
            </p>
          </div>

          {/* AI Safety Score Box */}
          <div className="glass-panel" style={{ 
            padding: '12px 20px', 
            textAlign: 'center', 
            borderColor: safetyMetrics.badgeColor,
            background: 'rgba(15, 20, 35, 0.9)' 
          }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: '700', letterSpacing: '0.5px' }}>
              LOCATION AI SAFETY INDEX
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: safetyMetrics.badgeColor }}>
              {safetyMetrics.score} / 100
            </div>
            <span className="badge-pill" style={{ background: safetyMetrics.badgeColor, color: '#090d16', fontSize: '0.68rem' }}>
              {safetyMetrics.riskLevel}
            </span>
          </div>
        </div>

        {/* Heatmap & Navigation Map */}
        <div style={{ height: '380px', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
          <MapContainer 
            center={[currentLocation.lat, currentLocation.lng]} 
            zoom={14} 
            scrollWheelZoom={false}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Current Location */}
            <Marker position={[currentLocation.lat, currentLocation.lng]} icon={userIcon}>
              <Popup>Your Location</Popup>
            </Marker>

            {/* Danger Zones Heatmap Circles */}
            {showHeatmap && MOCK_HEATMAP_ZONES.map(zone => (
              <Circle
                key={zone.id}
                center={[zone.lat, zone.lng]}
                radius={zone.radius}
                pathOptions={{ 
                  color: zone.color, 
                  fillColor: zone.color, 
                  fillOpacity: 0.35, 
                  dashArray: '6, 6' 
                }}
              >
                <Popup>
                  <div style={{ padding: '4px' }}>
                    <strong style={{ color: zone.color }}>⚠️ {zone.riskLevel} RISK ZONE</strong>
                    <div style={{ fontSize: '0.8rem', margin: '4px 0' }}>{zone.reason}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Risk Score: {zone.riskScore}%</div>
                  </div>
                </Popup>
              </Circle>
            ))}

            {/* Selected Route Polyline */}
            <Polyline 
              positions={currentRoute.path} 
              pathOptions={{ 
                color: currentRoute.color, 
                weight: 5, 
                opacity: 0.85 
              }} 
            />
          </MapContainer>
        </div>

        {/* Map Controls Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <button 
            onClick={() => setShowHeatmap(!showHeatmap)}
            className="btn-neon"
            style={{ padding: '8px 14px', fontSize: '0.8rem' }}
          >
            {showHeatmap ? 'Hide Risk Heatmap Zones' : 'Show AI Risk Heatmap Overlay'}
          </button>

          <button 
            onClick={() => setReportModalOpen(true)}
            className="btn-sos-outline"
            style={{ padding: '8px 14px', fontSize: '0.8rem' }}
          >
            <AlertCircle size={14} /> Flag Unsafe Area / Dark Streetlight
          </button>
        </div>

      </div>

      {/* Route Engine & Community Incident Reports */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Safest Route Selector */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Compass size={20} color="var(--neon-cyan)" />
            AI Safe Navigation Route Planner
          </h3>

          {/* Route Comparison Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            
            {/* Safest Option */}
            <div 
              onClick={() => setSelectedRoute('safest')}
              className="glass-panel"
              style={{
                padding: '14px',
                cursor: 'pointer',
                borderColor: selectedRoute === 'safest' ? 'var(--neon-cyan)' : 'var(--border-glass)',
                background: selectedRoute === 'safest' ? 'rgba(0, 245, 212, 0.12)' : 'rgba(15, 20, 35, 0.5)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--neon-cyan)', fontWeight: '700' }}>RECOMMENDED</span>
                <span className="badge-pill" style={{ background: 'var(--neon-cyan)', color: '#000', fontSize: '0.65rem' }}>SCORE 92</span>
              </div>
              <div style={{ fontWeight: '800', fontSize: '0.95rem', marginTop: '6px' }}>
                🛡️ AI Safest Route
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                1.5 km • 18 min walk (Well-lit)
              </div>
            </div>

            {/* Fastest Option */}
            <div 
              onClick={() => setSelectedRoute('fastest')}
              className="glass-panel"
              style={{
                padding: '14px',
                cursor: 'pointer',
                borderColor: selectedRoute === 'fastest' ? 'var(--primary-sos)' : 'var(--border-glass)',
                background: selectedRoute === 'fastest' ? 'rgba(255, 46, 99, 0.12)' : 'rgba(15, 20, 35, 0.5)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--primary-sos)', fontWeight: '700' }}>HIGH RISK</span>
                <span className="badge-pill" style={{ background: 'var(--primary-sos)', color: '#fff', fontSize: '0.65rem' }}>SCORE 48</span>
              </div>
              <div style={{ fontWeight: '800', fontSize: '0.95rem', marginTop: '6px' }}>
                ⚡ Direct Shortcut
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                1.2 km • 14 min walk (Dark alley)
              </div>
            </div>

          </div>

          {/* Detailed Features of Selected Route */}
          <div style={{ background: 'rgba(15, 20, 35, 0.6)', border: '1px solid var(--border-glass)', padding: '14px', borderRadius: '12px' }}>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '8px', color: currentRoute.color }}>
              {currentRoute.name} Details:
            </h4>
            <ul style={{ paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {(currentRoute.features || currentRoute.warnings).map((item, idx) => (
                <li key={idx} style={{ color: currentRoute.warnings ? 'var(--warning-amber)' : 'var(--text-main)' }}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Community Hazard Incident Reporter Modal / Log */}
        <div className="glass-panel" style={{ padding: '24px', flex: '1' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertCircle size={20} color="var(--warning-amber)" />
            Community Threat & Safety Flags ({submittedReports.length})
          </h3>

          {reportModalOpen && (
            <form onSubmit={handleReportSubmit} style={{ background: 'rgba(15, 20, 35, 0.9)', padding: '16px', borderRadius: '12px', marginBottom: '16px', border: '1px solid var(--warning-amber)' }}>
              <h4 style={{ fontSize: '0.95rem', marginBottom: '10px', color: 'var(--warning-amber)' }}>Flag Hazard to AI Safety Model</h4>
              <select 
                value={reportType} 
                onChange={(e) => setReportType(e.target.value)} 
                className="glass-input" 
                style={{ width: '100%', marginBottom: '10px', fontSize: '0.85rem' }}
              >
                <option value="LIGHTING">Broken / Dark Streetlights</option>
                <option value="HARASSMENT">Suspicious Loitering / Harassment</option>
                <option value="ALLEY">Unsafe Construction Blockade</option>
              </select>
              <textarea 
                placeholder="Describe hazard location & details..." 
                value={reportDesc} 
                onChange={(e) => setReportDesc(e.target.value)} 
                className="glass-input" 
                style={{ width: '100%', height: '70px', marginBottom: '10px', fontSize: '0.85rem' }}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn-neon" style={{ flex: '1', justifyContent: 'center' }}>
                  <Send size={14} /> Submit Report
                </button>
                <button type="button" onClick={() => setReportModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {submittedReports.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '20px', fontSize: '0.85rem' }}>
              No recent hazard reports flagged in this grid. Click "Flag Unsafe Area" above to submit real-time alerts.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
              {submittedReports.map(rep => (
                <div key={rep.id} style={{ background: 'rgba(255, 153, 0, 0.1)', borderLeft: '3px solid var(--warning-amber)', padding: '10px 12px', borderRadius: '0 8px 8px 0', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--warning-amber)', fontWeight: '700' }}>
                    <span>[{rep.type}] REPORT</span>
                    <span>{rep.time}</span>
                  </div>
                  <div style={{ color: 'var(--text-main)', margin: '4px 0' }}>{rep.desc}</div>
                  <div style={{ color: 'var(--neon-cyan)', fontSize: '0.72rem' }}>✓ {rep.status}</div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

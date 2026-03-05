import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const ViewGPSTracking: React.FC = () => {
    const mapRef = useRef<L.Map | null>(null);

    useEffect(() => {
        const DefaultIcon = L.icon({
            iconUrl: icon,
            shadowUrl: iconShadow,
            iconSize: [25, 41],
            iconAnchor: [12, 41]
        });
        L.Marker.prototype.options.icon = DefaultIcon;

        if (!mapRef.current) {
            mapRef.current = L.map('map').setView([14.676, 121.0437], 13);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(mapRef.current);

            // Sample marker (kunwari ito yung mechanic or user)
            L.marker([14.676, 121.0437])
                .addTo(mapRef.current)
                .bindPopup('GPS Location - Live Tracking')
                .openPopup();
        }

        // Cleanup function para i-destroy ang map kapag nag-unmount ang component
        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    return (
        <div style={{ padding: '20px' }}>
            <h1>GPS Tracking - under development</h1>
            <h2>Ganorizzler</h2>
            <div 
                id="map" 
                style={{ 
                    height: '500px', 
                    width: '100%', 
                    borderRadius: '8px',
                    border: '1px solid #ccc' 
                }} 
            />
        </div>
    );
};

export default ViewGPSTracking;
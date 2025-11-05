import React, { useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Tooltip,
} from "react-leaflet";

/**
 * Utility: map magnitude to radius (px)
 * We use an exponential-ish scale so larger quakes stand out.
 */
function magToRadius(mag) {
  if (mag <= 0) return 4;
  return Math.max(4, mag * 4);
}

/**
 * Utility: color by depth (km)
 * Shallow quakes (small depth) -> warm, deeper -> cool
 */
function depthToColor(depth) {
  if (depth === null || depth === undefined) return "#999";
  if (depth <= 10) return "#ff4d4f"; // very shallow - red
  if (depth <= 30) return "#ff7a45";
  if (depth <= 70) return "#ffd666";
  if (depth <= 150) return "#73d13d";
  if (depth <= 300) return "#36cfc9";
  return "#2f54eb"; // deep
}

function formatTime(epochMillis) {
  try {
    const d = new Date(epochMillis);
    return d.toUTCString();
  } catch {
    return "";
  }
}

export default function EarthquakeMap({ quakes }) {
  // Choose initial center & zoom: world view
  const center = [20, 0];
  const zoom = 2;

  // Prepare markers from quakes
  const markers = useMemo(
    () =>
      quakes.map((f) => {
        const coords = f.geometry?.coordinates || [0, 0, 0]; // [lon, lat, depth]
        const lon = coords[0];
        const lat = coords[1];
        const depth = coords[2];
        const props = f.properties || {};
        return {
          id: f.id,
          position: [lat, lon],
          mag: props.mag,
          place: props.place,
          time: props.time,
          url: props.url,
          depth,
        };
      }),
    [quakes]
  );

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: "700px", width: "100%" }}
    >
      <TileLayer
        attribution="© OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {markers.map((m) => {
        const radius = magToRadius(m.mag || 0);
        const color = depthToColor(m.depth);
        return (
          <CircleMarker
            key={m.id}
            center={m.position}
            radius={radius}
            pathOptions={{
              color,
              fillColor: color,
              fillOpacity: 0.7,
              weight: 1,
            }}
          >
            <Tooltip direction="top" offset={[0, -radius]} opacity={1}>
              <div style={{ textAlign: "center" }}>
                <strong>{m.place}</strong>
                <div>Mag: {m.mag ?? "N/A"}</div>
                <div>Depth: {m.depth ?? "N/A"} km</div>
              </div>
            </Tooltip>

            <Popup>
              <div style={{ minWidth: 200 }}>
                <h3 style={{ margin: "0 0 6px" }}>{m.place}</h3>
                <div>
                  <strong>Magnitude:</strong> {m.mag ?? "N/A"}
                </div>
                <div>
                  <strong>Depth:</strong> {m.depth ?? "N/A"} km
                </div>
                <div>
                  <strong>Time (UTC):</strong> {formatTime(m.time)}
                </div>
                {m.url && (
                  <div style={{ marginTop: 8 }}>
                    <a href={m.url} target="_blank" rel="noreferrer">
                      More details on USGS
                    </a>
                  </div>
                )}
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}

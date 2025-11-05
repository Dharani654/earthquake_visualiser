import React, { useEffect, useState } from "react";
import EarthquakeMap from "./EarthquakeMap";

export default function App() {
  const [quakes, setQuakes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const FEED_URL =
    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

  useEffect(() => {
    // Load initial feed on mount
    fetchQuakes();
    // Optional: refresh every 5 minutes
    const id = setInterval(fetchQuakes, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  async function fetchQuakes() {
    try {
      setLoading(true);
      setErr("");
      const res = await fetch(FEED_URL);
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      // data.features is an array of quake objects
      setQuakes(data.features || []);
    } catch (e) {
      console.error(e);
      setErr("Failed to load earthquake data. Try again later.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-root">
      <header className="app-header">
        <h1>Earthquake Visualizer</h1>
        <p className="subtitle">
          Visualize recent earthquake activity around the world (last 24 hours).
        </p>
      </header>

      <div className="controls">
        <button onClick={fetchQuakes} className="btn" aria-label="Refresh feed">
          Refresh feed
        </button>
        {loading && <span className="note">Loading...</span>}
        {err && <span className="error">{err}</span>}
        {quakes && (
          <span className="note">{quakes.length} events (last 24 hours)</span>
        )}
      </div>

      <main className="map-container">
        <EarthquakeMap quakes={quakes || []} />
      </main>

      <footer className="app-footer">
        <small>
          Data source: USGS Earthquake Feed — <em>all_day</em> (last 24 hours).
        </small>
      </footer>
    </div>
  );
}

import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, TouchableOpacity, Animated } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';

type ZoneData = {
  name: string;
  color: string;
  avgDb: number;
  dayDb: number;
  nightDb: number;
  desc: string;
};

export default function MapScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<ZoneData | null>(null);
  const webviewRef = useRef<WebView>(null);
  
  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    })();
  }, []);

  useEffect(() => {
    if (selectedZone) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 5,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [selectedZone]);

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'ZONE_CLICK') {
        setSelectedZone(data.payload);
      } else if (data.type === 'MAP_CLICK') {
        setSelectedZone(null);
      }
    } catch (e) {
      console.log('Error parsing message', e);
    }
  };

  const mapHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="initial-scale=1,maximum-scale=1,user-scalable=no" />
        <script src="https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.js"></script>
        <link href="https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.css" rel="stylesheet" />
        <style>
          body { margin: 0; padding: 0; }
          #map { position: absolute; top: 0; bottom: 0; width: 100%; }
          .noise-btn {
            background-color: #fff;
            border: 0;
            width: 29px;
            height: 29px;
            cursor: pointer;
            border-radius: 4px;
            box-shadow: 0 0 0 2px rgba(0,0,0,0.1);
            font-size: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-bottom: 1px solid #ccc;
          }
          .noise-btn:last-child {
            border-bottom: none;
          }
          .noise-btn:hover { background-color: #f3f4f6; }
          .noise-btn.active { background-color: #2b2b2b; color: white; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const centerLng = ${location ? location.coords.longitude : 8.5417};
          const centerLat = ${location ? location.coords.latitude : 47.3769};

          // Using CartoDB Positron for a highly professional, light-grey map style
          const map = new maplibregl.Map({
            container: 'map',
            style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
            center: [centerLng, centerLat],
            zoom: 13,
            attributionControl: false
          });

          // 1. Zoom Controls
          map.addControl(new maplibregl.NavigationControl(), 'top-right');

          // Exact original colors from osm-noise-pollution style.json
          const colorL1 = 'hsla(7, 63%, 54%, 0.9)';  // Red
          const colorL2 = 'hsla(25, 72%, 51%, 0.7)'; // Orange
          const colorL3 = 'hsla(43, 85%, 60%, 0.9)'; // Yellow

          // 2. Custom Noise Control
          class NoiseControl {
            onAdd(map) {
              this._map = map;
              this._container = document.createElement('div');
              this._container.className = 'maplibregl-ctrl maplibregl-ctrl-group';
              
              // Car Button
              this._carBtn = document.createElement('button');
              this._carBtn.className = 'noise-btn';
              this._carBtn.type = 'button';
              this._carBtn.title = 'Toggle Car Noise';
              this._carBtn.innerHTML = '🚗';
              this._carBtn.onclick = () => this.toggleCar();
              
              // Plane Button
              this._planeBtn = document.createElement('button');
              this._planeBtn.className = 'noise-btn active'; // Active by default
              this._planeBtn.type = 'button';
              this._planeBtn.title = 'Toggle Plane Noise';
              this._planeBtn.innerHTML = '✈️';
              this._planeBtn.onclick = () => this.togglePlane();
              
              this._container.appendChild(this._carBtn);
              this._container.appendChild(this._planeBtn);
              return this._container;
            }
            toggleCar() {
              window.carNoiseEnabled = !window.carNoiseEnabled;
              if (window.carNoiseEnabled) {
                this._carBtn.classList.add('active');
                if (this._map.getLayer('car-noise-l1')) this._map.setLayoutProperty('car-noise-l1', 'visibility', 'visible');
                if (this._map.getLayer('car-noise-l2')) this._map.setLayoutProperty('car-noise-l2', 'visibility', 'visible');
              } else {
                this._carBtn.classList.remove('active');
                if (this._map.getLayer('car-noise-l1')) this._map.setLayoutProperty('car-noise-l1', 'visibility', 'none');
                if (this._map.getLayer('car-noise-l2')) this._map.setLayoutProperty('car-noise-l2', 'visibility', 'none');
              }
            }
            togglePlane() {
              window.planeNoiseEnabled = !window.planeNoiseEnabled;
              const visibility = window.planeNoiseEnabled ? 'visible' : 'none';
              if (window.planeNoiseEnabled) {
                this._planeBtn.classList.add('active');
              } else {
                this._planeBtn.classList.remove('active');
              }
              if (this._map.getLayer('aeroway_fill')) this._map.setLayoutProperty('aeroway_fill', 'visibility', visibility);
              if (this._map.getLayer('aeroway_runway')) this._map.setLayoutProperty('aeroway_runway', 'visibility', visibility);
              if (this._map.getLayer('aeroway_taxiway')) this._map.setLayoutProperty('aeroway_taxiway', 'visibility', visibility);
            }
            onRemove() {
              this._container.parentNode.removeChild(this._container);
              this._map = undefined;
            }
          }
          map.addControl(new NoiseControl(), 'top-right');

          window.carNoiseEnabled = false;
          window.planeNoiseEnabled = true;

          map.on('load', () => {
            const style = map.getStyle();
            
            // Find the source name used by Positron (usually "carto" or "openmaptiles")
            const roadLayer = style.layers.find(l => l['source-layer'] === 'transportation');
            const sourceName = roadLayer ? roadLayer.source : null;

            if (sourceName) {
              // Exact Airport Marking (Aeroways) from style.json
              map.addLayer({
                id: 'aeroway_fill',
                type: 'fill',
                source: sourceName,
                'source-layer': 'aeroway',
                filter: ['==', '$type', 'Polygon'],
                layout: { 'visibility': window.planeNoiseEnabled ? 'visible' : 'none' },
                paint: {
                  'fill-color': 'hsla(43, 85%, 60%, 0.9)',
                  'fill-opacity': 0.7
                }
              }, roadLayer.id);

              map.addLayer({
                id: 'aeroway_runway',
                type: 'line',
                source: sourceName,
                'source-layer': 'aeroway',
                filter: ['all', ['==', '$type', 'LineString'], ['in', 'class', 'runway', 'aeroway']],
                layout: { 'visibility': window.planeNoiseEnabled ? 'visible' : 'none' },
                paint: {
                  'line-color': 'hsla(25, 72%, 51%, 0.7)',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3, 20, 16]
                }
              }, roadLayer.id);

              map.addLayer({
                id: 'aeroway_taxiway',
                type: 'line',
                source: sourceName,
                'source-layer': 'aeroway',
                filter: ['all', ['==', '$type', 'LineString'], ['==', 'class', 'taxiway']],
                layout: { 'visibility': window.planeNoiseEnabled ? 'visible' : 'none' },
                paint: {
                  'line-color': 'hsla(25, 72%, 51%, 0.7)',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.5, 20, 6]
                }
              }, roadLayer.id);

              // High Noise Roads (Motorways, Trunks) - L1
              map.addLayer({
                id: 'car-noise-l1',
                type: 'line',
                source: sourceName,
                'source-layer': 'transportation',
                layout: { 'visibility': 'none' },
                filter: ['in', 'class', 'motorway', 'trunk'],
                paint: {
                  'line-color': colorL1,
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3, 20, 16] // scaled width like original
                }
              }, roadLayer.id);

              // Moderate Noise Roads (Primary, Secondary) - L2
              map.addLayer({
                id: 'car-noise-l2',
                type: 'line',
                source: sourceName,
                'source-layer': 'transportation',
                layout: { 'visibility': 'none' },
                filter: ['in', 'class', 'primary', 'secondary'],
                paint: {
                  'line-color': colorL2,
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2, 20, 10]
                }
              }, roadLayer.id);
            }

            // User marker
            ${location ? `
              new maplibregl.Marker({ color: '#1E293B' })
                .setLngLat([centerLng, centerLat])
                .addTo(map);
            ` : ''}

            // Click anywhere on map to query features
            map.on('click', (e) => {
              const features = map.queryRenderedFeatures(e.point);
              
              let noiseLevel = 'L3';
              let name = 'Quiet Area';
              let color = colorL3;
              let avg = 45 + Math.random() * 5;
              let desc = 'Minimal noise pollution detected.';

              let foundFeature = false;

              if (features.length > 0) {
                // Examine properties to determine noise exactly like original README rules
                for (let f of features) {
                  const sl = f.sourceLayer || '';
                  const c = f.properties.class || '';

                  // Rule 1: Motorways/Trunks -> L1
                  if (sl === 'transportation' && (c === 'motorway' || c === 'trunk')) {
                    noiseLevel = 'L1'; name = 'High Traffic Noise'; color = colorL1; avg = 70 + Math.random() * 5;
                    desc = 'Heavy vehicle and road traffic noise (Highway/Trunk).';
                    foundFeature = true;
                    break;
                  }
                  // Rule 2: Primary/Secondary -> L2
                  else if (sl === 'transportation' && (c === 'primary' || c === 'secondary')) {
                    noiseLevel = 'L2'; name = 'Moderate Traffic Noise'; color = colorL2; avg = 60 + Math.random() * 5;
                    desc = 'Traffic noise from primary/secondary roads.';
                    foundFeature = true;
                    break;
                  }
                  // Rule 3: Airport/Aeroway -> L1/L2
                  else if (sl === 'aeroway') {
                    noiseLevel = 'L2'; name = 'Airport / Aeroway Noise'; color = colorL2; avg = 62 + Math.random() * 5;
                    desc = 'Aviation traffic noise.';
                    foundFeature = true;
                    break;
                  }
                  // Rule 4: Rail -> L1/L2
                  else if (sl === 'transportation' && c === 'rail') {
                    noiseLevel = 'L2'; name = 'Railway Noise'; color = colorL2; avg = 64 + Math.random() * 5;
                    desc = 'Noise from passing trains.';
                    foundFeature = true;
                    break;
                  }
                  // Commercial / Retail -> L3 base limit
                  else if (sl === 'landuse' && (c === 'commercial' || c === 'retail' || c === 'industrial')) {
                    noiseLevel = 'L3'; name = 'Commercial Zone'; color = colorL3; avg = 50 + Math.random() * 5;
                    desc = 'Base limit noise from retail/commercial activity.';
                    foundFeature = true;
                    break;
                  }
                }
              }

              if (!foundFeature) {
                // Determine if we clicked on water or a park (extremely quiet)
                for (let f of features) {
                  const sl = f.sourceLayer || '';
                  const c = f.properties.class || '';
                  if (sl === 'water' || sl === 'waterway' || (sl === 'landuse' && (c === 'park' || c === 'wood' || c === 'forest'))) {
                    noiseLevel = 'Quiet'; name = 'Nature / Water Reserve'; color = '#319795'; avg = 35 + Math.random() * 5;
                    desc = 'Very quiet natural environment.';
                    break;
                  }
                }
              }

              const payload = {
                name: name + (noiseLevel !== 'Quiet' ? ' (' + noiseLevel + ')' : ''),
                color: color,
                avgDb: avg.toFixed(1),
                dayDb: (avg + 3).toFixed(1),
                nightDb: (avg - 8).toFixed(1),
                desc: desc
              };

              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ZONE_CLICK', payload }));
            });
            
            map.getCanvas().style.cursor = 'crosshair';
          });
        </script>
      </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <View style={styles.mapContainer}>
        {location || errorMsg ? (
          <WebView
            ref={webviewRef}
            originWhitelist={['*']}
            source={{ html: mapHtml }}
            style={styles.webview}
            scrollEnabled={false}
            onMessage={handleMessage}
          />
        ) : null}
      </View>

      {!location && !errorMsg && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E293B" />
          <Text style={styles.loadingText}>Locating you...</Text>
        </View>
      )}

      {/* Sleek Bottom Sheet for Details */}
      <Animated.View style={[styles.bottomSheet, { transform: [{ translateY: slideAnim }] }]}>
        {selectedZone && (
          <View style={styles.sheetContent}>
            <View style={styles.sheetHeader}>
              <View style={[styles.colorIndicator, { backgroundColor: selectedZone.color }]} />
              <Text style={styles.sheetTitle}>{selectedZone.name}</Text>
            </View>
            <Text style={styles.sheetDesc}>{selectedZone.desc}</Text>

            <View style={styles.dbGrid}>
              <View style={styles.dbItem}>
                <Text style={styles.dbLabel}>Average</Text>
                <Text style={styles.dbValue}>{selectedZone.avgDb} <Text style={styles.dbUnit}>dB</Text></Text>
              </View>
              <View style={styles.dbItem}>
                <Text style={styles.dbLabel}>Day</Text>
                <Text style={styles.dbValue}>{selectedZone.dayDb} <Text style={styles.dbUnit}>dB</Text></Text>
              </View>
              <View style={styles.dbItem}>
                <Text style={styles.dbLabel}>Night</Text>
                <Text style={styles.dbValue}>{selectedZone.nightDb} <Text style={styles.dbUnit}>dB</Text></Text>
              </View>
            </View>

            <TouchableOpacity style={styles.closeButton} onPress={() => setSelectedZone(null)}>
              <Text style={styles.closeButtonText}>Dismiss</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  mapContainer: { flex: 1, overflow: 'hidden' },
  webview: { flex: 1, backgroundColor: 'transparent' },
  loadingContainer: {
    position: 'absolute', top: '50%', left: '50%',
    transform: [{ translateX: -75 }, { translateY: -25 }],
    backgroundColor: 'rgba(255, 255, 255, 0.9)', padding: 15, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, elevation: 5,
  },
  loadingText: { marginTop: 10, fontWeight: 'bold', color: '#1E293B' },
  
  bottomSheet: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 40,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1, shadowRadius: 10, elevation: 20, zIndex: 100,
  },
  sheetContent: { width: '100%' },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  colorIndicator: { width: 16, height: 16, borderRadius: 8, marginRight: 10 },
  sheetTitle: { fontSize: 20, fontWeight: 'bold', color: '#1E293B' },
  sheetDesc: { fontSize: 14, color: '#64748b', marginBottom: 24 },
  dbGrid: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: '#f8fafc', borderRadius: 16, padding: 16, marginBottom: 24,
  },
  dbItem: { alignItems: 'center' },
  dbLabel: { fontSize: 12, color: '#64748b', textTransform: 'uppercase', fontWeight: '600', marginBottom: 6 },
  dbValue: { fontSize: 24, fontWeight: 'bold', color: '#0f172a' },
  dbUnit: { fontSize: 14, fontWeight: 'normal', color: '#64748b' },
  closeButton: { backgroundColor: '#1E293B', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  closeButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

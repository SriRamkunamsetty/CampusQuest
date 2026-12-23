import type { Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { MapContainer, TileLayer } from 'react-leaflet';
import compass from '../../../../../assets/sprites/explorer-compass.png';
import CampusBanner from '../../components/CampusBanner';
import RetroCard from '../../components/RetroCard';
import { playSfx } from '../../lib/audio';
import { mockPlaces, type Place } from '../../lib/mockPlaces';
import PlaceDetailSheet from '../eats/PlaceDetailSheet';
import '../eats/eats.css';
import CategoryMarker from './CategoryMarker';
import {
  CAMPUS_VIEW,
  MAP_MAX_ZOOM,
  MAP_MIN_ZOOM,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  QUICK_JUMP_TARGETS,
  getMappablePlaces,
  type MapViewTarget,
} from './mapHelpers';
import './map.css';

export interface MapPageProps {
  onFindFood?: () => void;
}

export default function MapPage(_props: MapPageProps) {
  const [selected, setSelected] = useState<Place | null>(null);
  const [activeJump, setActiveJump] = useState<MapViewTarget['id']>(CAMPUS_VIEW.id);
  const mapRef = useRef<LeafletMap | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);

  const places = useMemo(() => getMappablePlaces(mockPlaces), []);

  function showPlace(place: Place) {
    // Match EatsPage: commit the selected place so the native dialog has its title before focus.
    flushSync(() => setSelected(place));
    sheet.current?.showModal();
  }

  function handleQuickJump(target: MapViewTarget) {
    playSfx('click');
    setActiveJump(target.id);

    const map = mapRef.current;
    if (!map) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      map.setView([target.lat, target.lng], target.zoom, { animate: false });
    } else {
      map.flyTo([target.lat, target.lng], target.zoom, { duration: 0.75 });
    }
  }

  return (
    <section aria-labelledby="map-controls-label">
      <CampusBanner icon={compass} title="Interactive Campus Map">
        Explore IIIT Allahabad and Jhalwa spots. Click any pin for prices, hours and details.
      </CampusBanner>

      <div
        role="group"
        aria-labelledby="map-controls-label"
        className="mb-4 flex flex-wrap items-center gap-2"
      >
        <span id="map-controls-label" className="sr-only">
          Map quick navigation
        </span>
        {QUICK_JUMP_TARGETS.map((target) => (
          <button
            key={target.id}
            type="button"
            aria-pressed={activeJump === target.id}
            onClick={() => handleQuickJump(target)}
            className="map-pill font-pixel"
          >
            {target.label}
          </button>
        ))}
      </div>

      <RetroCard className="map-frame p-0">
        <div className="campus-map">
          <MapContainer
            ref={mapRef}
            center={[CAMPUS_VIEW.lat, CAMPUS_VIEW.lng]}
            zoom={CAMPUS_VIEW.zoom}
            minZoom={MAP_MIN_ZOOM}
            maxZoom={MAP_MAX_ZOOM}
            scrollWheelZoom
          >
            <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} maxZoom={MAP_MAX_ZOOM} />
            {places.map((place) => (
              <CategoryMarker key={place.slug} place={place} onSelectPlace={showPlace} />
            ))}
          </MapContainer>
        </div>
      </RetroCard>

      <PlaceDetailSheet ref={sheet} place={selected} />
    </section>
  );
}

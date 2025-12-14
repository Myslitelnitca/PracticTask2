import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Route } from '../services/api';
import { getStopCoordinates, tiraspolCenter, geocodeStop, StopCoordinates } from '../utils/tiraspolStops';

// Исправление иконок для Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface RouteMapProps {
  route: Route;
  height?: string;
  showIntermediateStops?: boolean;
}

function RouteMap({ route, height = '400px', showIntermediateStops = true }: RouteMapProps) {
  const [startCoords, setStartCoords] = useState<StopCoordinates | null>(null);
  const [endCoords, setEndCoords] = useState<StopCoordinates | null>(null);
  const [intermediateCoords, setIntermediateCoords] = useState<StopCoordinates[]>([]);
  const [loading, setLoading] = useState(true);
  const [routePath, setRoutePath] = useState<[number, number][]>([]);

  useEffect(() => {
    loadRouteCoordinates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.id, route.startStop, route.endStop, route.intermediateStops]);

  const loadRouteCoordinates = async () => {
    try {
      setLoading(true);

      // Получаем координаты начальной остановки
      let start = getStopCoordinates(route.startStop);
      if (!start || (start.lat === tiraspolCenter[0] && start.lng === tiraspolCenter[1])) {
        const geocoded = await geocodeStop(route.startStop);
        if (geocoded) start = geocoded;
      }
      setStartCoords(start);

      // Получаем координаты конечной остановки
      let end = getStopCoordinates(route.endStop);
      if (!end || (end.lat === tiraspolCenter[0] && end.lng === tiraspolCenter[1])) {
        const geocoded = await geocodeStop(route.endStop);
        if (geocoded) end = geocoded;
      }
      setEndCoords(end);

      // Получаем координаты промежуточных остановок
      let intermediate: StopCoordinates[] = [];
      if (showIntermediateStops && route.intermediateStops) {
        try {
          const stops = JSON.parse(route.intermediateStops) as string[];
          const coords: StopCoordinates[] = [];
          
          for (const stop of stops) {
            let coord = getStopCoordinates(stop);
            if (!coord || (coord.lat === tiraspolCenter[0] && coord.lng === tiraspolCenter[1])) {
              const geocoded = await geocodeStop(stop);
              if (geocoded) coord = geocoded;
            }
            if (coord) coords.push(coord);
          }
          
          intermediate = coords;
          setIntermediateCoords(coords);
        } catch (error) {
          console.error('Ошибка парсинга промежуточных остановок:', error);
        }
      }

      // Формируем путь для отображения
      if (start && end) {
        const path: [number, number][] = [[start.lat, start.lng]];
        
        if (showIntermediateStops && intermediate.length > 0) {
          intermediate.forEach(coord => {
            path.push([coord.lat, coord.lng]);
          });
        }
        
        path.push([end.lat, end.lng]);
        setRoutePath(path);
      }
    } catch (error) {
      console.error('Ошибка загрузки координат маршрута:', error);
    } finally {
      setLoading(false);
    }
  };

  // Вычисляем центр карты и границы
  const getMapCenter = (): [number, number] => {
    if (startCoords && endCoords) {
      return [
        (startCoords.lat + endCoords.lat) / 2,
        (startCoords.lng + endCoords.lng) / 2,
      ];
    }
    return tiraspolCenter;
  };

  if (loading) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Загрузка карты...</p>
      </div>
    );
  }

  if (!startCoords || !endCoords) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Не удалось загрузить координаты маршрута</p>
      </div>
    );
  }

  return (
    <div style={{ height, width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
      <MapContainer
        center={getMapCenter()}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Начальная остановка */}
        <Marker position={[startCoords.lat, startCoords.lng]}>
          <Popup>
            <strong>Начало маршрута</strong><br />
            {route.startStop}
          </Popup>
        </Marker>

        {/* Промежуточные остановки */}
        {showIntermediateStops && intermediateCoords.map((coord, index) => (
          <Marker
            key={index}
            position={[coord.lat, coord.lng]}
            icon={L.icon({
              iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
              iconSize: [25, 41],
              iconAnchor: [12, 41],
              popupAnchor: [1, -34],
            })}
          >
            <Popup>
              <strong>Промежуточная остановка</strong><br />
              {coord.name}
            </Popup>
          </Marker>
        ))}

        {/* Конечная остановка */}
        <Marker
          position={[endCoords.lat, endCoords.lng]}
          icon={L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
          })}
        >
          <Popup>
            <strong>Конец маршрута</strong><br />
            {route.endStop}
          </Popup>
        </Marker>

        {/* Линия маршрута */}
        {routePath.length > 1 && (
          <Polyline
            positions={routePath}
            color="#3b82f6"
            weight={4}
            opacity={0.7}
          />
        )}
      </MapContainer>
    </div>
  );
}

export default RouteMap;


// Координаты остановок в Тирасполе
// Формат: [широта, долгота]

export interface StopCoordinates {
  name: string;
  lat: number;
  lng: number;
}

// Основные остановки Тирасполя
export const tiraspolStops: Record<string, StopCoordinates> = {
  // Центральные остановки
  'Центр': { name: 'Центр', lat: 46.8403, lng: 29.6308 },
  'Центральная площадь': { name: 'Центральная площадь', lat: 46.8403, lng: 29.6308 },
  'Вокзал': { name: 'Вокзал', lat: 46.8333, lng: 29.6167 },
  'Железнодорожный вокзал': { name: 'Железнодорожный вокзал', lat: 46.8333, lng: 29.6167 },
  
  // Районы города
  'Левобережье': { name: 'Левобережье', lat: 46.8500, lng: 29.6500 },
  'Правобережье': { name: 'Правобережье', lat: 46.8300, lng: 29.6100 },
  'Новый город': { name: 'Новый город', lat: 46.8600, lng: 29.6400 },
  'Старый город': { name: 'Старый город', lat: 46.8200, lng: 29.6000 },
  
  // Улицы и проспекты
  'ул. 25 Октября': { name: 'ул. 25 Октября', lat: 46.8400, lng: 29.6300 },
  'пр. Мира': { name: 'пр. Мира', lat: 46.8450, lng: 29.6350 },
  'ул. Ленина': { name: 'ул. Ленина', lat: 46.8380, lng: 29.6280 },
  'ул. Карла Маркса': { name: 'ул. Карла Маркса', lat: 46.8420, lng: 29.6320 },
  
  // Общественные места
  'Рынок': { name: 'Рынок', lat: 46.8350, lng: 29.6250 },
  'Больница': { name: 'Больница', lat: 46.8500, lng: 29.6450 },
  'Поликлиника': { name: 'Поликлиника', lat: 46.8480, lng: 29.6420 },
  'Школа': { name: 'Школа', lat: 46.8450, lng: 29.6380 },
  'Университет': { name: 'Университет', lat: 46.8430, lng: 29.6330 },
  
  // Промышленные зоны
  'Завод': { name: 'Завод', lat: 46.8550, lng: 29.6550 },
  'Промзона': { name: 'Промзона', lat: 46.8600, lng: 29.6600 },
};

// Центр Тирасполя для карты
export const tiraspolCenter: [number, number] = [46.8403, 29.6308];

/**
 * Получить координаты остановки по названию
 */
export function getStopCoordinates(stopName: string): StopCoordinates | null {
  // Прямое совпадение
  if (tiraspolStops[stopName]) {
    return tiraspolStops[stopName];
  }
  
  // Поиск по частичному совпадению (без учета регистра)
  const lowerName = stopName.toLowerCase();
  for (const [key, value] of Object.entries(tiraspolStops)) {
    if (key.toLowerCase().includes(lowerName) || lowerName.includes(key.toLowerCase())) {
      return value;
    }
  }
  
  // Если не найдено, возвращаем центр города с названием остановки
  return {
    name: stopName,
    lat: tiraspolCenter[0],
    lng: tiraspolCenter[1],
  };
}

/**
 * Геокодирование остановки через Nominatim (OpenStreetMap)
 * Используется как fallback, если остановка не найдена в базе
 */
export async function geocodeStop(stopName: string): Promise<StopCoordinates | null> {
  try {
    const query = encodeURIComponent(`${stopName}, Тирасполь, Молдова`);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1&addressdetails=1`
    );
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    if (data && data.length > 0) {
      return {
        name: stopName,
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      };
    }
  } catch (error) {
    console.error('Ошибка геокодирования:', error);
  }
  
  return null;
}


export interface CityBbox {
  south: number;
  west: number;
  north: number;
  east: number;
}

export const CITY_NAME = 'San Nicolás de los Arroyos';
export const CITY_REGION = 'Buenos Aires';
export const CITY_COUNTRY = 'Argentina';

export const CITY_CENTER: [number, number] = [-33.355194, -60.226726];
export const CITY_ZOOM = 12;

export const CITY_BBOX: CityBbox = {
  south: -33.438604,
  west: -60.327646,
  north: -33.288064,
  east: -60.143505,
};

export const CITY_QUERY_CONTEXT = `${CITY_NAME}, ${CITY_REGION}, ${CITY_COUNTRY}`;

export const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';
export const OVERPASS_API_URL = 'https://overpass-api.de/api/interpreter';

'use client';

import { api } from '@/lib/api/client';

/**
 * Geography (Swagger tag "Geography"): countries, states and areas used by branch forms.
 * Each list comes back as a plain array in `data`.
 */
export const GEOGRAPHY_ENDPOINTS = {
  countries: '/v1/countries',
  states: (countryId: string) => `/v1/countries/${countryId}/states`,
  areas: (stateId: string) => `/v1/states/${stateId}/areas`,
} as const;

export interface GeoPlace {
  id: string;
  name: string;
  iso_code: string | null;
  country_id: string | null;
  state_id: string | null;
}

const ALL = { limit: 100 };

export function listCountries() {
  return api.get<GeoPlace[]>(GEOGRAPHY_ENDPOINTS.countries, { query: ALL });
}

export function listStates(countryId: string) {
  return api.get<GeoPlace[]>(GEOGRAPHY_ENDPOINTS.states(countryId), { query: ALL });
}

export function listAreas(stateId: string) {
  return api.get<GeoPlace[]>(GEOGRAPHY_ENDPOINTS.areas(stateId), { query: ALL });
}

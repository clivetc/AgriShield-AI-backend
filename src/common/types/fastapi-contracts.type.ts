export interface RegisterResponse {
  id: string;
  email: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: 'bearer';
}

export interface ScanUploadResponse {
  scan_id: string;
  status: 'completed';
}

export interface ScanDiagnosisResponse {
  scan_id: string;
  crop: string;
  diagnosis: string;
  confidence: number;
  recommended_treatment: string;
  severity: 'low' | 'moderate' | 'high';
  spread_prediction: string;
  yield_impact_estimate: string;
  agronomist_guidance: string;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface ScanSummaryResponse {
  scan_id: string;
  crop: string;
  diagnosis: string;
  severity: 'low' | 'moderate' | 'high';
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface MarketPriceResponse {
  crop: string;
  currency: string;
  unit: string;
  price: number;
  source: string;
  observed_at: string;
}

export interface ListingResponse {
  id: string;
  crop: string;
  quantity_kg: number;
  price_per_kg: number | null;
  location: string;
  note: string | null;
  status: string;
  created_at: string;
}

export interface QuoteRequestResponse {
  id: string;
  crop: string;
  quantity_kg: number;
  note: string | null;
  created_at: string;
}

export interface WeatherResponse {
  location: string;
  rainfall_probability_percent: number;
  rainfall_outlook: string;
  planting_window_guidance: string;
  temperature_c: number | null;
  humidity_percent: number | null;
  is_estimate: true;
  forecast_generated_at: string;
}

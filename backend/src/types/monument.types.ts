export type N8nIdentificationStatus =
  | 'identified'
  | 'not_monument'
  | 'uncertain'
  | 'invalid_request'
  | 'error';

export type MonumentSection =
  | 'overview'
  | 'history'
  | 'architecture'
  | 'cultural_significance'
  | 'full';

export interface MonumentSource {
  id?: string;
  monument_id?: string;
  source_title: string | null;
  source_url: string | null;
  publisher: string | null;
  accessed_at?: string | null;
  notes?: string | null;
}

export interface MonumentRecord {
  id: string;
  canonical_name: string;
  alternate_names: unknown[];
  city: string | null;
  region: string | null;
  country: string | null;
  latitude?: number | null;
  longitude?: number | null;
  commissioned_by?: string | null;
  main_architect?: string | null;
  overview: string | null;
  history: string | null;
  architecture: string | null;
  cultural_significance: string | null;
  timeline: unknown[];
  verification_status: string;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface MonumentWithSources extends MonumentRecord {
  sources: MonumentSource[];
}

export interface N8nIdentifyResponse {
  success: boolean;
  status: N8nIdentificationStatus;
  source_type?: string | null;
  message?: string | null;
  monument?: MonumentRecord | null;
  sources: MonumentSource[];
}

export interface IdentifyMonumentInput {
  filePath: string;
  originalName: string;
  mimeType: string;
  language?: string;
  locationHint?: string;
}

export interface TtsGenerationInput {
  text: string;
  language?: string;
}

export interface TtsGenerationResult {
  provider: string;
  language: string;
  contentType: string;
  audioBase64: string;
  characterCount: number;
}

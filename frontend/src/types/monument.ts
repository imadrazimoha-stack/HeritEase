export type RegionFilter =
  | 'All'
  | 'North India'
  | 'South India'
  | 'East India'
  | 'West India';

export interface TimelineMilestone {
  year: string;
  title: string;
  description: string;
}

export interface MonumentSource {
  id?: string;
  title: string;
  publisher: string;
  url: string;
  note: string;
  accessedAt?: string | null;
}

export interface MonumentQuickFacts {
  era?: string;
  architecturalStyle?: string;
  dimension?: string;
  recognition?: string;
}

export interface MonumentLocationInfo {
  address?: string;
  coordinates?: string;
  heritageZone?: string;
}

/**
 * Unified Monument view model used across Identify, Result, Explore, and Detail pages.
 * Supports both real Supabase/n8n backend records and curated gallery entries without
 * inventing missing fields.
 */
export interface Monument {
  id: string;
  name: string;
  alternateNames: string[];
  city: string | null;
  state: string | null;
  country: string | null;
  regionLabel: string | null;
  latitude: number | null;
  longitude: number | null;
  commissionedBy?: string | null;
  mainArchitect?: string | null;
  tagline: string;
  image: string | null;
  supportingImage?: string | null;
  confidence?: number | null;
  verificationStatus: string;
  sourceType?: string | null;
  identificationStatus?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  quickFacts?: MonumentQuickFacts;
  locationInfo?: MonumentLocationInfo;
  overview: string | null;
  history: string | null;
  architecture: string | null;
  culturalSignificance: string | null;
  audioSummary: string;
  timeline: TimelineMilestone[];
  sources: MonumentSource[];
}

/* ============================================================================
 * Backend API Contract Types (matching backend/src/types/monument.types.ts)
 * ========================================================================== */

export type IdentificationStatus =
  | 'identified'
  | 'not_monument'
  | 'uncertain'
  | 'invalid_request'
  | 'error';

export interface BackendApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface BackendApiError {
  success: false;
  message: string;
  error: string;
}

export interface BackendMonumentSource {
  id?: string;
  monument_id?: string;
  source_title: string | null;
  source_url: string | null;
  publisher: string | null;
  accessed_at?: string | null;
  notes?: string | null;
}

export interface BackendMonumentRecord {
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
  sources?: BackendMonumentSource[];
}

export interface IdentifyApiData {
  status: IdentificationStatus;
  source_type: string | null;
  monument: BackendMonumentRecord | null;
  sources: BackendMonumentSource[];
}

export interface SearchApiData {
  monuments: BackendMonumentRecord[];
  total: number;
  limit: number;
  offset: number;
}

export type ApiErrorKind =
  | 'validation'
  | 'uncertain'
  | 'not_monument'
  | 'not_found'
  | 'timeout'
  | 'network'
  | 'server';

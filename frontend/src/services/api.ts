import {
  ApiErrorKind,
  BackendApiError,
  BackendApiSuccess,
  BackendMonumentRecord,
  BackendMonumentSource,
  IdentifyApiData,
  Monument,
  MonumentSource,
  SearchApiData,
  TimelineMilestone,
} from '../types/monument';
import { findCuratedImageByName } from '../data/monuments';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const IDENTIFY_TIMEOUT_MS = 65_000;
const STANDARD_TIMEOUT_MS = 15_000;

export class ApiClientError extends Error {
  public readonly kind: ApiErrorKind;
  public readonly statusCode?: number;
  public readonly detail: string;

  constructor(
    kind: ApiErrorKind,
    message: string,
    detail?: string,
    statusCode?: number
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.kind = kind;
    this.detail = detail || message;
    this.statusCode = statusCode;
  }
}

function normalizeAlternateNames(raw: unknown[]): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object' && 'name' in item) {
        return String((item as { name: unknown }).name ?? '').trim();
      }
      return '';
    })
    .filter((name) => name.length > 0);
}

function normalizeTimeline(raw: unknown[]): TimelineMilestone[] {
  if (!Array.isArray(raw)) return [];
  const items: TimelineMilestone[] = [];

  for (const entry of raw) {
    if (typeof entry === 'string' && entry.trim()) {
      items.push({
        year: 'Milestone',
        title: entry.trim(),
        description: '',
      });
      continue;
    }

    if (entry && typeof entry === 'object') {
      const obj = entry as Record<string, unknown>;
      const year = String(obj.year ?? obj.date ?? obj.period ?? '').trim();
      const title = String(obj.title ?? obj.event ?? obj.label ?? '').trim();
      const description = String(
        obj.description ?? obj.details ?? obj.summary ?? ''
      ).trim();

      if (year || title || description) {
        items.push({
          year: year || 'Date',
          title: title || description,
          description: title ? description : '',
        });
      }
    }
  }

  return items;
}

function normalizeSources(raw?: BackendMonumentSource[]): MonumentSource[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((src) => Boolean(src && (src.source_title || src.source_url || src.publisher)))
    .map((src) => ({
      id: src.id,
      title: src.source_title?.trim() || src.publisher?.trim() || 'Reference Source',
      publisher: src.publisher?.trim() || 'External Reference',
      url: src.source_url?.trim() || '',
      note: src.notes?.trim() || '',
      accessedAt: src.accessed_at ?? null,
    }));
}

export function extractLeadSummary(
  text: string | null | undefined,
  maxChars = 650
): string | null {
  if (!text) return null;
  const trimmed = text.trim();
  if (!trimmed) return null;

  // Stop before the first Wikipedia-style section heading (== Heading ==)
  const headingMatch = trimmed.match(/\s+={2,}\s*[^=]+={2,}/);
  const lead = headingMatch && headingMatch.index !== undefined
    ? trimmed.slice(0, headingMatch.index).trim()
    : trimmed;

  if (!lead) return null;
  if (lead.length <= maxChars) return lead;

  const sliced = lead.slice(0, maxChars);
  const lastPeriod = sliced.lastIndexOf('.');
  return lastPeriod > 200 ? sliced.slice(0, lastPeriod + 1) : `${sliced.trimEnd()}…`;
}

export interface FormattedArticleSection {
  heading: string | null;
  level: 2 | 3;
  paragraphs: string[];
}

export function parseFormattedSections(text: string): FormattedArticleSection[] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  const tokenRegex = /(={2,3})\s*([^=\n]+?)\s*\1/g;
  const sections: FormattedArticleSection[] = [];
  let lastIndex = 0;
  let currentHeading: string | null = null;
  let currentLevel: 2 | 3 = 2;

  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(cleaned)) !== null) {
    const body = cleaned.slice(lastIndex, match.index).trim();
    if (body) {
      sections.push({
        heading: currentHeading,
        level: currentLevel,
        paragraphs: body.split(/\n+/).map((p) => p.trim()).filter(Boolean),
      });
    }
    currentLevel = match[1].length >= 3 ? 3 : 2;
    currentHeading = match[2].trim();
    lastIndex = tokenRegex.lastIndex;
  }

  const tail = cleaned.slice(lastIndex).trim();
  if (tail) {
    sections.push({
      heading: currentHeading,
      level: currentLevel,
      paragraphs: tail.split(/\n+/).map((p) => p.trim()).filter(Boolean),
    });
  }

  return sections;
}

export function buildNarrationScript(monument: {
  name: string;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  overview?: string | null;
  history?: string | null;
}): string {
  const parts: string[] = [];
  const locationParts = [monument.city, monument.state, monument.country].filter(
    (v): v is string => Boolean(v && v.trim())
  );

  if (locationParts.length > 0) {
    parts.push(`${monument.name}, located in ${locationParts.join(', ')}.`);
  } else {
    parts.push(`${monument.name}.`);
  }

  const leadOverview = extractLeadSummary(monument.overview, 1100);
  if (leadOverview) {
    parts.push(leadOverview);
  }

  const leadHistory = extractLeadSummary(monument.history, 900);
  if (leadHistory) {
    parts.push(`History: ${leadHistory}`);
  }

  return parts.join(' ');
}

export function mapBackendMonument(
  record: BackendMonumentRecord,
  options?: {
    sources?: BackendMonumentSource[];
    sourceType?: string | null;
    identificationStatus?: string | null;
    previewImageUrl?: string | null;
  }
): Monument {
  const combinedSources = options?.sources ?? record.sources ?? [];
  const matchedPhoto = findCuratedImageByName(record.canonical_name);
  const overview = record.overview?.trim() || null;
  const history = record.history?.trim() || null;
  const leadOverview = extractLeadSummary(overview, 220);

  const locationSummary = [record.city, record.region, record.country]
    .filter((v): v is string => Boolean(v && v.trim()))
    .join(', ');

  return {
    id: record.id,
    name: record.canonical_name,
    alternateNames: normalizeAlternateNames(record.alternate_names),
    city: record.city?.trim() || null,
    state: record.region?.trim() || null,
    country: record.country?.trim() || null,
    regionLabel: record.region?.trim() || null,
    latitude: typeof record.latitude === 'number' ? record.latitude : null,
    longitude: typeof record.longitude === 'number' ? record.longitude : null,
    commissionedBy: record.commissioned_by?.trim() || null,
    mainArchitect: record.main_architect?.trim() || null,
    tagline:
      leadOverview ||
      (locationSummary
        ? `Heritage structure located in ${locationSummary}.`
        : 'Identified heritage monument record.'),
    image: options?.previewImageUrl || matchedPhoto || null,
    supportingImage: matchedPhoto || null,
    confidence: null,
    verificationStatus: record.verification_status || 'unreviewed',
    sourceType: options?.sourceType ?? null,
    identificationStatus: options?.identificationStatus ?? null,
    createdAt: record.created_at ?? null,
    updatedAt: record.updated_at ?? null,
    overview,
    history,
    architecture: record.architecture?.trim() || null,
    culturalSignificance: record.cultural_significance?.trim() || null,
    audioSummary: buildNarrationScript({
      name: record.canonical_name,
      city: record.city,
      state: record.region,
      country: record.country,
      overview,
      history,
    }),
    timeline: normalizeTimeline(record.timeline),
    sources: normalizeSources(combinedSources),
  };
}

function classifyBackendError(
  status: number,
  payload?: Partial<BackendApiError> | null
): ApiClientError {
  const message = payload?.message || 'Request failed';
  const detail = payload?.error || message;
  const lowerMessage = message.toLowerCase();

  if (status === 422) {
    if (lowerMessage.includes('no heritage monument')) {
      return new ApiClientError('not_monument', message, detail, status);
    }
    return new ApiClientError('uncertain', message, detail, status);
  }

  if (status === 400 || status === 413) {
    return new ApiClientError('validation', message, detail, status);
  }

  if (status === 404) {
    return new ApiClientError('not_found', message, detail, status);
  }

  if (status === 504) {
    return new ApiClientError('timeout', message, detail, status);
  }

  return new ApiClientError('server', message, detail, status);
}

async function fetchJsonWithTimeout<T>(
  path: string,
  init: RequestInit,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  const externalSignal = init.signal;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
    });

    let json: unknown = null;
    try {
      json = await response.json();
    } catch {
      throw new ApiClientError(
        'server',
        'Invalid response from server',
        'The backend returned an unexpected non-JSON response.',
        response.status
      );
    }

    if (!response.ok) {
      const errorBody =
        json && typeof json === 'object' ? (json as Partial<BackendApiError>) : null;
      throw classifyBackendError(response.status, errorBody);
    }

    const successBody = json as Partial<BackendApiSuccess<T>>;
    if (!successBody || successBody.success !== true || successBody.data === undefined) {
      throw new ApiClientError(
        'server',
        'Unexpected server response',
        'The backend response did not include the expected data payload.',
        response.status
      );
    }

    return successBody.data;
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }

    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiClientError(
        'timeout',
        'Identification request timed out',
        'The server took too long to respond. Please check your connection and try again.'
      );
    }

    throw new ApiClientError(
      'network',
      'Unable to connect to the server',
      'Could not reach the HeritEase backend server. Make sure it is running on http://localhost:5000.'
    );
  } finally {
    window.clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export interface IdentifyMonumentParams {
  file: File;
  language?: string;
  locationHint?: string;
  signal?: AbortSignal;
}

export const heritEaseApi = {
  /**
   * Sends an image file to POST /api/monuments/identify as multipart/form-data.
   * Note: Content-Type is intentionally omitted so the browser sets the multipart boundary.
   */
  async identifyMonument(params: IdentifyMonumentParams): Promise<{
    monument: Monument;
    sourceType: string | null;
    status: string;
  }> {
    const formData = new FormData();
    formData.append('image', params.file);

    if (params.language?.trim()) {
      formData.append('language', params.language.trim());
    }
    if (params.locationHint?.trim()) {
      formData.append('locationHint', params.locationHint.trim());
    }

    const data = await fetchJsonWithTimeout<IdentifyApiData>(
      '/monuments/identify',
      {
        method: 'POST',
        body: formData,
        signal: params.signal,
      },
      IDENTIFY_TIMEOUT_MS
    );

    if (data.status === 'uncertain') {
      throw new ApiClientError(
        'uncertain',
        'No reliable identification',
        'The monument could not be identified confidently from this photograph.'
      );
    }

    if (data.status === 'not_monument') {
      throw new ApiClientError(
        'not_monument',
        'Monument not recognized',
        'The uploaded image does not appear to show a heritage monument or structure.'
      );
    }

    if (data.status !== 'identified' || !data.monument) {
      throw new ApiClientError(
        'server',
        'Unable to identify monument',
        'The backend did not return valid monument details.'
      );
    }

    const monument = mapBackendMonument(data.monument, {
      sources: data.sources,
      sourceType: data.source_type,
      identificationStatus: data.status,
    });

    return {
      monument,
      sourceType: data.source_type,
      status: data.status,
    };
  },

  /**
   * Searches stored monuments via GET /api/monuments/search?q=...
   */
  async searchMonuments(
    query: string,
    limit = 20,
    offset = 0
  ): Promise<{ monuments: Monument[]; total: number }> {
    const searchParams = new URLSearchParams({
      q: query.trim(),
      limit: String(limit),
      offset: String(offset),
    });

    const data = await fetchJsonWithTimeout<SearchApiData>(
      `/monuments/search?${searchParams.toString()}`,
      { method: 'GET' },
      STANDARD_TIMEOUT_MS
    );

    return {
      monuments: data.monuments.map((record) => mapBackendMonument(record)),
      total: data.total,
    };
  },

  /**
   * Fetches a single monument and its sources via GET /api/monuments/:id
   */
  async getMonumentById(id: string): Promise<Monument> {
    const record = await fetchJsonWithTimeout<BackendMonumentRecord>(
      `/monuments/${encodeURIComponent(id)}`,
      { method: 'GET' },
      STANDARD_TIMEOUT_MS
    );

    return mapBackendMonument(record);
  },

  /**
   * Checks backend availability via GET /api/health
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, { method: 'GET' });
      return response.ok;
    } catch {
      return false;
    }
  },
};

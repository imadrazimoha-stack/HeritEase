import { executeQuery } from '../config/database';
import {
  MonumentRecord,
  MonumentSource,
  MonumentWithSources,
} from '../types/monument.types';

interface MonumentRow {
  id: string;
  canonical_name: string;
  alternate_names: unknown;
  city: string | null;
  region: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  commissioned_by: string | null;
  main_architect: string | null;
  overview: string | null;
  history: string | null;
  architecture: string | null;
  cultural_significance: string | null;
  timeline: unknown;
  verification_status: string | null;
  created_at: Date | string | null;
  updated_at: Date | string | null;
}

interface MonumentSourceRow {
  id: string;
  monument_id: string;
  source_title: string | null;
  source_url: string | null;
  publisher: string | null;
  accessed_at: Date | string | null;
  notes: string | null;
}

function toIsoStringOrNull(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function toArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mapMonumentRow(row: MonumentRow): MonumentRecord {
  return {
    id: row.id,
    canonical_name: row.canonical_name,
    alternate_names: toArray(row.alternate_names),
    city: row.city,
    region: row.region,
    country: row.country,
    latitude: row.latitude,
    longitude: row.longitude,
    commissioned_by: row.commissioned_by,
    main_architect: row.main_architect,
    overview: row.overview,
    history: row.history,
    architecture: row.architecture,
    cultural_significance: row.cultural_significance,
    timeline: toArray(row.timeline),
    verification_status: row.verification_status || 'unreviewed',
    created_at: toIsoStringOrNull(row.created_at),
    updated_at: toIsoStringOrNull(row.updated_at),
  };
}

function mapSourceRow(row: MonumentSourceRow): MonumentSource {
  return {
    id: row.id,
    monument_id: row.monument_id,
    source_title: row.source_title,
    source_url: row.source_url,
    publisher: row.publisher,
    accessed_at: toIsoStringOrNull(row.accessed_at),
    notes: row.notes,
  };
}

export interface SearchMonumentsResult {
  monuments: MonumentRecord[];
  total: number;
  limit: number;
  offset: number;
}

export const databaseService = {
  /**
   * Searches monuments by canonical name, alternate names, city, region, or country.
   * All inputs are passed as parameterized SQL values ($1, $2, ...).
   */
  async searchMonuments(
    searchTerm: string,
    limit: number,
    offset: number
  ): Promise<SearchMonumentsResult> {
    const pattern = `%${searchTerm}%`;
    const prefixPattern = `${searchTerm}%`;

    const countResult = await executeQuery<{ count: string }>(
      `
      SELECT COUNT(*)::text AS count
      FROM monuments
      WHERE canonical_name ILIKE $1
         OR alternate_names::text ILIKE $1
         OR COALESCE(city, '') ILIKE $1
         OR COALESCE(region, '') ILIKE $1
         OR COALESCE(country, '') ILIKE $1
      `,
      [pattern]
    );

    const total = Number.parseInt(countResult.rows[0]?.count ?? '0', 10);

    const rowsResult = await executeQuery<MonumentRow>(
      `
      SELECT
        id,
        canonical_name,
        alternate_names,
        city,
        region,
        country,
        latitude,
        longitude,
        commissioned_by,
        main_architect,
        overview,
        history,
        architecture,
        cultural_significance,
        timeline,
        verification_status,
        created_at,
        updated_at
      FROM monuments
      WHERE canonical_name ILIKE $1
         OR alternate_names::text ILIKE $1
         OR COALESCE(city, '') ILIKE $1
         OR COALESCE(region, '') ILIKE $1
         OR COALESCE(country, '') ILIKE $1
      ORDER BY
        CASE WHEN canonical_name ILIKE $2 THEN 0 ELSE 1 END,
        canonical_name ASC
      LIMIT $3 OFFSET $4
      `,
      [pattern, prefixPattern, limit, offset]
    );

    return {
      monuments: rowsResult.rows.map(mapMonumentRow),
      total,
      limit,
      offset,
    };
  },

  /**
   * Fetches a single monument by UUID along with its linked sources.
   */
  async getMonumentById(id: string): Promise<MonumentWithSources | null> {
    const monumentResult = await executeQuery<MonumentRow>(
      `
      SELECT
        id,
        canonical_name,
        alternate_names,
        city,
        region,
        country,
        latitude,
        longitude,
        commissioned_by,
        main_architect,
        overview,
        history,
        architecture,
        cultural_significance,
        timeline,
        verification_status,
        created_at,
        updated_at
      FROM monuments
      WHERE id = $1
      LIMIT 1
      `,
      [id]
    );

    const row = monumentResult.rows[0];
    if (!row) {
      return null;
    }

    const sourcesResult = await executeQuery<MonumentSourceRow>(
      `
      SELECT
        id,
        monument_id,
        source_title,
        source_url,
        publisher,
        accessed_at,
        notes
      FROM monument_sources
      WHERE monument_id = $1
      ORDER BY accessed_at DESC NULLS LAST
      `,
      [id]
    );

    return {
      ...mapMonumentRow(row),
      sources: sourcesResult.rows.map(mapSourceRow),
    };
  },
};

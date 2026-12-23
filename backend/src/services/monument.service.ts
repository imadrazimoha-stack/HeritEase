import { databaseService, SearchMonumentsResult } from './database.service';
import { n8nService } from './n8n.service';
import {
  IdentifyMonumentInput,
  MonumentWithSources,
  N8nIdentifyResponse,
} from '../types/monument.types';
import { AppError } from '../utils/apiResponse';

export const monumentService = {
  /**
   * Sends the uploaded image to n8n and enforces status handling rules.
   */
  async identifyMonument(input: IdentifyMonumentInput): Promise<N8nIdentifyResponse> {
    const result = await n8nService.sendImageToN8n(input);

    switch (result.status) {
      case 'identified':
        return result;

      case 'uncertain':
        throw new AppError(
          422,
          'Unable to identify the monument with certainty',
          result.message ||
            'The monument in the image could not be identified confidently. Try a clearer angle or provide a location hint.'
        );

      case 'not_monument':
        throw new AppError(
          422,
          'No heritage monument detected',
          result.message ||
            'The uploaded image does not appear to show a heritage monument or structure.'
        );

      case 'invalid_request':
        throw new AppError(
          400,
          'Invalid identification request',
          result.message || 'The identification workflow rejected the submitted request.'
        );

      case 'error':
      default:
        throw new AppError(
          502,
          'AI identification failure',
          result.message || 'The monument identification workflow reported an internal error.'
        );
    }
  },

  /**
   * Searches stored monuments in PostgreSQL/Supabase.
   */
  async searchMonuments(
    query: string,
    limit: number,
    offset: number
  ): Promise<SearchMonumentsResult> {
    return databaseService.searchMonuments(query, limit, offset);
  },

  /**
   * Retrieves a single monument by its UUID, throwing 404 if absent.
   */
  async getMonumentById(id: string): Promise<MonumentWithSources> {
    const monument = await databaseService.getMonumentById(id);
    if (!monument) {
      throw new AppError(
        404,
        'Monument not found',
        `No monument exists with ID "${id}".`
      );
    }
    return monument;
  },
};

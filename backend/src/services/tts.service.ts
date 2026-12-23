import axios from 'axios';
import { env, integrationStatus } from '../config/env';
import {
  MonumentRecord,
  MonumentSection,
  TtsGenerationResult,
} from '../types/monument.types';
import { AppError } from '../utils/apiResponse';
import { logger } from '../utils/logger';

const DEFAULT_ELEVENLABS_VOICE_ID = '21m00Tcm4TlvDq8ikWAM'; // Rachel (standard ElevenLabs public voice)
const DEFAULT_OPENAI_VOICE = 'alloy';
const DEFAULT_GOOGLE_VOICE = 'en-US-Standard-C';

/**
 * Builds narration text strictly from stored monument fields without inventing any facts.
 */
export function buildNarrationText(
  monument: MonumentRecord,
  section: MonumentSection = 'overview'
): string {
  const parts: string[] = [];

  const locationParts = [monument.city, monument.region, monument.country].filter(
    (val): val is string => Boolean(val && val.trim())
  );

  if (section === 'overview' || section === 'full') {
    const intro =
      locationParts.length > 0
        ? `${monument.canonical_name}, located in ${locationParts.join(', ')}.`
        : `${monument.canonical_name}.`;
    parts.push(intro);
  }

  const pushSection = (label: string | null, content: string | null | undefined) => {
    if (content && content.trim()) {
      parts.push(label ? `${label}: ${content.trim()}` : content.trim());
    }
  };

  if (section === 'overview') {
    pushSection(null, monument.overview);
  } else if (section === 'history') {
    pushSection('History', monument.history);
  } else if (section === 'architecture') {
    pushSection('Architecture', monument.architecture);
  } else if (section === 'cultural_significance') {
    pushSection('Cultural Significance', monument.cultural_significance);
  } else if (section === 'full') {
    pushSection(null, monument.overview);
    pushSection('History', monument.history);
    pushSection('Architecture', monument.architecture);
    pushSection('Cultural Significance', monument.cultural_significance);
  }

  const combined = parts.join(' ').trim();
  if (!combined) {
    throw new AppError(
      400,
      'No narration text available',
      `Monument "${monument.canonical_name}" does not have stored text for the "${section}" section.`
    );
  }

  // Keep payload within safe TTS character limits
  return combined.slice(0, 4000);
}

export const ttsService = {
  /**
   * Generates spoken audio using the configured TTS provider.
   * Never fakes audio if TTS credentials are missing.
   */
  async generateSpeech(
    text: string,
    language = 'en'
  ): Promise<TtsGenerationResult> {
    if (!integrationStatus.isTtsConfigured()) {
      throw new AppError(
        503,
        'Text-to-speech provider is not configured',
        'TTS_PROVIDER and TTS_API_KEY must be configured in your .env file before generating audio.'
      );
    }

    const cleanText = text.trim();
    if (!cleanText) {
      throw new AppError(
        400,
        'Invalid narration text',
        'Narration text cannot be empty.'
      );
    }

    const provider = env.ttsProvider;

    switch (provider) {
      case 'elevenlabs':
        return generateWithElevenLabs(cleanText, language);
      case 'openai':
        return generateWithOpenAI(cleanText, language);
      case 'google':
        return generateWithGoogleTts(cleanText, language);
      default:
        throw new AppError(
          400,
          'Unsupported TTS provider configured',
          `TTS_PROVIDER "${provider}" is not supported. Use one of: elevenlabs, openai, google.`
        );
    }
  },
};

async function generateWithElevenLabs(
  text: string,
  language: string
): Promise<TtsGenerationResult> {
  const voiceId = env.ttsVoiceId || DEFAULT_ELEVENLABS_VOICE_ID;
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`;

  try {
    const response = await axios.post<ArrayBuffer>(
      url,
      {
        text,
        model_id: 'eleven_multilingual_v2',
      },
      {
        headers: {
          'xi-api-key': env.ttsApiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        responseType: 'arraybuffer',
        timeout: 30000,
      }
    );

    return {
      provider: 'elevenlabs',
      language,
      contentType: 'audio/mpeg',
      audioBase64: Buffer.from(response.data).toString('base64'),
      characterCount: text.length,
    };
  } catch (err) {
    throw mapTtsError('elevenlabs', err);
  }
}

async function generateWithOpenAI(
  text: string,
  language: string
): Promise<TtsGenerationResult> {
  const voice = env.ttsVoiceId || DEFAULT_OPENAI_VOICE;

  try {
    const response = await axios.post<ArrayBuffer>(
      'https://api.openai.com/v1/audio/speech',
      {
        model: 'tts-1',
        input: text,
        voice,
        response_format: 'mp3',
      },
      {
        headers: {
          Authorization: `Bearer ${env.ttsApiKey}`,
          'Content-Type': 'application/json',
        },
        responseType: 'arraybuffer',
        timeout: 30000,
      }
    );

    return {
      provider: 'openai',
      language,
      contentType: 'audio/mpeg',
      audioBase64: Buffer.from(response.data).toString('base64'),
      characterCount: text.length,
    };
  } catch (err) {
    throw mapTtsError('openai', err);
  }
}

async function generateWithGoogleTts(
  text: string,
  language: string
): Promise<TtsGenerationResult> {
  const voiceName = env.ttsVoiceId || DEFAULT_GOOGLE_VOICE;
  const languageCode = language.includes('-') ? language : `${language}-US`;
  const url = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(
    env.ttsApiKey
  )}`;

  try {
    const response = await axios.post<{ audioContent?: string }>(
      url,
      {
        input: { text },
        voice: {
          languageCode,
          name: voiceName,
        },
        audioConfig: {
          audioEncoding: 'MP3',
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );

    const audioBase64 = response.data?.audioContent;
    if (!audioBase64) {
      throw new AppError(
        502,
        'TTS generation failed',
        'Google TTS provider returned an empty audio payload.'
      );
    }

    return {
      provider: 'google',
      language,
      contentType: 'audio/mpeg',
      audioBase64,
      characterCount: text.length,
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw mapTtsError('google', err);
  }
}

function mapTtsError(provider: string, err: unknown): AppError {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    logger.error('TTS provider request failed', { provider, status, code: err.code });

    if (status === 401 || status === 403) {
      return new AppError(
        502,
        'TTS authentication failed',
        `Authentication with TTS provider "${provider}" failed. Check your TTS_API_KEY.`
      );
    }
    if (status === 429) {
      return new AppError(
        429,
        'TTS rate limit exceeded',
        `The TTS provider "${provider}" rejected the request due to rate or quota limits.`
      );
    }
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      return new AppError(
        504,
        'TTS request timed out',
        `The TTS provider "${provider}" took too long to generate audio.`
      );
    }
  } else {
    logger.error('Unexpected TTS error', { provider });
  }

  return new AppError(
    502,
    'Text-to-speech generation failed',
    `Failed to generate audio narration from provider "${provider}".`
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';

interface AudioStoryPlayerProps {
  title: string;
  narrationText: string;
  variant?: 'button' | 'card';
}

type SpeechState = 'idle' | 'playing' | 'paused' | 'unsupported' | 'error';

function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function splitIntoChunks(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const sentences = cleaned.match(/[^.!?]+[.!?]*/g) || [cleaned];
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    if (current && current.length + trimmed.length + 1 > 220) {
      chunks.push(current);
      current = trimmed;
    } else {
      current = current ? `${current} ${trimmed}` : trimmed;
    }
  }
  if (current) {
    chunks.push(current);
  }
  return chunks;
}

/**
 * Browser-native Text-to-Speech player powered by window.speechSynthesis.
 * Provides Play, Pause, Resume, and Stop controls with zero external API keys.
 */
export const AudioStoryPlayer: React.FC<AudioStoryPlayerProps> = ({
  title,
  narrationText,
  variant = 'button',
}) => {
  const supported = isSpeechSynthesisSupported();
  const [speechState, setSpeechState] = useState<SpeechState>(
    supported ? 'idle' : 'unsupported'
  );
  const [chunkIndex, setChunkIndex] = useState(0);
  const [totalChunks, setTotalChunks] = useState(0);

  const cancelledRef = useRef(false);
  const chunksRef = useRef<string[]>([]);

  const stopPlayback = () => {
    cancelledRef.current = true;
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    setChunkIndex(0);
    setSpeechState(isSpeechSynthesisSupported() ? 'idle' : 'unsupported');
  };

  useEffect(() => {
    cancelledRef.current = true;
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    setChunkIndex(0);
    setTotalChunks(0);
    setSpeechState(isSpeechSynthesisSupported() ? 'idle' : 'unsupported');

    return () => {
      cancelledRef.current = true;
      if (isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
      }
    };
  }, [narrationText]);

  const speakChunkAt = (index: number) => {
    if (!isSpeechSynthesisSupported() || cancelledRef.current) return;

    const chunks = chunksRef.current;
    if (index >= chunks.length) {
      setChunkIndex(0);
      setSpeechState('idle');
      return;
    }

    setChunkIndex(index + 1);
    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = 'en-IN';
    utterance.rate = 0.96;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang === 'en-IN') ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onend = () => {
      if (!cancelledRef.current) {
        speakChunkAt(index + 1);
      }
    };

    utterance.onerror = (event) => {
      if (cancelledRef.current || event.error === 'interrupted' || event.error === 'canceled') {
        return;
      }
      setSpeechState('error');
    };

    window.speechSynthesis.speak(utterance);
  };

  const handlePlay = () => {
    if (!isSpeechSynthesisSupported()) {
      setSpeechState('unsupported');
      return;
    }

    const chunks = splitIntoChunks(narrationText);
    if (chunks.length === 0) return;

    window.speechSynthesis.cancel();
    cancelledRef.current = false;
    chunksRef.current = chunks;
    setTotalChunks(chunks.length);
    setSpeechState('playing');
    speakChunkAt(0);
  };

  const handlePause = () => {
    if (!isSpeechSynthesisSupported()) return;
    window.speechSynthesis.pause();
    setSpeechState('paused');
  };

  const handleResume = () => {
    if (!isSpeechSynthesisSupported()) return;
    window.speechSynthesis.resume();
    setSpeechState('playing');
  };

  const progressPct =
    totalChunks > 0 && speechState !== 'idle'
      ? Math.min(100, Math.round((chunkIndex / totalChunks) * 100))
      : 0;

  if (speechState === 'unsupported') {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream-light border border-cream-dark text-xs text-ink-muted">
        <Volume2 className="w-4 h-4 text-ink-muted/70" />
        <span>Audio narration is not supported in this browser.</span>
      </div>
    );
  }

  if (!narrationText.trim()) {
    return null;
  }

  if (variant === 'button') {
    return (
      <div className="inline-flex flex-wrap items-center gap-2">
        {speechState === 'idle' || speechState === 'error' ? (
          <button
            type="button"
            onClick={handlePlay}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border bg-white border-forest/25 text-ink hover:border-forest hover:bg-cream-light transition-all duration-200"
          >
            <Volume2 className="w-4 h-4 text-forest" />
            Listen to Story
          </button>
        ) : (
          <>
            {speechState === 'playing' ? (
              <button
                type="button"
                onClick={handlePause}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border bg-gold/15 border-gold text-forest transition-all duration-200"
              >
                <Pause className="w-4 h-4 text-forest" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResume}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border bg-gold/15 border-gold text-forest transition-all duration-200"
              >
                <Play className="w-4 h-4 text-forest" />
                Resume
              </button>
            )}

            <button
              type="button"
              onClick={stopPlayback}
              aria-label="Stop narration"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium border border-forest/20 bg-white text-ink hover:border-red-400 hover:text-red-700 transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
              Stop
            </button>
          </>
        )}

        {speechState === 'error' && (
          <span className="text-xs text-red-700">
            Audio playback unavailable on this device.
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm border border-gold/30 rounded-xl p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {speechState === 'playing' ? (
            <button
              type="button"
              onClick={handlePause}
              aria-label="Pause narration"
              className="w-10 h-10 rounded-full bg-forest hover:bg-forest-light text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Pause className="w-4 h-4" />
            </button>
          ) : speechState === 'paused' ? (
            <button
              type="button"
              onClick={handleResume}
              aria-label="Resume narration"
              className="w-10 h-10 rounded-full bg-forest hover:bg-forest-light text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Play className="w-4 h-4 ml-0.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePlay}
              aria-label="Play narration"
              className="w-10 h-10 rounded-full bg-forest hover:bg-forest-light text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Play className="w-4 h-4 ml-0.5" />
            </button>
          )}

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold">
              Audio Narration
            </p>
            <p className="text-sm font-medium text-forest truncate">{title}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(speechState === 'playing' || speechState === 'paused') && (
            <>
              <button
                type="button"
                onClick={speechState === 'playing' ? handlePause : handleResume}
                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-cream border border-cream-dark text-forest hover:border-gold transition-colors"
              >
                {speechState === 'playing' ? 'Pause' : 'Resume'}
              </button>
              <button
                type="button"
                onClick={stopPlayback}
                aria-label="Stop narration"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-cream border border-cream-dark text-ink hover:border-red-400 hover:text-red-700 transition-colors"
              >
                <Square className="w-3 h-3" />
                Stop
              </button>
            </>
          )}
        </div>
      </div>

      {speechState === 'error' && (
        <p className="mt-2 text-xs text-red-700">
          Could not start browser speech synthesis on this device.
        </p>
      )}

      <div className="mt-3 h-1.5 w-full rounded-full bg-cream-dark overflow-hidden">
        <div
          className="h-full bg-gold transition-all duration-300 rounded-full"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
};

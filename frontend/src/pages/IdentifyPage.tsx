import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  HelpCircle,
  ImageIcon,
  Loader2,
  MapPin,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { CreamSketchWatermark } from '../components/HeritageSvg';
import { MONUMENTS } from '../data/monuments';
import { ApiClientError, heritEaseApi } from '../services/api';
import { Monument } from '../types/monument';

const EXAMPLE_MONUMENTS = MONUMENTS.slice(0, 4); // Taj Mahal, Qutub Minar, Hampi, Mysore Palace

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const LOADING_STAGES = [
  'Uploading image...',
  'Identifying monument...',
  'Retrieving historical information...',
];

let activeUploadedBlobUrl: string | null = null;

function revokeActiveUploadedBlobUrl(): void {
  if (activeUploadedBlobUrl) {
    URL.revokeObjectURL(activeUploadedBlobUrl);
    activeUploadedBlobUrl = null;
  }
}

interface FeedbackBanner {
  kind: 'error' | 'uncertain' | 'not_monument';
  title: string;
  detail: string;
}

export const IdentifyPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const navigatedWithUrlRef = useRef(false);

  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedExample, setSelectedExample] = useState<Monument | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [selectedName, setSelectedName] = useState<string>('');
  const [locationHint, setLocationHint] = useState<string>('');
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStageIdx, setLoadingStageIdx] = useState(0);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (objectUrlRef.current && !navigatedWithUrlRef.current) {
        if (activeUploadedBlobUrl === objectUrlRef.current) {
          revokeActiveUploadedBlobUrl();
        } else {
          URL.revokeObjectURL(objectUrlRef.current);
        }
        objectUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isAnalyzing) {
      setLoadingStageIdx(0);
      return;
    }

    const stageTimer = window.setInterval(() => {
      setLoadingStageIdx((prev) =>
        prev < LOADING_STAGES.length - 1 ? prev + 1 : prev
      );
    }, 2200);

    return () => window.clearInterval(stageTimer);
  }, [isAnalyzing]);

  const clearSelection = () => {
    if (isAnalyzing) return;
    revokeActiveUploadedBlobUrl();
    objectUrlRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';

    setSelectedFile(null);
    setSelectedExample(null);
    setPreviewUrl('');
    setSelectedName('');
    setLocationHint('');
    setFeedback(null);
  };

  const handleFileSelection = (file: File) => {
    if (isAnalyzing) return;

    const mimeOk = ALLOWED_MIME_TYPES.has(file.type.toLowerCase());
    const extOk = ALLOWED_EXTENSIONS.test(file.name);

    if (!mimeOk && !extOk) {
      setFeedback({
        kind: 'error',
        title: 'Unsupported image format',
        detail:
          'Please select a valid JPG, JPEG, PNG, or WEBP photograph.',
      });
      return;
    }

    if (file.size === 0) {
      setFeedback({
        kind: 'error',
        title: 'Invalid image file',
        detail: 'The selected file is empty. Please choose a valid monument photo.',
      });
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setFeedback({
        kind: 'error',
        title: 'Image exceeds 10 MB limit',
        detail:
          'Maximum upload size is 10 MB. Please choose a smaller photograph.',
      });
      return;
    }

    setFeedback(null);
    revokeActiveUploadedBlobUrl();

    const nextUrl = URL.createObjectURL(file);
    activeUploadedBlobUrl = nextUrl;
    objectUrlRef.current = nextUrl;
    navigatedWithUrlRef.current = false;

    setSelectedFile(file);
    setSelectedExample(null);
    setPreviewUrl(nextUrl);
    setSelectedName(file.name);
  };

  const handleSelectExample = (monument: Monument) => {
    if (isAnalyzing || !monument.image) return;

    revokeActiveUploadedBlobUrl();
    objectUrlRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';

    setFeedback(null);
    setSelectedFile(null);
    setSelectedExample(monument);
    setPreviewUrl(monument.image);
    setSelectedName(`${monument.id}.jpg`);
  };

  const resolveSubmissionFile = async (): Promise<File> => {
    if (selectedFile) {
      return selectedFile;
    }

    if (selectedExample?.image) {
      const response = await fetch(selectedExample.image);
      if (!response.ok) {
        throw new Error('Unable to load the selected example image file.');
      }
      const blob = await response.blob();
      const mimeType = blob.type || 'image/jpeg';
      return new File([blob], `${selectedExample.id}.jpg`, { type: mimeType });
    }

    throw new Error('Please upload or capture a monument image first.');
  };

  const handleIdentify = async () => {
    if (!previewUrl || isAnalyzing) return;

    setFeedback(null);
    setIsAnalyzing(true);
    setLoadingStageIdx(0);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const fileToSend = await resolveSubmissionFile();

      const result = await heritEaseApi.identifyMonument({
        file: fileToSend,
        language: 'en',
        locationHint: locationHint.trim() || undefined,
        signal: controller.signal,
      });

      const monumentWithPreview: Monument = {
        ...result.monument,
        image: previewUrl || result.monument.image,
      };

      if (objectUrlRef.current) {
        navigatedWithUrlRef.current = true;
      }

      navigate('/result', {
        state: {
          monument: monumentWithPreview,
          previewUrl,
          fileName: selectedName || fileToSend.name,
          sourceType: result.sourceType,
          status: result.status,
          ownsObjectUrl: Boolean(objectUrlRef.current),
        },
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.kind === 'uncertain') {
          setFeedback({
            kind: 'uncertain',
            title: 'No reliable identification',
            detail: err.detail,
          });
        } else if (err.kind === 'not_monument') {
          setFeedback({
            kind: 'not_monument',
            title: 'Monument not recognized',
            detail: err.detail,
          });
        } else {
          setFeedback({
            kind: 'error',
            title: err.message,
            detail: err.detail,
          });
        }
      } else {
        setFeedback({
          kind: 'error',
          title: 'Unable to identify monument',
          detail:
            err instanceof Error
              ? err.message
              : 'An unexpected error occurred while identifying the image.',
        });
      }
    } finally {
      setIsAnalyzing(false);
      abortControllerRef.current = null;
    }
  };

  return (
    <Layout showCtaBanner>
      <section className="relative py-14 sm:py-20 bg-cream overflow-hidden min-h-[78vh]">
        <CreamSketchWatermark className="absolute top-4 left-1/2 -translate-x-1/2 w-[920px] max-w-none pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centered Editorial Heading */}
          <div className="text-center max-w-2xl mx-auto animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Visual Recognition
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-forest leading-[1.15] tracking-tight">
              Discover the Story Behind Your Photograph.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-ink-muted">
              Upload an image of a monument and let HeritEase help uncover its
              history.
            </p>
          </div>

          {/* Large Centered Upload Card */}
          <div className="mt-10 bg-white/85 backdrop-blur-sm rounded-3xl p-6 sm:p-10 shadow-card border border-cream-dark">
            {/* Hidden file upload input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelection(file);
              }}
              className="hidden"
            />

            {/* Hidden camera capture input for supported devices */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelection(file);
              }}
              className="hidden"
            />

            {!previewUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileSelection(file);
                }}
                className={`rounded-2xl border-2 border-dashed px-6 py-12 sm:py-16 text-center transition-all duration-200 ${
                  isDragging
                    ? 'border-forest bg-cream/60 scale-[1.01]'
                    : 'border-gold/75 bg-cream-light/85 hover:border-gold'
                }`}
              >
                <div className="w-16 h-16 rounded-full bg-cream border border-gold/40 flex items-center justify-center mx-auto text-forest shadow-sm">
                  <UploadCloud className="w-8 h-8" />
                </div>

                <p className="mt-5 font-serif text-xl sm:text-2xl font-medium text-forest">
                  Drag and drop your monument image here.
                </p>
                <p className="mt-2 text-xs sm:text-sm text-ink-muted">or</p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-gold hover:bg-gold-hover text-forest font-semibold text-sm sm:text-base shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                  >
                    Browse Image
                  </button>

                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-cream border border-forest/25 text-forest font-medium text-sm sm:text-base shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <Camera className="w-4 h-4" />
                    Take Photo
                  </button>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-xs text-ink-muted">
                  <span>Supported formats: JPG, JPEG, PNG and WEBP</span>
                  <span className="hidden sm:inline text-gold">&bull;</span>
                  <span>Maximum upload size: 10 MB</span>
                </div>
              </div>
            ) : (
              /* Image Preview & Action State */
              <div className="space-y-5 animate-fade-up">
                <div className="relative rounded-2xl overflow-hidden bg-cream-dark border border-cream-dark shadow-sm max-h-[420px]">
                  <img
                    src={previewUrl}
                    alt={selectedName || 'Selected monument photograph'}
                    className="w-full h-72 sm:h-96 object-cover"
                  />

                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-forest-dark/65 backdrop-blur-xs flex flex-col items-center justify-center text-white p-6 text-center">
                      <Loader2 className="w-9 h-9 animate-spin text-gold-light" />
                      <p className="mt-3 font-serif text-xl font-medium">
                        {LOADING_STAGES[loadingStageIdx]}
                      </p>
                      <p className="mt-1 text-xs text-cream/85">
                        Analyzing structure and retrieving verified records
                      </p>
                    </div>
                  )}
                </div>

                {/* Optional location hint input */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="relative flex-1">
                    <MapPin className="w-4 h-4 text-gold absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={locationHint}
                      onChange={(e) => setLocationHint(e.target.value)}
                      disabled={isAnalyzing}
                      maxLength={200}
                      placeholder="Optional location hint (e.g., Agra, India)"
                      aria-label="Optional location hint"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-light text-sm text-ink placeholder:text-ink-muted/70 border border-cream-dark focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <div className="flex items-center gap-2.5 text-sm text-ink min-w-0">
                    <ImageIcon className="w-4 h-4 text-gold shrink-0" />
                    <span className="font-medium truncate">{selectedName}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={clearSelection}
                      disabled={isAnalyzing}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-forest/20 text-ink hover:border-red-400 hover:text-red-700 disabled:opacity-50 text-sm font-medium transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove Image
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleIdentify()}
                      disabled={isAnalyzing}
                      className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-forest hover:bg-forest-light disabled:opacity-70 text-white font-semibold text-sm sm:text-base shadow-md transition-all duration-200 hover:-translate-y-0.5"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          {LOADING_STAGES[loadingStageIdx]}
                        </>
                      ) : (
                        <>
                          Identify Monument
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Error / Uncertain / Not-Monument Feedback */}
            {feedback && (
              <div
                role="alert"
                className={`mt-5 rounded-2xl p-4 sm:p-5 border flex items-start gap-3.5 ${
                  feedback.kind === 'uncertain' || feedback.kind === 'not_monument'
                    ? 'bg-gold/10 border-gold/50 text-forest'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {feedback.kind === 'uncertain' || feedback.kind === 'not_monument' ? (
                  <HelpCircle className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="text-sm">
                  <p className="font-semibold">{feedback.title}</p>
                  <p className="mt-1 opacity-90 leading-relaxed">{feedback.detail}</p>
                </div>
              </div>
            )}
          </div>

          {/* Example Monuments Section */}
          <div className="mt-14">
            <div className="text-center mb-7">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest">
                Not sure where to start? Try an example.
              </h2>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {EXAMPLE_MONUMENTS.map((monument) => {
                const isSelected = selectedExample?.id === monument.id;
                return (
                  <button
                    key={monument.id}
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => handleSelectExample(monument)}
                    className={`group text-left bg-white rounded-2xl overflow-hidden shadow-soft border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg disabled:opacity-60 ${
                      isSelected
                        ? 'border-gold ring-2 ring-gold/40'
                        : 'border-cream-dark/70'
                    }`}
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-cream-dark">
                      {monument.image && (
                        <img
                          src={monument.image}
                          alt={monument.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <div className="p-3.5">
                      <p className="font-serif text-base font-semibold text-forest truncate">
                        {monument.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted truncate">
                        <MapPin className="w-3 h-3 text-gold shrink-0" />
                        <span>
                          {monument.city}, {monument.state}
                        </span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

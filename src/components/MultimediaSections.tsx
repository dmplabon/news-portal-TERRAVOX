import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Headphones,
  Pause,
  Play,
  Volume2,
  X,
} from 'lucide-react';
import type {
  Article,
  Language,
  PhotoStory,
  PodcastEpisode,
  VideoDispatch,
} from '../types/news';
import { TRANSLATIONS } from '../data/i18n';
import { EditorialMedia } from './EditorialMedia';

interface MultimediaSectionsProps {
  videos: VideoDispatch[];
  opinionArticles: Article[];
  podcasts: PodcastEpisode[];
  photos: PhotoStory[];
  language: Language;
  onSelectArticle: (article: Article) => void;
}

export const MultimediaSections: React.FC<MultimediaSectionsProps> = ({
  videos,
  opinionArticles,
  podcasts,
  photos,
  language,
  onSelectArticle,
}) => {
  const t = TRANSLATIONS[language];
  const [activeVideo, setActiveVideo] = useState<VideoDispatch>(videos[0]);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const [activePodcastId, setActivePodcastId] = useState<string | null>(null);
  const [podcastProgress, setPodcastProgress] = useState<Record<string, number>>({});

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!activePodcastId) return;
    const timer = window.setInterval(() => {
      setPodcastProgress((prev) => {
        const curr = prev[activePodcastId] ?? 0;
        const next = curr >= 100 ? 0 : curr + 1.5;
        return { ...prev, [activePodcastId]: next };
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, [activePodcastId]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight')
        setLightboxIndex((i) => (i === null ? 0 : (i + 1) % photos.length));
      if (e.key === 'ArrowLeft')
        setLightboxIndex((i) => (i === null ? 0 : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, photos.length]);

  return (
    <>
      {/* 7. Video Section */}
      <section
        id="section-video"
        aria-labelledby="video-heading"
        className="bg-[#0B1220] text-[#F7F5F0] py-14 sm:py-16"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-8 pb-4 border-b border-[#F7F5F0]/10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#FF4B2B] font-semibold mb-1.5">
                Field Reporting
              </p>
              <h2 id="video-heading" className="font-editorial text-2xl sm:text-3xl font-semibold">
                {t.videoDispatches}
              </h2>
            </div>
            <span className="text-xs text-[#94A3B8] font-mono-tabular">
              {videos.length} Dispatches
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8">
            <div className="lg:col-span-8 relative rounded-lg overflow-hidden border border-[#F7F5F0]/15 bg-[#070C16]">
              <div className="relative aspect-video">
                <img
                  src={activeVideo.imageSrc}
                  alt={activeVideo.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/30 to-transparent" />
                <button
                  type="button"
                  onClick={() => setIsVideoPlaying((p) => !p)}
                  aria-label={isVideoPlaying ? 'Pause video dispatch' : 'Play video dispatch'}
                  className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-[#FF4B2B] hover:bg-[#E03B1D] text-white flex items-center justify-center shadow-2xl transition-transform hover:scale-105 cursor-pointer"
                >
                  {isVideoPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-0.5" />
                  )}
                </button>
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                  <div>
                    <div className="text-xs text-[#14B8A6] font-medium mb-1">
                      {activeVideo.category} · {activeVideo.region} · {activeVideo.duration}
                    </div>
                    <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-white">
                      {activeVideo.title}
                    </h3>
                  </div>
                </div>
              </div>
              {isVideoPlaying && (
                <div className="px-5 py-3 bg-[#111A2E] border-t border-[#F7F5F0]/10 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2 text-[#14B8A6]">
                    <Volume2 className="w-4 h-4" />
                    <span>Playing field briefing by {activeVideo.correspondent}</span>
                  </div>
                  <span className="font-mono-tabular text-[#94A3B8]">{activeVideo.duration}</span>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 bg-[#111A2E] border border-[#F7F5F0]/10 rounded-lg p-5 space-y-4">
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#94A3B8] font-semibold">
                Dispatch Notes & Transcript
              </div>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">{activeVideo.summary}</p>
              <div className="text-xs text-[#94A3B8]">
                Correspondent: <strong className="text-white">{activeVideo.correspondent}</strong>
              </div>
              <div className="pt-3 border-t border-[#F7F5F0]/10 space-y-2.5">
                {activeVideo.transcript.map((line, i) => (
                  <p key={i} className="text-xs text-[#CBD5E1]/90 leading-relaxed">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* Horizontal Video Carousel */}
          <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
            {videos.map((v) => {
              const selected = v.id === activeVideo.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setActiveVideo(v);
                    setIsVideoPlaying(true);
                  }}
                  className={`w-64 sm:w-72 shrink-0 text-left rounded-lg overflow-hidden border transition-all cursor-pointer group ${
                    selected
                      ? 'border-[#FF4B2B] bg-[#111A2E]'
                      : 'border-[#F7F5F0]/10 bg-[#111A2E]/60 hover:border-[#F7F5F0]/30'
                  }`}
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={v.imageSrc}
                      alt={v.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-[#0B1220]/85 font-mono-tabular text-[11px] text-white">
                      {v.duration}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <div className="text-[11px] text-[#14B8A6] mb-1">
                      {v.category} · {v.publishedLabel}
                    </div>
                    <h4 className="font-editorial text-sm font-medium text-white line-clamp-2 group-hover:text-[#FF4B2B] transition-colors">
                      {v.title}
                    </h4>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Opinion and Analysis */}
      <section
        aria-labelledby="opinion-heading"
        className="max-w-[1380px] mx-auto px-4 sm:px-6 py-14 sm:py-16 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10"
      >
        <div className="flex items-end justify-between gap-4 mb-8 pb-4 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#FF4B2B] font-semibold mb-1.5">
              Commentary & Synthesis
            </p>
            <h2
              id="opinion-heading"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]"
            >
              {t.opinionAnalysis}
            </h2>
          </div>
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Clearly separated from news reporting
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {opinionArticles.slice(0, 3).map((article) => (
            <article
              key={article.id}
              className="rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF4B2B] mb-3">
                  <span>{article.contentType}</span>
                  <span aria-hidden="true" className="text-[#0B1220]/20 dark:text-[#F7F5F0]/20">
                    ·
                  </span>
                  <span className="text-[#64748B] dark:text-[#94A3B8] font-normal normal-case tracking-normal">
                    {article.readTimeMinutes} min read
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectArticle(article)}
                  className="text-left group cursor-pointer"
                >
                  <h3 className="font-editorial text-xl font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors leading-snug mb-3">
                    “{article.title}”
                  </h3>
                </button>
                <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed mb-6">
                  {article.standfirst}
                </p>
              </div>

              <div className="pt-4 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10 flex items-center gap-3">
                {article.authorAvatar ? (
                  <img
                    src={article.authorAvatar}
                    alt={article.author}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-11 h-11 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#0B1220] dark:bg-[#17233B] text-[#F7F5F0] flex items-center justify-center font-editorial font-bold text-sm shrink-0">
                    {article.author
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#0B1220] dark:text-[#F7F5F0] truncate">
                    {article.author}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                    {article.authorRole}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 9. Podcasts */}
      <section
        id="section-podcasts"
        aria-labelledby="podcasts-heading"
        className="max-w-[1380px] mx-auto px-4 sm:px-6 py-14 sm:py-16 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10"
      >
        <div className="flex items-end justify-between gap-4 mb-8 pb-4 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#14B8A6] font-semibold mb-1.5">
              Audio Journalism
            </p>
            <h2
              id="podcasts-heading"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]"
            >
              {t.podcasts}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <Headphones className="w-4 h-4 text-[#14B8A6]" />
            <span>Listen on TERRAVOX Audio</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {podcasts.map((ep) => {
            const isPlaying = activePodcastId === ep.id;
            const pct = podcastProgress[ep.id] ?? 0;
            return (
              <div
                key={ep.id}
                className="rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-xs text-[#14B8A6] font-semibold mb-1">
                      {ep.show} · {ep.episodeNumber} · {ep.publishedLabel}
                    </div>
                    <h3 className="font-editorial text-lg font-semibold text-[#0B1220] dark:text-[#F7F5F0] leading-snug">
                      {ep.title}
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1.5 leading-relaxed">
                      {ep.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePodcastId(isPlaying ? null : ep.id)}
                    aria-label={isPlaying ? `Pause ${ep.title}` : `Play ${ep.title}`}
                    className={`w-11 h-11 rounded-full shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
                      isPlaying
                        ? 'bg-[#FF4B2B] text-white'
                        : 'bg-[#0B1220] dark:bg-[#F7F5F0] text-white dark:text-[#0B1220] hover:bg-[#FF4B2B] dark:hover:bg-[#FF4B2B] dark:hover:text-white'
                    }`}
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                </div>

                <div>
                  <div className="h-1.5 w-full rounded-full bg-[#0B1220]/10 dark:bg-[#F7F5F0]/10 overflow-hidden mb-2">
                    <div
                      className="h-full bg-[#14B8A6] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                    <span>Host: {ep.host}</span>
                    <span className="font-mono-tabular">
                      {isPlaying ? 'Playing · ' : ''}
                      {ep.duration}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. In Pictures Gallery + Lightbox */}
      <section
        aria-labelledby="pictures-heading"
        className="max-w-[1380px] mx-auto px-4 sm:px-6 py-14 sm:py-16"
      >
        <div className="flex items-end justify-between gap-4 mb-8 pb-4 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#FF4B2B] font-semibold mb-1.5">
              Photojournalism
            </p>
            <h2
              id="pictures-heading"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]"
            >
              {t.inPictures}
            </h2>
          </div>
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Click any frame to open gallery lightbox
          </span>
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIndex(index)}
              className="break-inside-avoid w-full text-left group relative rounded-lg overflow-hidden border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] cursor-pointer block"
            >
              <div className="relative overflow-hidden">
                <EditorialMedia
                  media={{
                    type: photo.imageSrc ? 'photo' : 'plate',
                    src: photo.imageSrc,
                    plateTheme: photo.plateTheme,
                    caption: photo.caption,
                    credit: photo.photographer,
                    alt: photo.title,
                  }}
                  aspectClass={
                    photo.aspect === 'tall'
                      ? 'aspect-[3/4]'
                      : photo.aspect === 'square'
                      ? 'aspect-square'
                      : 'aspect-[16/10]'
                  }
                />
                <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#0B1220]/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="p-4">
                <div className="text-[11px] uppercase tracking-wider text-[#14B8A6] font-medium mb-1">
                  {photo.location}
                </div>
                <h3 className="font-editorial text-base font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                  {photo.title}
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1 line-clamp-2">
                  {photo.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photojournalism Lightbox"
          className="fixed inset-0 z-50 bg-[#0B1220]/95 text-[#F7F5F0] flex flex-col justify-between p-4 sm:p-8"
        >
          <div className="flex items-center justify-between">
            <div className="text-xs font-mono-tabular text-[#94A3B8]">
              {lightboxIndex + 1} / {photos.length} · {photos[lightboxIndex].location}
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close photo lightbox"
              className="p-2 rounded-full bg-[#111A2E] hover:bg-[#FF4B2B] text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="max-w-5xl w-full mx-auto my-auto flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((i) => (i === null ? 0 : (i - 1 + photos.length) % photos.length))
              }
              aria-label="Previous photograph"
              className="p-2.5 rounded-full bg-[#111A2E] hover:bg-[#FF4B2B] text-white transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex-1 text-center">
              <img
                src={photos[lightboxIndex].imageSrc}
                alt={photos[lightboxIndex].title}
                referrerPolicy="no-referrer"
                className="max-h-[68vh] mx-auto rounded-lg object-contain"
              />
              <h3 className="font-editorial text-xl font-semibold mt-4">
                {photos[lightboxIndex].title}
              </h3>
              <p className="text-sm text-[#CBD5E1] mt-1 max-w-2xl mx-auto">
                {photos[lightboxIndex].caption} —{' '}
                <span className="italic text-[#94A3B8]">
                  Photo: {photos[lightboxIndex].photographer}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setLightboxIndex((i) => (i === null ? 0 : (i + 1) % photos.length))
              }
              aria-label="Next photograph"
              className="p-2.5 rounded-full bg-[#111A2E] hover:bg-[#FF4B2B] text-white transition-colors cursor-pointer shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <div />
        </div>
      )}
    </>
  );
};

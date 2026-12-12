import React from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { Article, Language, Region } from '../types/news';
import { REGION_LIST, TRANSLATIONS } from '../data/i18n';

interface WorldMapSectionProps {
  articles: Article[];
  selectedRegion: Region;
  language: Language;
  onSelectRegion: (region: Region) => void;
  onSelectArticle: (article: Article) => void;
  onExploreRegionPage: (region: Region) => void;
}

const REGION_HOTSPOTS: Array<{
  region: Region;
  x: number;
  y: number;
  hub: string;
  coords: string;
}> = [
  { region: 'Americas', x: 220, y: 165, hub: 'New York · São Paulo', coords: '40.7°N 74.0°W' },
  { region: 'Europe', x: 485, y: 118, hub: 'Geneva · London · Brussels', coords: '46.2°N 6.1°E' },
  { region: 'Middle East', x: 568, y: 174, hub: 'Dubai · Cairo', coords: '25.2°N 55.2°E' },
  { region: 'Africa', x: 515, y: 245, hub: 'Nairobi · Lagos', coords: '1.2°S 36.8°E' },
  { region: 'Asia', x: 705, y: 168, hub: 'Dhaka · Tokyo · Singapore', coords: '23.8°N 90.4°E' },
  { region: 'Oceania', x: 815, y: 298, hub: 'Sydney · Suva', coords: '33.8°S 151.2°E' },
];

export const WorldMapSection: React.FC<WorldMapSectionProps> = ({
  articles,
  selectedRegion,
  language,
  onSelectRegion,
  onSelectArticle,
  onExploreRegionPage,
}) => {
  const t = TRANSLATIONS[language];
  const regionalStories = articles.filter((a) => a.region === selectedRegion).slice(0, 4);
  const activeHotspot = REGION_HOTSPOTS.find((h) => h.region === selectedRegion) ?? REGION_HOTSPOTS[0];

  return (
    <section
      aria-labelledby="world-map-heading"
      className="bg-[#0B1220] text-[#F7F5F0] py-14 sm:py-16 border-y border-[#F7F5F0]/10"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#14B8A6] font-semibold mb-2">
              Six International Bureaus
            </p>
            <h2
              id="world-map-heading"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F7F5F0]"
            >
              {t.worldMapTitle}
            </h2>
            <p className="text-sm text-[#94A3B8] mt-1.5 max-w-2xl">
              {t.worldMapSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter stories by region">
            {REGION_LIST.map((region) => {
              const active = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectRegion(region)}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#FF4B2B] text-white'
                      : 'bg-[#111A2E] text-[#CBD5E1] hover:text-white border border-[#F7F5F0]/10'
                  }`}
                >
                  {t.regions[region]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Stylized Dark World Map */}
          <div className="lg:col-span-7 relative rounded-lg bg-[#070C16] border border-[#F7F5F0]/10 overflow-hidden p-4 sm:p-6 flex flex-col justify-between min-h-[340px]">
            <svg
              viewBox="0 0 960 400"
              className="w-full h-auto"
              role="img"
              aria-label="Interactive global dispatch map with selectable regional bureaus"
            >
              {/* Meridian & Latitude Grid */}
              <g stroke="rgba(247,245,240,0.06)" strokeWidth="1">
                <line x1="0" y1="100" x2="960" y2="100" />
                <line x1="0" y1="200" x2="960" y2="200" />
                <line x1="0" y1="300" x2="960" y2="300" />
                <line x1="160" y1="0" x2="160" y2="400" />
                <line x1="320" y1="0" x2="320" y2="400" />
                <line x1="480" y1="0" x2="480" y2="400" />
                <line x1="640" y1="0" x2="640" y2="400" />
                <line x1="800" y1="0" x2="800" y2="400" />
              </g>

              {/* Stylized Continental Landmasses */}
              <g fill="#162238" stroke="#253657" strokeWidth="1.2">
                {/* North & Central America */}
                <path d="M90,72 L245,58 L300,104 L265,155 L218,185 L195,205 L162,190 L132,148 L95,122 Z" />
                {/* South America */}
                <path d="M218,215 L286,225 L322,272 L288,348 L244,370 L225,305 Z" />
                {/* Europe */}
                <path d="M430,72 L535,64 L558,118 L518,142 L448,146 L422,115 Z" />
                {/* Africa */}
                <path d="M438,162 L538,158 L576,204 L552,295 L502,334 L465,284 L436,216 Z" />
                {/* Middle East */}
                <path d="M542,144 L610,148 L620,194 L568,204 L544,174 Z" />
                {/* Asia */}
                <path d="M565,68 L790,62 L854,118 L816,188 L735,214 L648,205 L610,148 Z" />
                {/* Maritime SE Asia / Archipelago */}
                <path d="M720,224 L782,226 L792,248 L734,248 Z" />
                {/* Oceania */}
                <path d="M754,268 L858,266 L874,328 L792,338 L752,306 Z" />
              </g>

              {/* Subtle connection arcs from selected region */}
              {REGION_HOTSPOTS.filter((h) => h.region !== selectedRegion).map((h) => (
                <path
                  key={`arc-${h.region}`}
                  d={`M ${activeHotspot.x} ${activeHotspot.y} Q ${(activeHotspot.x + h.x) / 2} ${
                    Math.min(activeHotspot.y, h.y) - 42
                  } ${h.x} ${h.y}`}
                  fill="none"
                  stroke="rgba(20, 184, 166, 0.22)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              ))}

              {/* Interactive Region Hotspots */}
              {REGION_HOTSPOTS.map((spot) => {
                const isSelected = spot.region === selectedRegion;
                return (
                  <g
                    key={spot.region}
                    onClick={() => onSelectRegion(spot.region)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${spot.region} bureau (${spot.hub})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectRegion(spot.region);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle
                      cx={spot.x}
                      cy={spot.y}
                      r={isSelected ? 22 : 14}
                      fill={isSelected ? 'rgba(255, 75, 43, 0.22)' : 'rgba(20, 184, 166, 0.14)'}
                      className={isSelected ? 'animate-pulse' : ''}
                    />
                    <circle
                      cx={spot.x}
                      cy={spot.y}
                      r={isSelected ? 7 : 5}
                      fill={isSelected ? '#FF4B2B' : '#14B8A6'}
                      stroke="#070C16"
                      strokeWidth="2"
                    />
                    <text
                      x={spot.x}
                      y={spot.y - 16}
                      textAnchor="middle"
                      fill={isSelected ? '#F7F5F0' : '#94A3B8'}
                      fontSize="11"
                      fontWeight={isSelected ? '700' : '500'}
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {spot.region}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-4 pt-4 border-t border-[#F7F5F0]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#CBD5E1]">
                <MapPin className="w-3.5 h-3.5 text-[#FF4B2B]" />
                <span className="font-semibold text-white">{activeHotspot.region} Desk</span>
                <span aria-hidden="true">·</span>
                <span>{activeHotspot.hub}</span>
              </div>
              <span className="font-mono-tabular text-[#14B8A6]">{activeHotspot.coords}</span>
            </div>
          </div>

          {/* Filtered Regional Dispatches Panel */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#111A2E] border border-[#F7F5F0]/10 rounded-lg p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#F7F5F0]/10 mb-4">
                <h3 className="font-editorial text-xl font-semibold text-white">
                  {t.regions[selectedRegion]} Dispatches
                </h3>
                <button
                  type="button"
                  onClick={() => onExploreRegionPage(selectedRegion)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#14B8A6] hover:text-white transition-colors cursor-pointer"
                >
                  <span>Full Archive</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="divide-y divide-[#F7F5F0]/10">
                {regionalStories.map((story) => (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => onSelectArticle(story)}
                    className="w-full py-3.5 text-left group cursor-pointer block"
                  >
                    <div className="flex items-center gap-2 text-xs text-[#94A3B8] mb-1">
                      <span className="text-[#FF4B2B] font-medium">{story.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.publishedLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.readTimeMinutes} min</span>
                    </div>
                    <h4 className="font-editorial text-base font-medium text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors line-clamp-2">
                      {story.title}
                    </h4>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#F7F5F0]/10 flex items-center justify-between text-xs text-[#94A3B8]">
              <span>Verified bureau filing</span>
              <span className="font-mono-tabular">
                {articles.filter((a) => a.region === selectedRegion).length} active reports
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

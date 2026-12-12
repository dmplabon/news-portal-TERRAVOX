import React, { useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';
import type { Language, MarketInstrument } from '../types/news';
import { TRANSLATIONS } from '../data/i18n';

interface LiveMarketsStripProps {
  instruments: MarketInstrument[];
  language: Language;
}

type GroupFilter = 'All' | MarketInstrument['group'];

export const LiveMarketsStrip: React.FC<LiveMarketsStripProps> = ({
  instruments,
  language,
}) => {
  const [group, setGroup] = useState<GroupFilter>('All');
  const t = TRANSLATIONS[language];

  const visible =
    group === 'All'
      ? instruments
      : instruments.filter((item) => item.group === group);

  const groups: GroupFilter[] = ['All', 'Indices', 'Currencies', 'Commodities', 'Crypto'];

  return (
    <section
      aria-labelledby="markets-heading"
      className="border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] py-10"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-[#14B8A6] font-semibold mb-1">
              Global Benchmarks
            </div>
            <h2
              id="markets-heading"
              className="font-editorial text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]"
            >
              {t.liveMarkets}
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Market category filter">
            {groups.map((g) => {
              const active = group === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroup(g)}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B1220] text-white dark:bg-[#F7F5F0] dark:text-[#0B1220]'
                      : 'bg-[#F7F5F0] dark:bg-[#0B1220] text-[#475569] dark:text-[#94A3B8] hover:text-[#0B1220] dark:hover:text-white'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visible.map((item) => {
            const up = item.change >= 0;
            const strokeColor = up ? '#14B8A6' : '#FF4B2B';
            return (
              <div
                key={item.id}
                className="rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#F7F5F0]/60 dark:bg-[#0B1220]/60 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    <span className="font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                      {item.symbol}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.group}</span>
                  </div>
                  <div className="font-mono-tabular text-lg font-semibold text-[#0B1220] dark:text-[#F7F5F0] mt-1">
                    {item.price}
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 text-xs font-mono-tabular font-medium mt-0.5 ${
                      up ? 'text-[#0F766E] dark:text-[#14B8A6]' : 'text-[#D9381E] dark:text-[#FF4B2B]'
                    }`}
                  >
                    {up ? (
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {up ? '+' : ''}
                      {item.changePercent.toFixed(2)}%
                    </span>
                  </div>
                </div>

                <div className="w-24 h-12 shrink-0" aria-hidden="true">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={item.sparkline}>
                      <YAxis domain={['dataMin', 'dataMax']} hide />
                      <Line
                        type="monotone"
                        dataKey="v"
                        stroke={strokeColor}
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useState } from 'react';
import { Bookmark, Check, Compass, Home, TrainFront, X } from 'lucide-react';
import { Residence } from '../types';

interface ResidenceModalProps {
  residence: Residence | null;
  isShortlisted: boolean;
  onClose: () => void;
  onToggleShortlist: (id: string) => void;
  onBookViewing: (residence: Residence) => void;
}

export const ResidenceModal: React.FC<ResidenceModalProps> = ({
  residence,
  isShortlisted,
  onClose,
  onToggleShortlist,
  onBookViewing,
}) => {
  const [mediaTab, setMediaTab] = useState<'photo' | 'floorplan'>('photo');
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setMediaTab('photo');
    setImageError(false);
  }, [residence?.id]);

  useEffect(() => {
    if (!residence) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [residence, onClose]);

  if (!residence) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141619]/60 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="residence-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white border border-[#E2E2DC] rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white border-b border-[#E2E2DC]">
          <div className="min-w-0">
            <p className="text-xs text-[#5A6065]">
              {residence.address} · {residence.district} {residence.postcode}
            </p>
            <h2
              id="residence-modal-title"
              className="font-serif text-2xl font-semibold text-[#141619] truncate"
            >
              {residence.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleShortlist(residence.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isShortlisted
                  ? 'bg-[#163A2E] text-white border-[#163A2E]'
                  : 'bg-white text-[#141619] border-[#D8D8D0] hover:border-[#141619]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              {isShortlisted ? 'Shortlisted' : 'Save Flat'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close residence details"
              className="p-2 text-[#5A6065] hover:text-[#141619] hover:bg-[#F3F3EF] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Media Switcher & Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E2E2DC]">
          <div className="lg:col-span-7 bg-[#F3F3EF] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#E2E2DC] bg-[#FAFAF8]">
              <div className="flex items-center gap-1 p-1 bg-[#ECECE8] rounded-lg">
                <button
                  type="button"
                  onClick={() => setMediaTab('photo')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mediaTab === 'photo'
                      ? 'bg-white text-[#141619] shadow-xs'
                      : 'text-[#5A6065] hover:text-[#141619]'
                  }`}
                >
                  Interior Photography
                </button>
                <button
                  type="button"
                  onClick={() => setMediaTab('floorplan')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mediaTab === 'floorplan'
                      ? 'bg-white text-[#141619] shadow-xs'
                      : 'text-[#5A6065] hover:text-[#141619]'
                  }`}
                >
                  Architectural Floor Plan
                </button>
              </div>
              <span className="text-xs font-mono tabular-nums text-[#5A6065]">
                {residence.sqft.toLocaleString()} sq ft
              </span>
            </div>

            {mediaTab === 'photo' ? (
              <div className="relative aspect-[4/3] w-full bg-[#E5E5DF] overflow-hidden">
                {imageError ? (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#5A6065] p-8 text-center">
                    <Home className="w-8 h-8 mb-2" />
                    <p className="font-serif text-xl text-[#141619]">{residence.title}</p>
                    <p className="text-xs mt-1">{residence.architecturalStyle}</p>
                  </div>
                ) : (
                  <img
                    src={residence.image}
                    alt={residence.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            ) : (
              <div className="aspect-[4/3] w-full bg-white p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-[#5A6065]">
                  <span>Measured Architectural Plan · {residence.floor}</span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Compass className="w-3.5 h-3.5 text-[#163A2E]" aria-hidden="true" />
                    Aspect: {residence.floorplan.orientation}
                  </span>
                </div>

                <svg
                  viewBox="0 0 420 320"
                  className="w-full max-h-[340px] my-auto"
                  role="img"
                  aria-label={`Architectural floorplan for ${residence.title}`}
                >
                  <rect
                    x="16"
                    y="16"
                    width="388"
                    height="288"
                    fill="#FAFAF8"
                    stroke="#141619"
                    strokeWidth="2.5"
                  />
                  {residence.floorplan.rooms.map((room) => (
                    <g key={room.name}>
                      <rect
                        x={room.x}
                        y={room.y}
                        width={room.width}
                        height={room.height}
                        fill={room.fill || '#FFFFFF'}
                        stroke="#141619"
                        strokeWidth="1.2"
                      />
                      <text
                        x={room.x + room.width / 2}
                        y={room.y + room.height / 2 - 4}
                        textAnchor="middle"
                        className="fill-[#141619] text-[9.5px] font-semibold"
                      >
                        {room.name}
                      </text>
                      <text
                        x={room.x + room.width / 2}
                        y={room.y + room.height / 2 + 10}
                        textAnchor="middle"
                        className="fill-[#5A6065] text-[8.5px]"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {room.dimensions}
                      </text>
                    </g>
                  ))}
                </svg>

                <div className="flex items-center justify-between text-xs text-[#5A6065] border-t border-[#E2E2DC] pt-3">
                  <span>Overall Envelope: {residence.floorplan.totalDimensions}</span>
                  <span>Ceiling Height: {residence.ceilingHeight}</span>
                </div>
              </div>
            )}
          </div>

          {/* Right Specification Column */}
          <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#E2E2DC]">
                <span className="font-serif text-3xl font-semibold text-[#141619] tabular-nums">
                  {residence.priceLabel}
                </span>
                <span className="text-xs font-medium text-[#163A2E]">{residence.tenure}</span>
              </div>

              <p className="text-sm font-medium text-[#141619] mt-4">{residence.headline}</p>
              <p className="text-sm text-[#5A6065] leading-relaxed mt-2">{residence.description}</p>

              {/* Specification Table */}
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-xs border-t border-b border-[#E2E2DC] py-4">
                <div>
                  <dt className="text-[#5A6065]">Configuration</dt>
                  <dd className="font-medium text-[#141619] mt-0.5 tabular-nums">
                    {residence.bedrooms} Bed · {residence.bathrooms} Bath
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5A6065]">Internal Area</dt>
                  <dd className="font-medium text-[#141619] mt-0.5 tabular-nums">
                    {residence.sqft.toLocaleString()} sq ft
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5A6065]">Ceiling Height</dt>
                  <dd className="font-medium text-[#141619] mt-0.5 tabular-nums">
                    {residence.ceilingHeight}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5A6065]">Service Charge</dt>
                  <dd className="font-medium text-[#141619] mt-0.5 tabular-nums">
                    {residence.serviceCharge}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5A6065]">Natural Aspect</dt>
                  <dd className="font-medium text-[#141619] mt-0.5">{residence.aspect}</dd>
                </div>
                <div>
                  <dt className="text-[#5A6065]">EPC Rating</dt>
                  <dd className="font-medium text-[#141619] mt-0.5">Grade {residence.epc}</dd>
                </div>
              </dl>

              {/* Key Architectural Highlights */}
              <ul className="mt-4 space-y-2">
                {residence.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-[#3A3F45]">
                    <Check className="w-3.5 h-3.5 text-[#163A2E] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#E2E2DC]">
              <p className="text-xs font-medium text-[#141619] mb-2">Nearest Underground Stations</p>
              <div className="space-y-1.5 mb-5">
                {residence.nearestStations.map((st) => (
                  <div
                    key={st.name}
                    className="flex items-center justify-between text-xs text-[#5A6065]"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[#141619]">
                      <TrainFront className="w-3.5 h-3.5 text-[#5A6065]" aria-hidden="true" />
                      {st.name}
                    </span>
                    <span className="tabular-nums">
                      {st.walkMinutes} min walk · {st.lines}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookViewing(residence);
                }}
                className="w-full py-3 px-5 bg-[#163A2E] hover:bg-[#0F2A21] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Schedule Private Viewing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

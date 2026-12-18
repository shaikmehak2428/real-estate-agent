import React, { useRef, useState } from 'react';
import {
  Compass,
  Expand,
  Home,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  TrainFront,
  Trees,
  X,
} from 'lucide-react';
import { MAP_STATIONS } from '../data/properties';
import { DistrictName, Residence } from '../types';

interface InteractiveCityMapProps {
  residences: Residence[];
  selectedId: string | null;
  hoveredId: string | null;
  activeDistrict: DistrictName | 'All';
  onSelectResidence: (id: string | null) => void;
  onHoverResidence: (id: string | null) => void;
  onInspectResidence: (residence: Residence) => void;
  onBookResidence: (residence: Residence) => void;
  onSelectDistrict: (district: DistrictName | 'All') => void;
}

const DISTRICT_ZONES: {
  name: DistrictName;
  x: number;
  y: number;
  w: number;
  h: number;
  labelX: number;
  labelY: number;
}[] = [
  { name: 'Marylebone', x: 100, y: 110, w: 205, h: 200, labelX: 185, labelY: 165 },
  { name: 'Fitzrovia', x: 315, y: 110, w: 155, h: 190, labelX: 392, labelY: 158 },
  { name: 'Bloomsbury', x: 480, y: 120, w: 175, h: 195, labelX: 565, labelY: 160 },
  { name: 'Soho', x: 315, y: 310, w: 155, h: 155, labelX: 392, labelY: 345 },
  { name: 'Covent Garden', x: 480, y: 365, w: 175, h: 165, labelX: 565, labelY: 410 },
  { name: 'Clerkenwell', x: 675, y: 165, w: 210, h: 215, labelX: 775, labelY: 212 },
];

export const InteractiveCityMap: React.FC<InteractiveCityMapProps> = ({
  residences,
  selectedId,
  hoveredId,
  activeDistrict,
  onSelectResidence,
  onHoverResidence,
  onInspectResidence,
  onBookResidence,
  onSelectDistrict,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const didDragRef = useRef(false);

  const [showTransit, setShowTransit] = useState(true);
  const [showParks, setShowParks] = useState(true);
  const [showDistricts, setShowDistricts] = useState(true);
  const [hoveredStation, setHoveredStation] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const selectedResidence = residences.find((r) => r.id === selectedId) || null;

  const clampPan = (nx: number, ny: number, targetZoom: number) => {
    const maxOffset = (targetZoom - 1) * 280 + 90;
    return {
      x: Math.max(-maxOffset, Math.min(maxOffset, nx)),
      y: Math.max(-maxOffset * 0.7, Math.min(maxOffset * 0.7, ny)),
    };
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(2.2, Number((prev + delta).toFixed(2))));
      setPan((currentPan) => clampPan(currentPan.x, currentPan.y, next));
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleFocusResidence = (residence: Residence) => {
    onSelectResidence(residence.id);
    const targetZoom = Math.max(zoom, 1.35);
    setZoom(targetZoom);
    // Shift map smoothly toward selected pin coordinates (center is 480, 300)
    const offsetX = (480 - residence.mapPosition.x) * 0.45 * targetZoom;
    const offsetY = (290 - residence.mapPosition.y) * 0.45 * targetZoom;
    setPan(clampPan(offsetX, offsetY, targetZoom));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    setIsDragging(true);
    didDragRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      didDragRef.current = true;
    }
    setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      dragStartRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  return (
    <div className="flex flex-col bg-white border border-[#E2E2DC] rounded-xl overflow-hidden">
      {/* Map Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#E2E2DC] bg-[#FAFAF8]">
        <div className="flex items-center gap-2 text-xs text-[#5A6065]">
          <Compass className="w-4 h-4 text-[#163A2E]" aria-hidden="true" />
          <span className="font-medium text-[#141619]">Central London District Map</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{residences.length} Residences Shown</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowDistricts((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showDistricts
                ? 'bg-[#163A2E] text-white border-[#163A2E]'
                : 'bg-white text-[#4A5056] border-[#D8D8D0] hover:border-[#141619]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            Districts
          </button>
          <button
            type="button"
            onClick={() => setShowTransit((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showTransit
                ? 'bg-[#163A2E] text-white border-[#163A2E]'
                : 'bg-white text-[#4A5056] border-[#D8D8D0] hover:border-[#141619]'
            }`}
          >
            <TrainFront className="w-3.5 h-3.5" aria-hidden="true" />
            Underground
          </button>
          <button
            type="button"
            onClick={() => setShowParks((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showParks
                ? 'bg-[#163A2E] text-white border-[#163A2E]'
                : 'bg-white text-[#4A5056] border-[#D8D8D0] hover:border-[#141619]'
            }`}
          >
            <Trees className="w-3.5 h-3.5" aria-hidden="true" />
            Squares
          </button>
        </div>
      </div>

      {/* Interactive Cartographic Canvas */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={(e) => {
          if (didDragRef.current) return;
          if ((e.target as HTMLElement).tagName === 'svg') {
            onSelectResidence(null);
          }
        }}
        className={`relative w-full h-[460px] lg:h-[580px] bg-[#ECECE6] overflow-hidden select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        aria-label="Interactive map of Central London residential flats"
      >
        <div
          className="w-full h-full transition-transform duration-200 ease-out origin-center"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
        >
          <svg
            viewBox="0 0 960 600"
            className="w-full h-full"
            preserveAspectRatio="xMidYMid slice"
          >
            {/* Base Cartographic Field */}
            <rect width="960" height="600" fill="#ECECE6" />

            {/* Urban City Blocks Pattern */}
            <g fill="#E3E3DC" stroke="#D9D9D0" strokeWidth="0.8">
              <rect x="70" y="95" width="95" height="65" rx="2" />
              <rect x="180" y="95" width="110" height="65" rx="2" />
              <rect x="70" y="175" width="95" height="80" rx="2" />
              <rect x="180" y="175" width="110" height="80" rx="2" />
              <rect x="70" y="270" width="95" height="75" rx="2" />
              <rect x="180" y="270" width="110" height="75" rx="2" />
              <rect x="180" y="360" width="110" height="90" rx="2" />
              <rect x="310" y="110" width="85" height="70" rx="2" />
              <rect x="405" y="110" width="60" height="70" rx="2" />
              <rect x="310" y="195" width="85" height="95" rx="2" />
              <rect x="405" y="195" width="60" height="95" rx="2" />
              <rect x="310" y="310" width="75" height="70" rx="2" />
              <rect x="395" y="310" width="70" height="70" rx="2" />
              <rect x="310" y="390" width="75" height="65" rx="2" />
              <rect x="395" y="390" width="70" height="65" rx="2" />
              <rect x="485" y="120" width="85" height="85" rx="2" />
              <rect x="580" y="120" width="75" height="85" rx="2" />
              <rect x="485" y="220" width="85" height="90" rx="2" />
              <rect x="580" y="220" width="75" height="90" rx="2" />
              <rect x="485" y="355" width="80" height="75" rx="2" />
              <rect x="575" y="355" width="80" height="75" rx="2" />
              <rect x="485" y="445" width="115" height="70" rx="2" />
              <rect x="680" y="155" width="95" height="85" rx="2" />
              <rect x="785" y="155" width="95" height="85" rx="2" />
              <rect x="680" y="255" width="95" height="105" rx="2" />
              <rect x="785" y="255" width="95" height="105" rx="2" />
              <rect x="680" y="375" width="110" height="85" rx="2" />
            </g>

            {/* Parks & Garden Squares Layer */}
            {showParks && (
              <g>
                {/* Regent's Park Southern Edge */}
                <path
                  d="M 80 0 L 410 0 L 410 68 Q 250 85 80 65 Z"
                  fill="#D6E2D9"
                  stroke="#B8CBBF"
                  strokeWidth="1"
                />
                <text
                  x="240"
                  y="38"
                  textAnchor="middle"
                  className="fill-[#355544] text-[10px] font-medium tracking-wider"
                >
                  REGENT’S PARK
                </text>

                {/* Fitzroy Square */}
                <rect x="355" y="155" width="28" height="28" rx="14" fill="#D6E2D9" stroke="#B8CBBF" />
                {/* Russell Square */}
                <rect x="545" y="198" width="44" height="44" rx="4" fill="#D6E2D9" stroke="#B8CBBF" />
                <text x="567" y="224" textAnchor="middle" className="fill-[#355544] text-[8px] font-medium">
                  Russell Sq
                </text>
                {/* Soho Square */}
                <rect x="422" y="352" width="24" height="24" rx="2" fill="#D6E2D9" stroke="#B8CBBF" />
                {/* Lincoln's Inn Fields */}
                <rect x="635" y="388" width="55" height="46" rx="3" fill="#D6E2D9" stroke="#B8CBBF" />
                <text x="662" y="415" textAnchor="middle" className="fill-[#355544] text-[8px] font-medium">
                  Lincoln’s Inn
                </text>
              </g>
            )}

            {/* River Thames along Southern Edge */}
            <path
              d="M 0 565 Q 240 538 480 545 T 960 520 L 960 600 L 0 600 Z"
              fill="#D4DFE3"
              stroke="#B5C7CF"
              strokeWidth="1.2"
            />
            <text
              x="610"
              y="572"
              className="fill-[#4E6975] text-[10px] tracking-[0.22em] font-medium"
            >
              RIVER THAMES
            </text>

            {/* Primary Street Grid */}
            <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
              {/* Marylebone Road / Euston Road */}
              <path d="M 30 92 L 660 88 L 930 128" strokeWidth="6" />
              {/* Oxford Street -> New Oxford -> High Holborn */}
              <path d="M 55 340 L 445 335 L 675 348 L 910 356" strokeWidth="6.5" />
              {/* Regent Street */}
              <path d="M 310 100 L 325 335 L 365 485" strokeWidth="5" />
              {/* Tottenham Court Road */}
              <path d="M 455 92 L 460 335" strokeWidth="4.5" />
              {/* Shaftesbury Ave -> Covent Garden */}
              <path d="M 365 470 L 495 390 L 605 345" strokeWidth="4.5" />
              {/* The Strand -> Fleet Street */}
              <path d="M 455 520 L 615 485 L 875 435" strokeWidth="5.5" />
              {/* Farringdon Road / St John Street */}
              <path d="M 730 95 L 745 480" strokeWidth="4.5" />
              <path d="M 785 110 L 790 365" strokeWidth="3.5" />
            </g>

            {/* Secondary Street Network */}
            <g stroke="#F8F8F5" strokeWidth="2.2" fill="none">
              <path d="M 172 92 L 172 340" />
              <path d="M 225 92 L 225 445" />
              <path d="M 380 92 L 380 455" />
              <path d="M 545 92 L 545 505" />
              <path d="M 110 215 L 660 215" />
              <path d="M 110 272 L 660 272" />
              <path d="M 315 395 L 665 395" />
              <path d="M 480 468 L 650 468" />
            </g>

            {/* Street Labels */}
            <g className="fill-[#6E7378] text-[8.5px] font-medium tracking-wide pointer-events-none">
              <text x="195" y="85">MARYLEBONE RD</text>
              <text x="180" y="331">OXFORD STREET</text>
              <text x="548" y="340">HIGH HOLBORN</text>
              <text x="525" y="497" transform="rotate(-11 525 497)">THE STRAND</text>
              <text x="336" y="255" transform="rotate(86 336 255)">REGENT ST</text>
              <text x="721" y="265" transform="rotate(88 721 265)">FARRINGDON RD</text>
            </g>

            {/* District Boundaries & Interactive Neighborhood Labels */}
            {showDistricts &&
              DISTRICT_ZONES.map((zone) => {
                const isSelectedDistrict = activeDistrict === zone.name;
                return (
                  <g
                    key={zone.name}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDistrict(isSelectedDistrict ? 'All' : zone.name);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="6"
                      fill={isSelectedDistrict ? 'rgba(22, 58, 46, 0.08)' : 'rgba(20, 22, 25, 0.015)'}
                      stroke={isSelectedDistrict ? '#163A2E' : 'rgba(20, 22, 25, 0.14)'}
                      strokeWidth={isSelectedDistrict ? '1.5' : '1'}
                      strokeDasharray={isSelectedDistrict ? undefined : '4 4'}
                    />
                    <text
                      x={zone.labelX}
                      y={zone.labelY}
                      textAnchor="middle"
                      className={`text-[10.5px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                        isSelectedDistrict ? 'fill-[#163A2E]' : 'fill-[#484E54]'
                      }`}
                    >
                      {zone.name}
                    </text>
                  </g>
                );
              })}

            {/* Underground Transit Stations */}
            {showTransit &&
              MAP_STATIONS.map((station) => {
                const isStationHovered = hoveredStation === station.name;
                return (
                  <g
                    key={station.name}
                    transform={`translate(${station.x}, ${station.y})`}
                    onMouseEnter={() => setHoveredStation(station.name)}
                    onMouseLeave={() => setHoveredStation(null)}
                    className="cursor-default"
                  >
                    <circle r="6" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="2.2" />
                    <line x1="-8" y1="0" x2="8" y2="0" stroke="#1E3A8A" strokeWidth="2.2" />
                    <text
                      x="0"
                      y="16"
                      textAnchor="middle"
                      className="fill-[#374151] text-[8.5px] font-medium"
                    >
                      {station.name}
                    </text>
                    {isStationHovered && (
                      <g transform="translate(0, -18)">
                        <rect
                          x="-56"
                          y="-16"
                          width="112"
                          height="18"
                          rx="3"
                          fill="#141619"
                        />
                        <text
                          x="0"
                          y="-4"
                          textAnchor="middle"
                          className="fill-white text-[8px] font-medium"
                        >
                          {station.lines}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

            {/* Residence Interactive Price Pins */}
            {residences.map((res) => {
              const isSelected = selectedId === res.id;
              const isHovered = hoveredId === res.id;
              const active = isSelected || isHovered;
              return (
                <g
                  key={res.id}
                  transform={`translate(${res.mapPosition.x}, ${res.mapPosition.y})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFocusResidence(res);
                  }}
                  onMouseEnter={() => onHoverResidence(res.id)}
                  onMouseLeave={() => onHoverResidence(null)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${res.title} in ${res.district}, ${res.priceLabel}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleFocusResidence(res);
                    }
                  }}
                >
                  {/* Soft Halo on Active */}
                  {active && (
                    <circle
                      cx="0"
                      cy="-16"
                      r="28"
                      fill="rgba(22, 58, 46, 0.14)"
                    />
                  )}

                  {/* Pin Callout Box */}
                  <g
                    transform={active ? 'translate(0, -3) scale(1.06)' : 'translate(0, 0)'}
                    style={{ transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                  >
                    <rect
                      x="-34"
                      y="-34"
                      width="68"
                      height="24"
                      rx="4"
                      fill={active ? '#163A2E' : '#141619'}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <polygon
                      points="-5,-10 5,-10 0,-3"
                      fill={active ? '#163A2E' : '#141619'}
                    />
                    <text
                      x="0"
                      y="-18.5"
                      textAnchor="middle"
                      className="fill-white text-[11px] font-semibold tabular-nums"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {res.shortPrice}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Floating Zoom Controls (Top Right) */}
        <div className="absolute top-3 right-3 flex flex-col bg-white border border-[#D8D8D0] rounded-lg shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => handleZoom(0.25)}
            disabled={zoom >= 2.2}
            aria-label="Zoom in map"
            className="p-2.5 text-[#141619] hover:bg-[#F3F3EF] disabled:opacity-40 transition-colors cursor-pointer border-b border-[#E2E2DC]"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-0.25)}
            disabled={zoom <= 1}
            aria-label="Zoom out map"
            className="p-2.5 text-[#141619] hover:bg-[#F3F3EF] disabled:opacity-40 transition-colors cursor-pointer border-b border-[#E2E2DC]"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset map view"
            className="p-2.5 text-[#141619] hover:bg-[#F3F3EF] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Scale & Hint Legend (Top Left) */}
        <div className="hidden sm:flex items-center gap-3 absolute top-3 left-3 bg-white/95 backdrop-blur-sm border border-[#D8D8D0] rounded-md px-3 py-1.5 text-[11px] text-[#5A6065]">
          <span>Drag to pan · Click pin to preview</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[#141619]">{Math.round(zoom * 100)}%</span>
        </div>

        {/* Anchored Selected Residence Preview Card (Bottom Left) */}
        {selectedResidence && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[370px] bg-white border border-[#D8D8D0] rounded-lg shadow-lg overflow-hidden z-10">
            <div className="flex gap-3.5 p-3">
              <div className="w-28 h-24 shrink-0 rounded-md overflow-hidden bg-[#ECECE8] flex items-center justify-center">
                {failedImages[selectedResidence.id] ? (
                  <div className="flex flex-col items-center justify-center text-[#5A6065] p-2 text-center">
                    <Home className="w-5 h-5 mb-1" />
                    <span className="text-[10px]">{selectedResidence.district}</span>
                  </div>
                ) : (
                  <img
                    src={selectedResidence.image}
                    alt={selectedResidence.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [selectedResidence.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] text-[#5A6065] truncate">
                      {selectedResidence.district} · {selectedResidence.postcode}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectResidence(null)}
                      aria-label="Close map preview"
                      className="p-0.5 text-[#5A6065] hover:text-[#141619] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h4 className="font-serif text-lg font-semibold text-[#141619] leading-tight truncate mt-0.5">
                    {selectedResidence.title}
                  </h4>
                  <p className="text-xs text-[#5A6065] mt-1 tabular-nums">
                    {selectedResidence.priceLabel} · {selectedResidence.bedrooms} Bed ·{' '}
                    {selectedResidence.sqft.toLocaleString()} sq ft
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-2.5">
                  <button
                    type="button"
                    onClick={() => onInspectResidence(selectedResidence)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#141619] bg-[#F3F3EF] hover:bg-[#E7E7E0] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Expand className="w-3 h-3" aria-hidden="true" />
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookResidence(selectedResidence)}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-[#163A2E] hover:bg-[#0F2A21] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Book Viewing
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

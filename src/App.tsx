import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Home, Search } from 'lucide-react';
import { BookingSection } from './components/BookingSection';
import { InteractiveCityMap } from './components/InteractiveCityMap';
import { ResidenceModal } from './components/ResidenceModal';
import { ViewingsDrawer } from './components/ViewingsDrawer';
import { RESIDENCES } from './data/properties';
import { BookingRecord, DistrictName, Residence } from './types';

const BOOKINGS_STORAGE_KEY = 'alderwick_viewings_v1';
const SHORTLIST_STORAGE_KEY = 'alderwick_shortlist_v1';

const DISTRICTS: (DistrictName | 'All')[] = [
  'All',
  'Covent Garden',
  'Marylebone',
  'Soho',
  'Fitzrovia',
  'Bloomsbury',
  'Clerkenwell',
];

export default function App() {
  const [activeDistrict, setActiveDistrict] = useState<DistrictName | 'All'>('All');
  const [minBeds, setMinBeds] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedMapId, setSelectedMapId] = useState<string | null>(RESIDENCES[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [inspectedResidence, setInspectedResidence] = useState<Residence | null>(null);
  const [bookingPreselectId, setBookingPreselectId] = useState<string>(RESIDENCES[0].id);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BookingRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [shortlistIds, setShortlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(SHORTLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(SHORTLIST_STORAGE_KEY, JSON.stringify(shortlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [shortlistIds]);

  const filteredResidences = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RESIDENCES.filter((res) => {
      if (activeDistrict !== 'All' && res.district !== activeDistrict) return false;
      if (minBeds > 0 && res.bedrooms < minBeds) return false;
      if (maxPrice > 0 && res.price > maxPrice) return false;
      if (q) {
        const searchable = [
          res.title,
          res.address,
          res.postcode,
          res.district,
          res.architecturalStyle,
          res.tenure,
          ...res.nearestStations.map((s) => s.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      return true;
    });
  }, [activeDistrict, minBeds, maxPrice, searchQuery]);

  const shortlistedResidences = useMemo(
    () => RESIDENCES.filter((r) => shortlistIds.includes(r.id)),
    [shortlistIds]
  );

  const toggleShortlist = (id: string) => {
    setShortlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const scrollToSection = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBookResidence = (residence: Residence) => {
    setBookingPreselectId(residence.id);
    scrollToSection('book-viewing');
  };

  const handleSelectDistrictForMap = (district: DistrictName) => {
    setActiveDistrict(district);
    const firstMatch = RESIDENCES.find((r) => r.district === district);
    if (firstMatch) setSelectedMapId(firstMatch.id);
    scrollToSection('city-map');
  };

  const handleCreateBooking = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
  };

  const handleCancelBooking = (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const handleRescheduleBooking = (id: string, newDate: string, newTimeSlot: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, date: newDate, timeSlot: newTimeSlot } : b))
    );
  };

  const resetFilters = () => {
    setActiveDistrict('All');
    setMinBeds(0);
    setMaxPrice(0);
    setSearchQuery('');
  };

  const flagship = RESIDENCES[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#141619]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-[#E2E2DC]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#"
            className="font-serif text-2xl font-semibold tracking-tight text-[#141619] whitespace-nowrap shrink-0"
          >
            Alderwick
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A6065]"
          >
            <a
              href="#residences"
              className="hover:text-[#141619] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Residences
            </a>
            <a
              href="#city-map"
              className="hover:text-[#141619] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              City Map
            </a>
            <a
              href="#neighborhoods"
              className="hover:text-[#141619] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Neighborhoods
            </a>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="hover:text-[#141619] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Viewings{bookings.length > 0 ? ` (${bookings.length})` : ''}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('book-viewing')}
              className="px-4 py-2 bg-[#163A2E] hover:bg-[#0F2A21] text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Viewing
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1: Editorial Hero Split */}
        <section className="pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Narrative Column */}
              <div className="lg:col-span-5 flex flex-col justify-center">
                <p className="text-xs font-medium text-[#5A6065]">
                  Central London · Private Residential Flats
                </p>
                <h1 className="font-serif text-[clamp(2.35rem,4vw,3.75rem)] font-semibold leading-[1.06] tracking-tight text-[#141619] mt-3 [text-wrap:balance]">
                  City-center flats chosen for light, proportion, and quiet permanence.
                </h1>
                <p className="text-sm sm:text-base text-[#5A6065] leading-relaxed mt-5 max-w-md">
                  Alderwick represents owner-occupied apartments, Georgian lateral residences, and
                  warehouse lofts across Covent Garden, Marylebone, Soho, Fitzrovia, Bloomsbury,
                  and Clerkenwell.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => scrollToSection('city-map')}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#163A2E] hover:bg-[#0F2A21] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Explore City Map
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('book-viewing')}
                    className="text-sm font-medium text-[#141619] hover:text-[#163A2E] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Book a Private Viewing
                  </button>
                </div>
              </div>

              {/* Right Focal Carrier (16:9 Flagship Photography) */}
              <div className="lg:col-span-7">
                <button
                  type="button"
                  onClick={() => setInspectedResidence(flagship)}
                  className="group relative w-full h-full min-h-[300px] lg:min-h-[430px] aspect-[16/9] lg:aspect-auto rounded-xl overflow-hidden bg-[#E5E5DF] border border-[#E2E2DC] text-left block cursor-pointer"
                >
                  {failedImages[flagship.id] ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[#5A6065] p-8">
                      <Home className="w-10 h-10 mb-2" />
                      <span className="font-serif text-2xl text-[#141619]">{flagship.title}</span>
                    </div>
                  ) : (
                    <img
                      src={flagship.image}
                      alt={flagship.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [flagship.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-wrap items-end justify-between gap-4 text-white">
                    <div>
                      <p className="text-xs text-white/80">
                        Featured Residence · {flagship.district} {flagship.postcode}
                      </p>
                      <p className="font-serif text-2xl sm:text-3xl font-semibold mt-0.5">
                        {flagship.title}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-serif text-2xl font-semibold tabular-nums">
                        {flagship.priceLabel}
                      </p>
                      <p className="text-xs text-white/85 tabular-nums">
                        {flagship.bedrooms} Bed · {flagship.sqft.toLocaleString()} sq ft · Inspect
                        Plan →
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Full-Width 4-Column Proof Strip Below Hero Split */}
            <div className="mt-10 pt-8 pb-8 border-t border-b border-[#E2E2DC] grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="font-serif text-3xl font-semibold text-[#141619] tabular-nums">
                  140+
                </p>
                <p className="text-xs text-[#5A6065] mt-1">
                  Central London Flats Sold Since 2018
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#141619] tabular-nums">
                  42 Days
                </p>
                <p className="text-xs text-[#5A6065] mt-1">
                  Median Time from Offer to Exchange
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#141619] tabular-nums">
                  6 Districts
                </p>
                <p className="text-xs text-[#5A6065] mt-1">
                  Dedicated Zone 1 Residential Coverage
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#141619] tabular-nums">
                  100%
                </p>
                <p className="text-xs text-[#5A6065] mt-1">
                  Accompanied Private Buyer Viewings
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Interactive City-Center Map & Residence Directory */}
        <section id="city-map" className="pb-16 lg:pb-24">
          <div id="residences" className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-medium text-[#5A6065]">
                  Live Portfolio · Central London Zone 1
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141619] tracking-tight mt-1">
                  Interactive Map & Available Flats
                </h2>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#5A6065]">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  className="underline underline-offset-4 hover:text-[#141619] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Shortlisted ({shortlistIds.length})
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  className="underline underline-offset-4 hover:text-[#141619] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Scheduled Viewings ({bookings.length})
                </button>
              </div>
            </div>

            {/* Unified Filter Toolbar */}
            <div className="p-4 bg-white border border-[#E2E2DC] rounded-xl mb-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* District Segmented Filter */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {DISTRICTS.map((dist) => {
                    const isActive = activeDistrict === dist;
                    return (
                      <button
                        key={dist}
                        type="button"
                        onClick={() => {
                          setActiveDistrict(dist);
                          const match =
                            dist === 'All'
                              ? RESIDENCES[0]
                              : RESIDENCES.find((r) => r.district === dist);
                          if (match) setSelectedMapId(match.id);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#163A2E] text-white'
                            : 'bg-[#F3F3EF] text-[#4A5056] hover:text-[#141619]'
                        }`}
                      >
                        {dist}
                      </button>
                    );
                  })}
                </div>

                {(activeDistrict !== 'All' || minBeds > 0 || maxPrice > 0 || searchQuery) && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-medium text-[#163A2E] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Reset Filters
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-[#ECECE8]">
                <div className="sm:col-span-6 relative">
                  <Search
                    className="w-4 h-4 text-[#5A6065] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search street, postcode, station, or architectural style..."
                    aria-label="Search residences"
                    className="w-full pl-9 pr-3 py-2 bg-[#FAFAF8] border border-[#D8D8D0] rounded-lg text-xs text-[#141619] placeholder:text-[#7A8085] focus:outline-none focus:border-[#163A2E]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={minBeds}
                    onChange={(e) => setMinBeds(Number(e.target.value))}
                    aria-label="Minimum bedrooms"
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#D8D8D0] rounded-lg text-xs text-[#141619] focus:outline-none focus:border-[#163A2E]"
                  >
                    <option value={0}>Any Bedrooms</option>
                    <option value={1}>1+ Bedroom</option>
                    <option value={2}>2+ Bedrooms</option>
                    <option value={3}>3+ Bedrooms</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    aria-label="Maximum guide price"
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#D8D8D0] rounded-lg text-xs text-[#141619] focus:outline-none focus:border-[#163A2E]"
                  >
                    <option value={0}>Any Guide Price</option>
                    <option value={1250000}>Up to £1,250,000</option>
                    <option value={1750000}>Up to £1,750,000</option>
                    <option value={2500000}>Up to £2,500,000</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Split Interactive Map & Residence Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Interactive Map Column */}
              <div className="lg:col-span-7 lg:sticky lg:top-22">
                <InteractiveCityMap
                  residences={filteredResidences}
                  selectedId={selectedMapId}
                  hoveredId={hoveredId}
                  activeDistrict={activeDistrict}
                  onSelectResidence={setSelectedMapId}
                  onHoverResidence={setHoveredId}
                  onInspectResidence={setInspectedResidence}
                  onBookResidence={handleBookResidence}
                  onSelectDistrict={setActiveDistrict}
                />
              </div>

              {/* Residence Listing Cards Column */}
              <div className="lg:col-span-5 space-y-5">
                {filteredResidences.length === 0 ? (
                  <div className="p-8 bg-white border border-[#E2E2DC] rounded-xl text-center">
                    <p className="font-serif text-2xl text-[#141619]">
                      No residences match these criteria
                    </p>
                    <p className="text-xs text-[#5A6065] mt-1.5">
                      Widen your price ceiling or clear the district filter to view all central flats.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 px-4 py-2 bg-[#163A2E] text-white text-xs font-medium rounded-lg cursor-pointer"
                    >
                      Show All Residences
                    </button>
                  </div>
                ) : (
                  filteredResidences.map((res) => {
                    const isSelected = selectedMapId === res.id;
                    const isSaved = shortlistIds.includes(res.id);
                    return (
                      <article
                        key={res.id}
                        onMouseEnter={() => setHoveredId(res.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => setSelectedMapId(res.id)}
                        className={`group bg-white rounded-xl overflow-hidden transition-all duration-200 border cursor-pointer ${
                          isSelected
                            ? 'border-[#163A2E] shadow-md'
                            : 'border-[#E2E2DC] hover:border-[#B8B8B0] hover:-translate-y-0.5'
                        }`}
                      >
                        {/* Uniform 4:3 Property Photography */}
                        <div className="relative aspect-[4/3] w-full bg-[#ECECE8] overflow-hidden">
                          {failedImages[res.id] ? (
                            <div className="w-full h-full flex flex-col items-center justify-center text-[#5A6065] p-6">
                              <Home className="w-7 h-7 mb-1.5" />
                              <span className="font-serif text-lg text-[#141619]">{res.title}</span>
                            </div>
                          ) : (
                            <img
                              src={res.image}
                              alt={res.imageAlt}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [res.id]: true }))
                              }
                              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                            />
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleShortlist(res.id);
                            }}
                            aria-label={isSaved ? `Remove ${res.title} from shortlist` : `Save ${res.title}`}
                            className={`absolute top-3 right-3 p-2 rounded-lg border transition-colors cursor-pointer ${
                              isSaved
                                ? 'bg-[#163A2E] text-white border-[#163A2E]'
                                : 'bg-white/95 text-[#141619] border-[#E2E2DC] hover:bg-white'
                            }`}
                          >
                            <Bookmark className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-5">
                          {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                          <p className="text-xs text-[#5A6065]">
                            {res.district} · {res.postcode} · {res.tenure}
                          </p>

                          <div className="flex items-baseline justify-between gap-4 mt-1.5">
                            <h3 className="font-serif text-2xl font-semibold text-[#141619] leading-tight">
                              {res.title}
                            </h3>
                            <span className="font-serif text-xl font-semibold text-[#141619] tabular-nums shrink-0">
                              {res.priceLabel}
                            </span>
                          </div>

                          <p className="text-xs text-[#5A6065] mt-1">
                            {res.address} · {res.architecturalStyle}
                          </p>

                          <div className="mt-4 pt-3.5 border-t border-[#ECECE8] flex items-center justify-between gap-3">
                            <span className="text-xs text-[#4A5056] tabular-nums">
                              {res.bedrooms} Bed · {res.bathrooms} Bath ·{' '}
                              {res.sqft.toLocaleString()} sq ft
                            </span>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setInspectedResidence(res);
                                }}
                                className="px-3 py-1.5 text-xs font-medium text-[#141619] bg-[#F3F3EF] hover:bg-[#E7E7E0] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Floor Plan & Details
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleBookResidence(res);
                                }}
                                className="px-3 py-1.5 text-xs font-medium text-white bg-[#163A2E] hover:bg-[#0F2A21] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Book
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Neighborhood Intelligence & Private Viewing Booking */}
        <BookingSection
          residences={RESIDENCES}
          preselectedResidenceId={bookingPreselectId}
          onSelectDistrictForMap={handleSelectDistrictForMap}
          onCreateBooking={handleCreateBooking}
          onOpenViewingsDrawer={() => setIsDrawerOpen(true)}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#F7F7F5] border-t border-[#E2E2DC] py-12">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-2xl font-semibold text-[#141619]">Alderwick</p>
            <p className="text-xs text-[#5A6065] mt-1">
              14 Henrietta Street, Covent Garden, London WC2E 8QH · Mon–Sat 09:00–18:30
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#5A6065]">
            <a href="#residences" className="hover:text-[#141619]">
              Residences
            </a>
            <a href="#city-map" className="hover:text-[#141619]">
              City Map
            </a>
            <a href="#neighborhoods" className="hover:text-[#141619]">
              Neighborhoods
            </a>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="hover:text-[#141619] cursor-pointer"
            >
              Scheduled Viewings
            </button>
            <span className="text-[#8E9398]">© 2026 Alderwick Residential Ltd</span>
          </div>
        </div>
      </footer>

      {/* Residence Detail & Architectural Floor Plan Modal */}
      <ResidenceModal
        residence={inspectedResidence}
        isShortlisted={inspectedResidence ? shortlistIds.includes(inspectedResidence.id) : false}
        onClose={() => setInspectedResidence(null)}
        onToggleShortlist={toggleShortlist}
        onBookViewing={handleBookResidence}
      />

      {/* Scheduled Viewings & Shortlist Drawer */}
      <ViewingsDrawer
        isOpen={isDrawerOpen}
        bookings={bookings}
        shortlistedResidences={shortlistedResidences}
        onClose={() => setIsDrawerOpen(false)}
        onCancelBooking={handleCancelBooking}
        onRescheduleBooking={handleRescheduleBooking}
        onRemoveShortlist={toggleShortlist}
        onInspectResidence={setInspectedResidence}
        onBookResidence={handleBookResidence}
      />
    </div>
  );
}

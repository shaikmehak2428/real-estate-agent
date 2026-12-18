import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Download, MapPin } from 'lucide-react';
import { DISTRICT_PROFILES } from '../data/properties';
import { BookingRecord, DistrictName, Residence } from '../types';

interface BookingSectionProps {
  residences: Residence[];
  preselectedResidenceId: string;
  onSelectDistrictForMap: (district: DistrictName) => void;
  onCreateBooking: (booking: BookingRecord) => void;
  onOpenViewingsDrawer: () => void;
}

const TIME_SLOTS = ['09:30', '11:00', '14:00', '16:30', '18:00'];

function getDefaultTomorrowDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

function downloadCalendarInvite(booking: BookingRecord) {
  const [hours, minutes] = booking.timeSlot.split(':').map(Number);
  const start = new Date(`${booking.date}T00:00:00`);
  start.setHours(hours, minutes, 0, 0);
  const end = new Date(start.getTime() + 45 * 60 * 1000);

  const formatICSDate = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Alderwick Residential//Viewing Schedule//EN',
    'BEGIN:VEVENT',
    `UID:${booking.reference}@alderwickresidential.co.uk`,
    `DTSTAMP:${formatICSDate(new Date())}`,
    `DTSTART:${formatICSDate(start)}`,
    `DTEND:${formatICSDate(end)}`,
    `SUMMARY:Private Viewing — ${booking.residenceTitle}`,
    `LOCATION:${booking.residenceAddress}, London`,
    `DESCRIPTION:${booking.viewingType} with Alderwick Residential. Ref: ${booking.reference}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${booking.reference}-viewing.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  residences,
  preselectedResidenceId,
  onSelectDistrictForMap,
  onCreateBooking,
  onOpenViewingsDrawer,
}) => {
  const [activeDistrictName, setActiveDistrictName] = useState<DistrictName>('Covent Garden');
  const [residenceId, setResidenceId] = useState<string>(
    preselectedResidenceId || residences[0]?.id || ''
  );
  const [viewingType, setViewingType] = useState<'In-Person Viewing' | 'Live Video Tour'>(
    'In-Person Viewing'
  );
  const [date, setDate] = useState<string>(getDefaultTomorrowDate);
  const [timeSlot, setTimeSlot] = useState<string>('11:00');
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (preselectedResidenceId) {
      setResidenceId(preselectedResidenceId);
      setConfirmedBooking(null);
      const matched = residences.find((r) => r.id === preselectedResidenceId);
      if (matched) {
        setActiveDistrictName(matched.district);
      }
    }
  }, [preselectedResidenceId, residences]);

  const activeDistrict =
    DISTRICT_PROFILES.find((d) => d.name === activeDistrictName) || DISTRICT_PROFILES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!residenceId) nextErrors.residenceId = 'Please select a residence to view.';
    if (!buyerName.trim() || buyerName.trim().length < 2) {
      nextErrors.buyerName = 'Please enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(buyerEmail.trim())) {
      nextErrors.buyerEmail = 'Enter a valid email address.';
    }
    const phoneDigits = buyerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      nextErrors.buyerPhone = 'Enter a valid contact telephone number.';
    }
    if (!date) {
      nextErrors.date = 'Choose a preferred date.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const selectedFlat = residences.find((r) => r.id === residenceId) || residences[0];
    const refNumber = `ALD-${Math.floor(1000 + Math.random() * 9000)}`;

    const record: BookingRecord = {
      id: `${Date.now()}`,
      reference: refNumber,
      residenceId: selectedFlat.id,
      residenceTitle: selectedFlat.title,
      residenceAddress: `${selectedFlat.address}, ${selectedFlat.district} ${selectedFlat.postcode}`,
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      buyerPhone: buyerPhone.trim(),
      viewingType,
      date,
      timeSlot,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    onCreateBooking(record);
    setConfirmedBooking(record);
    setNotes('');
  };

  return (
    <section
      id="neighborhoods"
      className="py-16 lg:py-24 border-t border-[#E2E2DC] bg-white"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left: Central London District Intelligence */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#5A6065]">
              Central London Advisory · Six Core Postcodes
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141619] tracking-tight mt-2 [text-wrap:balance]">
              Neighborhood intelligence before you view
            </h2>
            <p className="text-sm sm:text-base text-[#5A6065] leading-relaxed mt-3">
              Every Central London district carries distinct lease structures, ceiling proportions,
              and walkability rhythms. Select a postcode to review current market context.
            </p>

            {/* District Selector Tabs */}
            <div
              className="mt-6 flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="Central London Districts"
            >
              {DISTRICT_PROFILES.map((dist) => {
                const isActive = dist.name === activeDistrictName;
                return (
                  <button
                    key={dist.name}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveDistrictName(dist.name)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#163A2E] text-white border-[#163A2E]'
                        : 'bg-[#FAFAF8] text-[#4A5056] border-[#E2E2DC] hover:border-[#141619]'
                    }`}
                  >
                    {dist.name}
                  </button>
                );
              })}
            </div>

            {/* District Detail Panel */}
            <div className="mt-6 p-6 bg-[#FAFAF8] border border-[#E2E2DC] rounded-xl">
              <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#E2E2DC]">
                <h3 className="font-serif text-2xl font-semibold text-[#141619]">
                  {activeDistrict.name}
                </h3>
                <span className="font-mono text-xs text-[#5A6065]">{activeDistrict.postcode}</span>
              </div>

              <p className="text-xs font-medium text-[#163A2E] mt-3">
                {activeDistrict.character}
              </p>
              <p className="text-sm text-[#4A5056] leading-relaxed mt-2">
                {activeDistrict.summary}
              </p>

              <dl className="mt-5 grid grid-cols-2 gap-4 pt-4 border-t border-[#E2E2DC] text-xs">
                <div>
                  <dt className="text-[#5A6065]">Average Value</dt>
                  <dd className="font-medium text-[#141619] mt-0.5 tabular-nums">
                    {activeDistrict.avgPriceSqft}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5A6065]">Common Tenure</dt>
                  <dd className="font-medium text-[#141619] mt-0.5">
                    {activeDistrict.typicalTenure}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#5A6065]">Primary Transit</dt>
                  <dd className="font-medium text-[#141619] mt-0.5">
                    {activeDistrict.transitHub}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#5A6065]">Key Landmarks</dt>
                  <dd className="text-[#141619] mt-0.5">
                    {activeDistrict.landmarks.join(' · ')}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => onSelectDistrictForMap(activeDistrict.name)}
                className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[#163A2E] hover:text-[#0F2A21] underline underline-offset-4 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                Filter Interactive Map to {activeDistrict.name}
              </button>
            </div>
          </div>

          {/* Right: Private Viewing Booking Form */}
          <div id="book-viewing" className="lg:col-span-7">
            <div className="p-6 sm:p-8 bg-[#FAFAF8] border border-[#E2E2DC] rounded-xl">
              {confirmedBooking ? (
                <div>
                  <div className="flex items-start gap-3 pb-5 border-b border-[#E2E2DC]">
                    <CheckCircle2
                      className="w-6 h-6 text-[#163A2E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-mono text-[#163A2E]">
                        Confirmation {confirmedBooking.reference}
                      </p>
                      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141619] mt-0.5">
                        Private viewing reserved
                      </h3>
                      <p className="text-sm text-[#5A6065] mt-1">
                        A senior residential advisor will meet you at the residence and send full
                        access notes to {confirmedBooking.buyerEmail}.
                      </p>
                    </div>
                  </div>

                  <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-white border border-[#E2E2DC] rounded-lg p-5">
                    <div>
                      <dt className="text-xs text-[#5A6065]">Selected Flat</dt>
                      <dd className="font-medium text-[#141619] mt-0.5">
                        {confirmedBooking.residenceTitle}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#5A6065]">Address</dt>
                      <dd className="font-medium text-[#141619] mt-0.5">
                        {confirmedBooking.residenceAddress}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#5A6065]">Date & Time</dt>
                      <dd className="font-medium text-[#141619] mt-0.5 tabular-nums">
                        {confirmedBooking.date} at {confirmedBooking.timeSlot}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#5A6065]">Format</dt>
                      <dd className="font-medium text-[#141619] mt-0.5">
                        {confirmedBooking.viewingType}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadCalendarInvite(confirmedBooking)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#163A2E] hover:bg-[#0F2A21] text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      Add to Calendar (.ics)
                    </button>
                    <button
                      type="button"
                      onClick={onOpenViewingsDrawer}
                      className="px-4 py-2.5 bg-white hover:bg-[#F3F3EF] text-[#141619] border border-[#D8D8D0] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Manage Scheduled Viewings
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmedBooking(null)}
                      className="px-3 py-2.5 text-xs font-medium text-[#5A6065] hover:text-[#141619] cursor-pointer"
                    >
                      Book Another Flat
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="pb-5 border-b border-[#E2E2DC]">
                    <p className="text-xs font-medium text-[#5A6065]">
                      Accompanied Appointments · Monday to Saturday
                    </p>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141619] mt-1">
                      Book a private residence viewing
                    </h3>
                  </div>

                  <div className="mt-6 space-y-5">
                    {/* Residence Selection */}
                    <div>
                      <label
                        htmlFor="booking-residence"
                        className="block text-xs font-medium text-[#141619] mb-1.5"
                      >
                        Residence
                      </label>
                      <select
                        id="booking-residence"
                        value={residenceId}
                        onChange={(e) => setResidenceId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#D8D8D0] rounded-lg text-sm text-[#141619] focus:outline-none focus:border-[#163A2E]"
                      >
                        {residences.map((res) => (
                          <option key={res.id} value={res.id}>
                            {res.title} — {res.district} ({res.priceLabel})
                          </option>
                        ))}
                      </select>
                      {errors.residenceId && (
                        <p className="text-xs text-red-700 mt-1">{errors.residenceId}</p>
                      )}
                    </div>

                    {/* Viewing Format Segmented Control */}
                    <div>
                      <span className="block text-xs font-medium text-[#141619] mb-1.5">
                        Appointment Format
                      </span>
                      <div className="grid grid-cols-2 gap-2 p-1 bg-[#ECECE8] rounded-lg">
                        {(['In-Person Viewing', 'Live Video Tour'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setViewingType(mode)}
                            className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              viewingType === mode
                                ? 'bg-white text-[#141619] shadow-xs'
                                : 'text-[#5A6065] hover:text-[#141619]'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Date & Time Slot */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor="booking-date"
                          className="block text-xs font-medium text-[#141619] mb-1.5"
                        >
                          Preferred Date
                        </label>
                        <div className="relative">
                          <input
                            id="booking-date"
                            type="date"
                            min={new Date().toISOString().split('T')[0]}
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-white border border-[#D8D8D0] rounded-lg text-sm text-[#141619] tabular-nums focus:outline-none focus:border-[#163A2E]"
                          />
                        </div>
                        {errors.date && <p className="text-xs text-red-700 mt-1">{errors.date}</p>}
                      </div>

                      <div className="sm:col-span-7">
                        <span className="block text-xs font-medium text-[#141619] mb-1.5">
                          Time Slot
                        </span>
                        <div className="grid grid-cols-5 gap-1.5">
                          {TIME_SLOTS.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setTimeSlot(slot)}
                              className={`py-2.5 text-xs font-mono tabular-nums rounded-lg border transition-colors cursor-pointer ${
                                timeSlot === slot
                                  ? 'bg-[#163A2E] text-white border-[#163A2E]'
                                  : 'bg-white text-[#141619] border-[#D8D8D0] hover:border-[#141619]'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Buyer Contact Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="buyer-name"
                          className="block text-xs font-medium text-[#141619] mb-1.5"
                        >
                          Full Name
                        </label>
                        <input
                          id="buyer-name"
                          type="text"
                          placeholder="Eleanor Vance"
                          value={buyerName}
                          onChange={(e) => setBuyerName(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-[#D8D8D0] rounded-lg text-sm text-[#141619] placeholder:text-[#8E9398] focus:outline-none focus:border-[#163A2E]"
                        />
                        {errors.buyerName && (
                          <p className="text-xs text-red-700 mt-1">{errors.buyerName}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="buyer-email"
                          className="block text-xs font-medium text-[#141619] mb-1.5"
                        >
                          Email Address
                        </label>
                        <input
                          id="buyer-email"
                          type="email"
                          placeholder="eleanor@example.co.uk"
                          value={buyerEmail}
                          onChange={(e) => setBuyerEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-[#D8D8D0] rounded-lg text-sm text-[#141619] placeholder:text-[#8E9398] focus:outline-none focus:border-[#163A2E]"
                        />
                        {errors.buyerEmail && (
                          <p className="text-xs text-red-700 mt-1">{errors.buyerEmail}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="buyer-phone"
                          className="block text-xs font-medium text-[#141619] mb-1.5"
                        >
                          Telephone
                        </label>
                        <input
                          id="buyer-phone"
                          type="tel"
                          placeholder="+44 20 7946 0192"
                          value={buyerPhone}
                          onChange={(e) => setBuyerPhone(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-[#D8D8D0] rounded-lg text-sm text-[#141619] placeholder:text-[#8E9398] focus:outline-none focus:border-[#163A2E]"
                        />
                        {errors.buyerPhone && (
                          <p className="text-xs text-red-700 mt-1">{errors.buyerPhone}</p>
                        )}
                      </div>
                    </div>

                    {/* Optional Notes */}
                    <div>
                      <label
                        htmlFor="buyer-notes"
                        className="block text-xs font-medium text-[#141619] mb-1.5"
                      >
                        Specific Questions or Buying Position (Optional)
                      </label>
                      <textarea
                        id="buyer-notes"
                        rows={2}
                        placeholder="Chain-free cash buyer, interested in service charge history or building works..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#D8D8D0] rounded-lg text-sm text-[#141619] placeholder:text-[#8E9398] focus:outline-none focus:border-[#163A2E]"
                      />
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#5A6065]">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        Instant confirmation · Private accompanied tour
                      </span>
                      <button
                        type="submit"
                        className="px-6 py-3 bg-[#163A2E] hover:bg-[#0F2A21] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Confirm Private Viewing
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

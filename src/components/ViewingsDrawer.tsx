import React, { useEffect, useState } from 'react';
import { Calendar, Home, Trash2, X } from 'lucide-react';
import { BookingRecord, Residence } from '../types';

interface ViewingsDrawerProps {
  isOpen: boolean;
  bookings: BookingRecord[];
  shortlistedResidences: Residence[];
  onClose: () => void;
  onCancelBooking: (id: string) => void;
  onRescheduleBooking: (id: string, newDate: string, newTimeSlot: string) => void;
  onRemoveShortlist: (id: string) => void;
  onInspectResidence: (residence: Residence) => void;
  onBookResidence: (residence: Residence) => void;
}

const RESCHEDULE_SLOTS = ['09:30', '11:00', '14:00', '16:30', '18:00'];

export const ViewingsDrawer: React.FC<ViewingsDrawerProps> = ({
  isOpen,
  bookings,
  shortlistedResidences,
  onClose,
  onCancelBooking,
  onRescheduleBooking,
  onRemoveShortlist,
  onInspectResidence,
  onBookResidence,
}) => {
  const [activeTab, setActiveTab] = useState<'bookings' | 'shortlist'>('bookings');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editSlot, setEditSlot] = useState('11:00');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141619]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Scheduled Viewings and Shortlisted Residences"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-white border-l border-[#E2E2DC] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E2DC]">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#141619]">
              Your Portfolio
            </h2>
            <p className="text-xs text-[#5A6065] mt-0.5 tabular-nums">
              {bookings.length} Scheduled · {shortlistedResidences.length} Shortlisted
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 text-[#5A6065] hover:text-[#141619] hover:bg-[#F3F3EF] rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 py-3 border-b border-[#E2E2DC] bg-[#FAFAF8]">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#ECECE8] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-white text-[#141619] shadow-xs'
                  : 'text-[#5A6065] hover:text-[#141619]'
              }`}
            >
              Scheduled Viewings ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('shortlist')}
              className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'shortlist'
                  ? 'bg-white text-[#141619] shadow-xs'
                  : 'text-[#5A6065] hover:text-[#141619]'
              }`}
            >
              Shortlisted ({shortlistedResidences.length})
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {activeTab === 'bookings' ? (
            bookings.length === 0 ? (
              <div className="text-center py-12 px-4 border border-dashed border-[#D8D8D0] rounded-xl">
                <Calendar className="w-7 h-7 text-[#5A6065] mx-auto mb-2" aria-hidden="true" />
                <p className="font-serif text-xl text-[#141619]">No viewings scheduled yet</p>
                <p className="text-xs text-[#5A6065] mt-1 max-w-xs mx-auto">
                  Select any city-center residence from the map or catalog to reserve a private
                  accompanied tour.
                </p>
              </div>
            ) : (
              bookings.map((b) => {
                const isEditing = editingId === b.id;
                return (
                  <div
                    key={b.id}
                    className="p-4 bg-[#FAFAF8] border border-[#E2E2DC] rounded-xl space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-mono text-[#163A2E]">{b.reference}</p>
                        <h3 className="font-serif text-lg font-semibold text-[#141619] mt-0.5">
                          {b.residenceTitle}
                        </h3>
                        <p className="text-xs text-[#5A6065]">{b.residenceAddress}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCancelBooking(b.id)}
                        aria-label={`Cancel viewing ${b.reference}`}
                        className="p-1.5 text-[#5A6065] hover:text-red-700 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-xs text-[#141619] pt-2 border-t border-[#E2E2DC] flex items-center justify-between tabular-nums">
                      <span>
                        {b.date} · {b.timeSlot}
                      </span>
                      <span className="text-[#5A6065]">{b.viewingType}</span>
                    </div>

                    {isEditing ? (
                      <div className="pt-2 border-t border-[#E2E2DC] space-y-2.5">
                        <input
                          type="date"
                          min={new Date().toISOString().split('T')[0]}
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white border border-[#D8D8D0] rounded text-xs tabular-nums"
                        />
                        <div className="grid grid-cols-5 gap-1">
                          {RESCHEDULE_SLOTS.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setEditSlot(slot)}
                              className={`py-1.5 text-[11px] font-mono rounded border cursor-pointer ${
                                editSlot === slot
                                  ? 'bg-[#163A2E] text-white border-[#163A2E]'
                                  : 'bg-white text-[#141619] border-[#D8D8D0]'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (editDate) {
                                onRescheduleBooking(b.id, editDate, editSlot);
                                setEditingId(null);
                              }
                            }}
                            className="px-3 py-1.5 bg-[#163A2E] text-white text-xs font-medium rounded cursor-pointer"
                          >
                            Save Time
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 text-xs text-[#5A6065] hover:text-[#141619] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(b.id);
                          setEditDate(b.date);
                          setEditSlot(b.timeSlot);
                        }}
                        className="text-xs font-medium text-[#163A2E] hover:underline cursor-pointer"
                      >
                        Reschedule Date / Time
                      </button>
                    )}
                  </div>
                );
              })
            )
          ) : shortlistedResidences.length === 0 ? (
            <div className="text-center py-12 px-4 border border-dashed border-[#D8D8D0] rounded-xl">
              <Home className="w-7 h-7 text-[#5A6065] mx-auto mb-2" aria-hidden="true" />
              <p className="font-serif text-xl text-[#141619]">No shortlisted flats</p>
              <p className="text-xs text-[#5A6065] mt-1 max-w-xs mx-auto">
                Save residences while exploring the catalog to compare layouts and arrange
                back-to-back viewings.
              </p>
            </div>
          ) : (
            shortlistedResidences.map((res) => (
              <div
                key={res.id}
                className="flex gap-3.5 p-3 bg-[#FAFAF8] border border-[#E2E2DC] rounded-xl"
              >
                <div className="w-24 h-20 rounded-lg overflow-hidden bg-[#ECECE8] shrink-0 flex items-center justify-center">
                  {failedImages[res.id] ? (
                    <Home className="w-5 h-5 text-[#5A6065]" />
                  ) : (
                    <img
                      src={res.image}
                      alt={res.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [res.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-base font-semibold text-[#141619] truncate">
                        {res.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveShortlist(res.id)}
                        aria-label={`Remove ${res.title} from shortlist`}
                        className="text-[#5A6065] hover:text-red-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#5A6065] tabular-nums">
                      {res.district} · {res.priceLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspectResidence(res);
                      }}
                      className="text-xs font-medium text-[#141619] hover:underline cursor-pointer"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBookResidence(res);
                      }}
                      className="text-xs font-medium text-[#163A2E] hover:underline cursor-pointer"
                    >
                      Book Viewing
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

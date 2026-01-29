import { useState, useEffect, useCallback } from 'react';
import type { VenueData, SeatWithSection, Seat, Section, Row } from '@/types/venue';

const STORAGE_KEY = 'seating-map-selection';
const MAX_SELECTIONS = 8;

export function useSeatSelection(venueData: VenueData | null) {
  const [selectedSeats, setSelectedSeats] = useState<SeatWithSection[]>([]);
  const [focusedSeat, setFocusedSeat] = useState<SeatWithSection | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && venueData) {
      try {
        const savedIds: string[] = JSON.parse(saved);
        const seats = findSeatsByIds(venueData, savedIds);
        setSelectedSeats(seats.filter(s => s.status === 'available'));
      } catch (e) {
        console.error('Failed to load saved selection:', e);
      }
    }
    // Set initialized to true after attempting to load, or if no saved data/venueData yet
    // If venueData is null, we might not want to initialize yet if we depend on it to load seats?
    // Actually, if venueData is null, we can't load seats. So we should probably wait for venueData.
    if (venueData) {
      setIsInitialized(true);
    }
  }, [venueData]);

  // Save to localStorage when selection changes
  useEffect(() => {
    if (!isInitialized) return;

    const ids = selectedSeats.map(s => s.id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }, [selectedSeats, isInitialized]);

  const toggleSeat = useCallback((seat: SeatWithSection) => {
    if (seat.status !== 'available') return;

    setSelectedSeats(prev => {
      const isSelected = prev.some(s => s.id === seat.id);
      if (isSelected) {
        return prev.filter(s => s.id !== seat.id);
      } else if (prev.length < MAX_SELECTIONS) {
        return [...prev, seat];
      }
      return prev;
    });
  }, []);

  const removeSeat = useCallback((seatId: string) => {
    setSelectedSeats(prev => prev.filter(s => s.id !== seatId));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedSeats([]);
    setFocusedSeat(null);
  }, []);

  const isSelected = useCallback((seatId: string) => {
    return selectedSeats.some(s => s.id === seatId);
  }, [selectedSeats]);

  const canSelectMore = selectedSeats.length < MAX_SELECTIONS;

  const subtotal = venueData
    ? selectedSeats.reduce((sum, seat) => {
      const tier = venueData.priceTiers[seat.priceTier.toString()];
      return sum + (tier?.price || 0);
    }, 0)
    : 0;

  return {
    selectedSeats,
    focusedSeat,
    setFocusedSeat,
    toggleSeat,
    removeSeat,
    clearSelection,
    isSelected,
    canSelectMore,
    maxSelections: MAX_SELECTIONS,
    subtotal,
  };
}

function findSeatsByIds(venueData: VenueData, ids: string[]): SeatWithSection[] {
  const seats: SeatWithSection[] = [];
  const idSet = new Set(ids);

  for (const section of venueData.sections) {
    for (const row of section.rows) {
      for (const seat of row.seats) {
        if (idSet.has(seat.id)) {
          seats.push({
            ...seat,
            sectionId: section.id,
            sectionLabel: section.label,
            rowIndex: row.index,
          });
        }
      }
    }
  }

  return seats;
}

export function flattenSeats(venueData: VenueData): SeatWithSection[] {
  const seats: SeatWithSection[] = [];

  for (const section of venueData.sections) {
    for (const row of section.rows) {
      for (const seat of row.seats) {
        seats.push({
          ...seat,
          sectionId: section.id,
          sectionLabel: section.label,
          rowIndex: row.index,
        });
      }
    }
  }

  return seats;
}

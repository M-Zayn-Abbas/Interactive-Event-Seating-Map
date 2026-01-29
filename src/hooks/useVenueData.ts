import { useState, useEffect, useCallback } from 'react';
import type { VenueData, SeatStatus } from '@/types/venue';

export function useVenueData() {
  const [venueData, setVenueData] = useState<VenueData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadVenue() {
      try {
        const response = await fetch('/venue.json');
        if (!response.ok) {
          throw new Error('Failed to load venue data');
        }
        const data = await response.json();
        setVenueData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    }

    loadVenue();
  }, []);

  const updateSeatStatus = useCallback((seatId: string, newStatus: SeatStatus) => {
    setVenueData(prev => {
      if (!prev) return prev;

      const newSections = prev.sections.map(section => ({
        ...section,
        rows: section.rows.map(row => ({
          ...row,
          seats: row.seats.map(seat =>
            seat.id === seatId ? { ...seat, status: newStatus } : seat
          ),
        })),
      }));

      return { ...prev, sections: newSections };
    });
  }, []);

  return { venueData, isLoading, error, updateSeatStatus };
}

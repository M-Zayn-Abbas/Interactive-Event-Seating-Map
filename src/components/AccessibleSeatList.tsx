import React, { useMemo } from 'react';
import type { VenueData, SeatWithSection } from '@/types/venue';

interface AccessibleSeatListProps {
  venueData: VenueData;
  selectedSeatIds: Set<string>;
  onSeatSelect: (seat: SeatWithSection) => void;
  onSeatFocus: (seat: SeatWithSection | null) => void;
}

/**
 * Hidden accessible list of seats for keyboard navigation.
 * This provides screen reader users with a way to navigate and select seats.
 */
export function AccessibleSeatList({
  venueData,
  selectedSeatIds,
  onSeatSelect,
  onSeatFocus,
}: AccessibleSeatListProps) {
  const seats = useMemo(() => {
    const result: SeatWithSection[] = [];
    for (const section of venueData.sections) {
      for (const row of section.rows) {
        for (const seat of row.seats) {
          result.push({
            ...seat,
            sectionId: section.id,
            sectionLabel: section.label,
            rowIndex: row.index,
          });
        }
      }
    }
    return result;
  }, [venueData]);

  return (
    <div
      className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:inset-4 focus-within:bg-card focus-within:border focus-within:border-border focus-within:rounded-lg focus-within:p-4 focus-within:overflow-auto focus-within:z-50"
      role="listbox"
      aria-label="Seat selection list"
      tabIndex={-1}
    >
      <h2 className="font-semibold mb-2">Keyboard Seat Navigation</h2>
      <p className="text-sm text-muted-foreground mb-4">
        Use Tab to navigate, Enter or Space to select/deselect seats.
        Press Escape to return to the map.
      </p>
      <div className="space-y-1 max-h-96 overflow-auto">
        {seats.map(seat => {
          const isSelected = selectedSeatIds.has(seat.id);
          const isAvailable = seat.status === 'available';
          const tier = venueData.priceTiers[seat.priceTier.toString()];
          const price = tier?.price || 0;

          return (
            <button
              key={seat.id}
              role="option"
              aria-selected={isSelected}
              aria-disabled={!isAvailable && !isSelected}
              disabled={!isAvailable && !isSelected}
              className="w-full text-left px-3 py-2 rounded-md text-sm
                focus:outline-none focus:ring-2 focus:ring-ring focus:bg-accent
                hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed
                aria-selected:bg-primary/10 aria-selected:text-primary"
              onClick={() => {
                if (isAvailable || isSelected) {
                  onSeatSelect(seat);
                }
              }}
              onFocus={() => onSeatFocus(seat)}
              onBlur={() => onSeatFocus(null)}
              aria-label={`${seat.sectionLabel}, Row ${seat.rowIndex}, Seat ${seat.col}, $${price}, ${seat.status}${isSelected ? ', selected' : ''}`}
            >
              <span className="font-medium">{seat.sectionLabel}</span>
              <span className="text-muted-foreground">
                {' '}— Row {seat.rowIndex}, Seat {seat.col} — ${price} — {seat.status}
              </span>
              {isSelected && (
                <span className="ml-2 text-primary">(Selected)</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

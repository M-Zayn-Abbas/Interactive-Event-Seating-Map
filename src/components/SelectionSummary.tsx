import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Ticket } from 'lucide-react';
import type { SeatWithSection, VenueData } from '@/types/venue';
import { formatPrice } from '@/utils/seatUtils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface SelectionSummaryProps {
  selectedSeats: SeatWithSection[];
  venueData: VenueData;
  subtotal: number;
  maxSelections: number;
  onRemoveSeat: (seatId: string) => void;
  onClearAll: () => void;
}

export function SelectionSummary({
  selectedSeats,
  venueData,
  subtotal,
  maxSelections,
  onRemoveSeat,
  onClearAll,
}: SelectionSummaryProps) {
  const seatsWithPrices = useMemo(() => {
    return selectedSeats.map(seat => {
      const tier = venueData.priceTiers[seat.priceTier.toString()];
      return {
        ...seat,
        price: tier?.price || 0,
        tierLabel: tier?.label || 'Unknown',
      };
    });
  }, [selectedSeats, venueData]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Ticket className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-foreground">Your Selection</h2>
        </div>
        <span className="text-sm text-muted-foreground">
          {selectedSeats.length} / {maxSelections} seats
        </span>
      </div>

      <ScrollArea className="flex-1 p-4">
        <AnimatePresence mode="popLayout">
          {seatsWithPrices.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 text-muted-foreground"
            >
              <Ticket className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No seats selected</p>
              <p className="text-sm mt-1">Click on available seats to add them</p>
            </motion.div>
          ) : (
            <div className="space-y-2">
              {seatsWithPrices.map(seat => (
                <motion.div
                  key={seat.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8, x: -20 }}
                  className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-seat-selected flex-shrink-0" />
                      <span className="font-medium text-sm truncate">
                        {seat.sectionLabel}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 ml-5">
                      Row {seat.rowIndex}, Seat {seat.col} • {seat.tierLabel}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-semibold text-sm">
                      {formatPrice(seat.price)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={() => onRemoveSeat(seat.id)}
                      aria-label={`Remove seat ${seat.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </ScrollArea>

      {selectedSeats.length > 0 && (
        <div className="p-4 border-t border-border space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="text-xl font-bold text-foreground">
              {formatPrice(subtotal)}
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClearAll}
            >
              Clear All
            </Button>
            <Button className="flex-1">
              Checkout
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

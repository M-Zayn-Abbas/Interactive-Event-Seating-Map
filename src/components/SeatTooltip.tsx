import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { SeatWithSection, VenueData } from '@/types/venue';
import { formatPrice, getSeatStatusColor } from '@/utils/seatUtils';
import { useTheme } from '@/components/ThemeProvider';

interface SeatTooltipProps {
  seat: SeatWithSection | null;
  venueData: VenueData | null;
  position: { x: number; y: number };
  isSelected: boolean;
}

export function SeatTooltip({ seat, venueData, position, isSelected }: SeatTooltipProps) {
  const { resolvedTheme } = useTheme();

  if (!seat || !venueData) return null;

  const tier = venueData.priceTiers[seat.priceTier.toString()];
  const price = tier?.price || 0;
  const tierLabel = tier?.label || 'Unknown';

  const statusLabels: Record<string, string> = {
    available: 'Available',
    reserved: 'Reserved',
    sold: 'Sold',
    held: 'Temporarily Held',
    selected: 'Selected',
  };

  const displayStatus = isSelected ? 'selected' : seat.status;
  const statusColor = getSeatStatusColor(displayStatus, resolvedTheme === 'dark');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 10 }}
        className="fixed z-50 pointer-events-none"
        style={{
          left: position.x,
          top: position.y - 10,
          transform: 'translate(-50%, -100%)',
        }}
      >
        <div className="bg-popover border border-border rounded-lg shadow-lg p-3 min-w-[180px]">
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: statusColor }}
            />
            <span className="font-semibold text-sm text-foreground">
              {seat.sectionLabel}
            </span>
          </div>
          
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Row</span>
              <span className="text-foreground">{seat.rowIndex}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Seat</span>
              <span className="text-foreground">{seat.col}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tier</span>
              <span className="text-foreground">{tierLabel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Price</span>
              <span className="font-semibold text-foreground">{formatPrice(price)}</span>
            </div>
            <div className="flex justify-between items-center pt-1 border-t border-border mt-2">
              <span className="text-muted-foreground">Status</span>
              <span
                className="font-medium text-xs px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: statusColor + '20',
                  color: statusColor,
                }}
              >
                {statusLabels[displayStatus]}
              </span>
            </div>
          </div>

          {seat.status === 'available' && !isSelected && (
            <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground text-center">
              Click to select
            </div>
          )}
        </div>
        
        {/* Arrow */}
        <div className="absolute left-1/2 -translate-x-1/2 top-full">
          <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-popover" />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

import React from 'react';
import { getSeatStatusColor, getTierColor } from '@/utils/seatUtils';
import { useTheme } from '@/components/ThemeProvider';
import type { VenueData } from '@/types/venue';

interface MapLegendProps {
  venueData: VenueData;
  showHeatMap: boolean;
}

export function MapLegend({ venueData, showHeatMap }: MapLegendProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const statusItems = [
    { key: 'available', label: 'Available' },
    { key: 'selected', label: 'Selected' },
    { key: 'reserved', label: 'Reserved' },
    { key: 'sold', label: 'Sold' },
    { key: 'held', label: 'Held' },
  ];

  const tierItems = Object.entries(venueData.priceTiers).map(([key, tier]) => ({
    key: parseInt(key),
    label: `${tier.label} ($${tier.price})`,
  }));

  return (
    <div className="absolute top-4 left-4 bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-lg p-3 z-10">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
        {showHeatMap ? 'Price Tiers' : 'Seat Status'}
      </h3>
      <div className="space-y-1.5">
        {showHeatMap
          ? tierItems.map(item => (
              <div key={item.key} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: getTierColor(item.key, isDark) }}
                />
                <span className="text-xs text-foreground">{item.label}</span>
              </div>
            ))
          : statusItems.map(item => (
              <div key={item.key} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: getSeatStatusColor(item.key, isDark) }}
                />
                <span className="text-xs text-foreground">{item.label}</span>
              </div>
            ))}
      </div>
    </div>
  );
}

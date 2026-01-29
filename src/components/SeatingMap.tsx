import React, { useRef, useCallback, useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

import { useVenueData } from '@/hooks/useVenueData';
import { useSeatSelection, flattenSeats } from '@/hooks/useSeatSelection';
import { useZoomPan } from '@/hooks/useZoomPan';
import { useWebSocketSimulation } from '@/hooks/useWebSocket';
import { findAdjacentSeats } from '@/utils/seatUtils';

import { SeatingCanvas } from '@/components/SeatingCanvas';
import { SelectionSummary } from '@/components/SelectionSummary';
import { SeatTooltip } from '@/components/SeatTooltip';
import { MapControls } from '@/components/MapControls';
import { MapLegend } from '@/components/MapLegend';
import { Header } from '@/components/Header';
import { AccessibleSeatList } from '@/components/AccessibleSeatList';

import type { SeatWithSection, SeatStatus } from '@/types/venue';

export function SeatingMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showHeatMap, setShowHeatMap] = useState(false);
  const [hoveredSeat, setHoveredSeat] = useState<SeatWithSection | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [animatingSeatIds, setAnimatingSeatIds] = useState<Set<string>>(new Set());

  // Data hooks
  const { venueData, isLoading, error, updateSeatStatus } = useVenueData();
  const {
    selectedSeats,
    focusedSeat,
    setFocusedSeat,
    toggleSeat,
    removeSeat,
    clearSelection,
    isSelected,
    canSelectMore,
    maxSelections,
    subtotal,
  } = useSeatSelection(venueData);

  // Transform hook
  const {
    transform,
    zoomIn,
    zoomOut,
    resetView,
    handlers: zoomPanHandlers,
  } = useZoomPan({
    containerRef: containerRef as React.RefObject<HTMLElement>,
    mapWidth: venueData?.map.width || 1024,
    mapHeight: venueData?.map.height || 768,
  });

  // WebSocket simulation
  const handleSeatUpdate = useCallback((seatId: string, newStatus: SeatStatus) => {
    // Check if this seat is selected by the user
    if (isSelected(seatId)) {
      if (newStatus !== 'available') {
        // Someone else got the seat, remove from selection
        removeSeat(seatId);
        toast.warning(`Seat ${seatId} is no longer available`, {
          description: 'It has been removed from your selection.',
        });
      }
    }

    // Add to animating set
    setAnimatingSeatIds(prev => new Set(prev).add(seatId));
    
    // Remove from animating after animation completes
    setTimeout(() => {
      setAnimatingSeatIds(prev => {
        const next = new Set(prev);
        next.delete(seatId);
        return next;
      });
    }, 500);

    updateSeatStatus(seatId, newStatus);
  }, [isSelected, removeSeat, updateSeatStatus]);

  const { isConnected } = useWebSocketSimulation(venueData, handleSeatUpdate);

  // Calculate seat statistics
  const { totalSeats, availableSeats } = useMemo(() => {
    if (!venueData) return { totalSeats: 0, availableSeats: 0 };
    
    let total = 0;
    let available = 0;
    
    for (const section of venueData.sections) {
      for (const row of section.rows) {
        total += row.seats.length;
        available += row.seats.filter(s => s.status === 'available').length;
      }
    }
    
    return { totalSeats: total, availableSeats: available };
  }, [venueData]);

  // Selected seat IDs as a set
  const selectedSeatIds = useMemo(
    () => new Set(selectedSeats.map(s => s.id)),
    [selectedSeats]
  );

  // Handle seat click
  const handleSeatClick = useCallback((seat: SeatWithSection) => {
    if (seat.status !== 'available' && !isSelected(seat.id)) {
      toast.error('This seat is not available', {
        description: `Status: ${seat.status}`,
      });
      return;
    }

    if (!canSelectMore && !isSelected(seat.id)) {
      toast.warning(`Maximum ${maxSelections} seats allowed`, {
        description: 'Remove a seat to add another.',
      });
      return;
    }

    toggleSeat(seat);
    
    if (!isSelected(seat.id)) {
      toast.success(`Added seat ${seat.id}`, {
        description: `${seat.sectionLabel}, Row ${seat.rowIndex}`,
      });
    }
  }, [canSelectMore, isSelected, maxSelections, toggleSeat]);

  // Handle seat hover
  const handleSeatHover = useCallback((seat: SeatWithSection | null, event?: React.MouseEvent) => {
    setHoveredSeat(seat);
    if (seat && event) {
      setTooltipPosition({ x: event.clientX, y: event.clientY });
    }
  }, []);

  // Handle mouse move for tooltip position
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (hoveredSeat) {
      setTooltipPosition({ x: e.clientX, y: e.clientY });
    }
  }, [hoveredSeat]);

  // Find adjacent seats
  const handleFindAdjacent = useCallback((count: number) => {
    if (!venueData) return;

    const result = findAdjacentSeats(venueData, count, selectedSeatIds);
    
    if (result) {
      result.seats.forEach(seat => {
        if (!isSelected(seat.id)) {
          toggleSeat(seat);
        }
      });
      toast.success(`Found ${count} adjacent seats!`, {
        description: `${result.seats[0].sectionLabel}, Row ${result.rowIndex}`,
      });
    } else {
      toast.error('No adjacent seats found', {
        description: `Could not find ${count} seats together.`,
      });
    }
  }, [venueData, selectedSeatIds, isSelected, toggleSeat]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading venue...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !venueData) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-4" />
          <p className="text-foreground font-medium">Failed to load venue</p>
          <p className="text-muted-foreground text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header
        venueName={venueData.name}
        totalSeats={totalSeats}
        availableSeats={availableSeats}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Main map area */}
        <div className="flex-1 relative overflow-hidden">
          {/* Map container */}
          <div
            ref={containerRef}
            className="w-full h-full touch-pan"
            onMouseMove={handleMouseMove}
            {...zoomPanHandlers}
          >
            <SeatingCanvas
              venueData={venueData}
              transform={transform}
              selectedSeatIds={selectedSeatIds}
              focusedSeatId={focusedSeat?.id || null}
              showHeatMap={showHeatMap}
              onSeatClick={handleSeatClick}
              onSeatHover={(seat) => handleSeatHover(seat)}
              animatingSeatIds={animatingSeatIds}
            />
          </div>

          {/* Legend */}
          <MapLegend venueData={venueData} showHeatMap={showHeatMap} />

          {/* Controls */}
          <MapControls
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onResetView={resetView}
            showHeatMap={showHeatMap}
            onToggleHeatMap={() => setShowHeatMap(!showHeatMap)}
            onFindAdjacent={handleFindAdjacent}
            canSelectMore={canSelectMore}
            remainingSlots={maxSelections - selectedSeats.length}
            isConnected={isConnected}
          />

          {/* Tooltip */}
          <SeatTooltip
            seat={hoveredSeat}
            venueData={venueData}
            position={tooltipPosition}
            isSelected={hoveredSeat ? isSelected(hoveredSeat.id) : false}
          />

          {/* Accessible seat list (hidden visually, available to screen readers) */}
          <AccessibleSeatList
            venueData={venueData}
            selectedSeatIds={selectedSeatIds}
            onSeatSelect={handleSeatClick}
            onSeatFocus={setFocusedSeat}
          />
        </div>

        {/* Selection summary sidebar */}
        <motion.aside
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-80 border-l border-border bg-card hidden lg:flex flex-col"
        >
          <SelectionSummary
            selectedSeats={selectedSeats}
            venueData={venueData}
            subtotal={subtotal}
            maxSelections={maxSelections}
            onRemoveSeat={removeSeat}
            onClearAll={clearSelection}
          />
        </motion.aside>
      </div>

      {/* Mobile selection summary */}
      <AnimatePresence>
        {selectedSeats.length > 0 && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4 safe-area-inset-bottom"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''} selected
                </p>
                <p className="text-xl font-bold text-foreground">
                  ${subtotal.toFixed(2)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={clearSelection}
                  className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Clear
                </button>
                <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium">
                  Checkout
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

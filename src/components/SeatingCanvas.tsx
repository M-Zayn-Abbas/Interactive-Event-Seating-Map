import React, { useRef, useEffect, useCallback, useState, useMemo } from 'react';
import type { VenueData, SeatWithSection, ViewTransform } from '@/types/venue';
import { getSeatAtPosition, getSeatStatusColor, getTierColor } from '@/utils/seatUtils';
import { useTheme } from '@/components/ThemeProvider';

interface SeatingCanvasProps {
  venueData: VenueData;
  transform: ViewTransform;
  selectedSeatIds: Set<string>;
  focusedSeatId: string | null;
  showHeatMap: boolean;
  onSeatClick: (seat: SeatWithSection) => void;
  onSeatHover: (seat: SeatWithSection | null) => void;
  animatingSeatIds: Set<string>;
}

const SEAT_RADIUS = 10;
const SEAT_SPACING = 30;

export const SeatingCanvas = React.memo(function SeatingCanvas({
  venueData,
  transform,
  selectedSeatIds,
  focusedSeatId,
  showHeatMap,
  onSeatClick,
  onSeatHover,
  animatingSeatIds,
}: SeatingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const animationFrameRef = useRef<number>();
  const [animationProgress, setAnimationProgress] = useState<Map<string, number>>(new Map());

  // Pre-compute flat seat list for faster lookups
  const seatMap = useMemo(() => {
    const map = new Map<string, SeatWithSection>();
    for (const section of venueData.sections) {
      for (const row of section.rows) {
        for (const seat of row.seats) {
          map.set(seat.id, {
            ...seat,
            sectionId: section.id,
            sectionLabel: section.label,
            rowIndex: row.index,
          });
        }
      }
    }
    return map;
  }, [venueData]);

  // Animation loop for seat status changes
  useEffect(() => {
    if (animatingSeatIds.size === 0) {
      setAnimationProgress(new Map());
      return;
    }

    const startTime = Date.now();
    const duration = 500; // 500ms animation

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const newProgress = new Map<string, number>();
      animatingSeatIds.forEach(id => {
        newProgress.set(id, progress);
      });
      setAnimationProgress(newProgress);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [animatingSeatIds]);

  // Main render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match display size
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    // Clear canvas
    ctx.fillStyle = isDark ? 'hsl(222, 47%, 8%)' : 'hsl(210, 20%, 96%)';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Apply transform
    ctx.save();
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.scale, transform.scale);

    // Draw stage
    const stageWidth = 300;
    const stageHeight = 60;
    const stageX = (venueData.map.width - stageWidth) / 2;
    const stageY = 30;
    
    ctx.fillStyle = isDark ? 'hsl(217, 33%, 25%)' : 'hsl(222, 47%, 11%)';
    ctx.beginPath();
    ctx.roundRect(stageX, stageY, stageWidth, stageHeight, 8);
    ctx.fill();
    
    ctx.fillStyle = isDark ? 'hsl(210, 40%, 98%)' : 'hsl(210, 40%, 98%)';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('STAGE', stageX + stageWidth / 2, stageY + stageHeight / 2);

    // Draw section labels
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = isDark ? 'hsl(215, 20%, 65%)' : 'hsl(215, 16%, 47%)';
    for (const section of venueData.sections) {
      // Find section bounds
      let minX = Infinity, maxX = -Infinity, minY = Infinity;
      for (const row of section.rows) {
        for (const seat of row.seats) {
          minX = Math.min(minX, seat.x);
          maxX = Math.max(maxX, seat.x);
          minY = Math.min(minY, seat.y);
        }
      }
      ctx.fillText(section.label, (minX + maxX) / 2, minY - 20);
    }

    // Draw seats
    for (const section of venueData.sections) {
      for (const row of section.rows) {
        for (const seat of row.seats) {
          const isSelected = selectedSeatIds.has(seat.id);
          const isFocused = focusedSeatId === seat.id;
          const animProgress = animationProgress.get(seat.id) ?? 0;
          const isAnimating = animProgress > 0 && animProgress < 1;
          
          // Get seat color
          let fillColor: string;
          if (isSelected) {
            fillColor = getSeatStatusColor('selected', isDark);
          } else if (showHeatMap) {
            fillColor = getTierColor(seat.priceTier, isDark);
          } else {
            fillColor = getSeatStatusColor(seat.status, isDark);
          }

          // Calculate radius with animation
          let radius = SEAT_RADIUS;
          if (isAnimating) {
            // Pulse effect: grow then shrink
            const pulseProgress = Math.sin(animProgress * Math.PI);
            radius = SEAT_RADIUS * (1 + pulseProgress * 0.5);
          }
          if (isFocused) {
            radius = SEAT_RADIUS * 1.3;
          }

          // Draw seat
          ctx.beginPath();
          ctx.arc(seat.x, seat.y, radius, 0, Math.PI * 2);
          
          // Apply alpha for animating seats
          if (isAnimating) {
            ctx.globalAlpha = 0.5 + animProgress * 0.5;
          } else {
            ctx.globalAlpha = 1;
          }
          
          ctx.fillStyle = fillColor;
          ctx.fill();

          // Draw border for focused/selected seats
          if (isFocused || isSelected) {
            ctx.strokeStyle = isDark ? 'hsl(210, 40%, 98%)' : 'hsl(222, 47%, 11%)';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          ctx.globalAlpha = 1;
        }
      }
    }

    ctx.restore();
  }, [venueData, transform, selectedSeatIds, focusedSeatId, showHeatMap, isDark, animationProgress]);

  // Handle canvas interactions
  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const seat = getSeatAtPosition(venueData, x, y, transform, SEAT_RADIUS);
    if (seat) {
      onSeatClick(seat);
    }
  }, [venueData, transform, onSeatClick]);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const seat = getSeatAtPosition(venueData, x, y, transform, SEAT_RADIUS);
    onSeatHover(seat);
    
    // Change cursor based on seat availability
    if (seat && seat.status === 'available') {
      canvas.style.cursor = 'pointer';
    } else if (seat) {
      canvas.style.cursor = 'not-allowed';
    } else {
      canvas.style.cursor = 'grab';
    }
  }, [venueData, transform, onSeatHover]);

  const handleCanvasMouseLeave = useCallback(() => {
    onSeatHover(null);
  }, [onSeatHover]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      onClick={handleCanvasClick}
      onMouseMove={handleCanvasMouseMove}
      onMouseLeave={handleCanvasMouseLeave}
      aria-label="Seating map canvas"
    />
  );
});

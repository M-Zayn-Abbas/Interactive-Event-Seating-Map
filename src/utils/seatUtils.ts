import type { VenueData, SeatWithSection, Section, Row, Seat } from '@/types/venue';

interface AdjacentResult {
  seats: SeatWithSection[];
  sectionId: string;
  rowIndex: number;
  startCol: number;
}

/**
 * Find N adjacent available seats in the venue.
 * Prioritizes lower price tiers and better row positions.
 */
export function findAdjacentSeats(
  venueData: VenueData,
  count: number,
  selectedSeatIds: Set<string>
): AdjacentResult | null {
  if (count <= 0 || count > 8) return null;

  const results: AdjacentResult[] = [];

  for (const section of venueData.sections) {
    for (const row of section.rows) {
      // Sort seats by column to ensure adjacency check works correctly
      const sortedSeats = [...row.seats].sort((a, b) => a.col - b.col);
      
      // Sliding window to find adjacent available seats
      let start = 0;
      let availableCount = 0;
      
      for (let end = 0; end < sortedSeats.length; end++) {
        const seat = sortedSeats[end];
        const isAvailable = seat.status === 'available' && !selectedSeatIds.has(seat.id);
        
        // Check if this seat is adjacent to the previous one
        const isAdjacent = end === 0 || sortedSeats[end].col === sortedSeats[end - 1].col + 1;
        
        if (isAvailable && isAdjacent) {
          availableCount++;
          
          if (availableCount >= count) {
            // Found a valid group
            const groupSeats: SeatWithSection[] = [];
            for (let i = start; i <= end; i++) {
              if (groupSeats.length < count) {
                const s = sortedSeats[i];
                if (s.status === 'available' && !selectedSeatIds.has(s.id)) {
                  groupSeats.push({
                    ...s,
                    sectionId: section.id,
                    sectionLabel: section.label,
                    rowIndex: row.index,
                  });
                }
              }
            }
            
            if (groupSeats.length === count) {
              results.push({
                seats: groupSeats,
                sectionId: section.id,
                rowIndex: row.index,
                startCol: groupSeats[0].col,
              });
            }
          }
        } else if (!isAvailable || !isAdjacent) {
          // Reset window
          if (isAvailable) {
            start = end;
            availableCount = 1;
          } else {
            start = end + 1;
            availableCount = 0;
          }
        }
      }
    }
  }

  if (results.length === 0) return null;

  // Sort by price tier (prefer cheaper), then by row (prefer front)
  results.sort((a, b) => {
    const aTier = a.seats[0].priceTier;
    const bTier = b.seats[0].priceTier;
    if (aTier !== bTier) return aTier - bTier;
    return a.rowIndex - b.rowIndex;
  });

  return results[0];
}

/**
 * Get seat at a specific position in the map
 */
export function getSeatAtPosition(
  venueData: VenueData,
  x: number,
  y: number,
  transform: { x: number; y: number; scale: number },
  seatRadius: number = 10
): SeatWithSection | null {
  // Convert screen coordinates to map coordinates
  const mapX = (x - transform.x) / transform.scale;
  const mapY = (y - transform.y) / transform.scale;

  for (const section of venueData.sections) {
    for (const row of section.rows) {
      for (const seat of row.seats) {
        const distance = Math.hypot(mapX - seat.x, mapY - seat.y);
        if (distance <= seatRadius) {
          return {
            ...seat,
            sectionId: section.id,
            sectionLabel: section.label,
            rowIndex: row.index,
          };
        }
      }
    }
  }

  return null;
}

/**
 * Format price for display
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

/**
 * Get color for seat status
 */
export function getSeatStatusColor(status: string, isDark: boolean = false): string {
  const colors = {
    available: isDark ? 'hsl(142, 76%, 46%)' : 'hsl(142, 76%, 36%)',
    selected: isDark ? 'hsl(45, 93%, 57%)' : 'hsl(45, 93%, 47%)',
    reserved: isDark ? 'hsl(215, 20%, 55%)' : 'hsl(215, 16%, 47%)',
    sold: isDark ? 'hsl(0, 70%, 50%)' : 'hsl(0, 84%, 60%)',
    held: isDark ? 'hsl(271, 81%, 60%)' : 'hsl(271, 91%, 65%)',
  };
  return colors[status as keyof typeof colors] || colors.available;
}

/**
 * Get color for price tier (heat map)
 */
export function getTierColor(tier: number, isDark: boolean = false): string {
  const colors = {
    1: isDark ? 'hsl(0, 70%, 55%)' : 'hsl(0, 84%, 60%)',      // Premium - Red
    2: isDark ? 'hsl(25, 85%, 55%)' : 'hsl(25, 95%, 53%)',    // Standard - Orange
    3: isDark ? 'hsl(45, 83%, 55%)' : 'hsl(45, 93%, 47%)',    // Upper - Yellow
    4: isDark ? 'hsl(142, 66%, 45%)' : 'hsl(142, 76%, 36%)',  // Economy - Green
  };
  return colors[tier as keyof typeof colors] || colors[4];
}

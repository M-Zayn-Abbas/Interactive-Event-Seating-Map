import { useState, useEffect, useCallback, useRef } from 'react';
import type { VenueData, SeatStatus, WebSocketMessage } from '@/types/venue';

// Simulated WebSocket for demo purposes
// In production, replace with actual WebSocket connection

const SIMULATION_INTERVAL = 3000; // Update every 3 seconds

export function useWebSocketSimulation(
  venueData: VenueData | null,
  onSeatUpdate: (seatId: string, newStatus: SeatStatus) => void
) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<WebSocketMessage | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const allSeatIdsRef = useRef<string[]>([]);

  // Extract all seat IDs when venue data changes
  useEffect(() => {
    if (venueData) {
      const seatIds: string[] = [];
      for (const section of venueData.sections) {
        for (const row of section.rows) {
          for (const seat of row.seats) {
            seatIds.push(seat.id);
          }
        }
      }
      allSeatIdsRef.current = seatIds;
    }
  }, [venueData]);

  const simulateUpdate = useCallback(() => {
    if (!venueData || allSeatIdsRef.current.length === 0) return;

    // Randomly pick a seat to update
    const randomIndex = Math.floor(Math.random() * allSeatIdsRef.current.length);
    const seatId = allSeatIdsRef.current[randomIndex];
    
    // Random new status (weighted towards available/reserved)
    const statuses: SeatStatus[] = ['available', 'available', 'reserved', 'reserved', 'sold', 'held'];
    const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
    
    const message: WebSocketMessage = {
      type: 'seat_update',
      seatId,
      status: newStatus,
    };
    
    setLastUpdate(message);
    onSeatUpdate(seatId, newStatus);
  }, [venueData, onSeatUpdate]);

  const connect = useCallback(() => {
    if (intervalRef.current) return;
    
    setIsConnected(true);
    intervalRef.current = setInterval(simulateUpdate, SIMULATION_INTERVAL);
  }, [simulateUpdate]);

  const disconnect = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsConnected(false);
  }, []);

  // Auto-connect when venue data is available
  useEffect(() => {
    if (venueData) {
      connect();
    }
    return () => disconnect();
  }, [venueData, connect, disconnect]);

  return {
    isConnected,
    lastUpdate,
    connect,
    disconnect,
  };
}

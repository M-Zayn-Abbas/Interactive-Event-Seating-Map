export type SeatStatus = 'available' | 'reserved' | 'sold' | 'held';

export interface Seat {
  id: string;
  col: number;
  x: number;
  y: number;
  priceTier: number;
  status: SeatStatus;
}

export interface Row {
  index: number;
  seats: Seat[];
}

export interface SectionTransform {
  x: number;
  y: number;
  scale: number;
}

export interface Section {
  id: string;
  label: string;
  transform: SectionTransform;
  rows: Row[];
}

export interface PriceTier {
  price: number;
  label: string;
}

export interface VenueMap {
  width: number;
  height: number;
}

export interface VenueData {
  venueId: string;
  name: string;
  map: VenueMap;
  priceTiers: Record<string, PriceTier>;
  sections: Section[];
}

export interface SeatWithSection extends Seat {
  sectionId: string;
  sectionLabel: string;
  rowIndex: number;
}

export interface ViewTransform {
  x: number;
  y: number;
  scale: number;
}

export interface WebSocketMessage {
  type: 'seat_update';
  seatId: string;
  status: SeatStatus;
}

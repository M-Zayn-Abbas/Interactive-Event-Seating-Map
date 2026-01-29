import React from 'react';
import { MapPin } from 'lucide-react';

interface HeaderProps {
  venueName: string;
  totalSeats: number;
  availableSeats: number;
}

export function Header({ venueName, totalSeats, availableSeats }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <MapPin className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-foreground">{venueName}</h1>
          <p className="text-xs text-muted-foreground">
            {availableSeats.toLocaleString()} of {totalSeats.toLocaleString()} seats available
          </p>
        </div>
      </div>
      
      <div className="hidden sm:flex items-center gap-4 text-sm text-muted-foreground">
        <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">
          Scroll to zoom
        </kbd>
        <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">
          Drag to pan
        </kbd>
        <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">
          Tab to navigate
        </kbd>
      </div>
    </header>
  );
}

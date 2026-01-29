import React, { useState } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Thermometer, 
  Users, 
  Moon, 
  Sun,
  Wifi,
  WifiOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useTheme } from '@/components/ThemeProvider';
import { Toggle } from '@/components/ui/toggle';

interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  showHeatMap: boolean;
  onToggleHeatMap: () => void;
  onFindAdjacent: (count: number) => void;
  canSelectMore: boolean;
  remainingSlots: number;
  isConnected: boolean;
}

export function MapControls({
  onZoomIn,
  onZoomOut,
  onResetView,
  showHeatMap,
  onToggleHeatMap,
  onFindAdjacent,
  canSelectMore,
  remainingSlots,
  isConnected,
}: MapControlsProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [adjacentCount, setAdjacentCount] = useState([2]);

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="absolute bottom-4 left-4 flex flex-col gap-2 z-10">
      {/* Zoom controls */}
      <div className="flex flex-col bg-card border border-border rounded-lg shadow-lg overflow-hidden">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-none border-b border-border"
              onClick={onZoomIn}
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Zoom In</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-none border-b border-border"
              onClick={onZoomOut}
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Zoom Out</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-none"
              onClick={onResetView}
              aria-label="Reset view"
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Reset View</TooltipContent>
        </Tooltip>
      </div>

      {/* Feature controls */}
      <div className="flex flex-col bg-card border border-border rounded-lg shadow-lg overflow-hidden">
        <Tooltip>
          <TooltipTrigger asChild>
            <Toggle
              pressed={showHeatMap}
              onPressedChange={onToggleHeatMap}
              className="h-10 w-10 rounded-none border-b border-border data-[state=on]:bg-primary/10"
              aria-label="Toggle heat map"
            >
              <Thermometer className="w-4 h-4" />
            </Toggle>
          </TooltipTrigger>
          <TooltipContent side="right">
            {showHeatMap ? 'Hide' : 'Show'} Price Heat Map
          </TooltipContent>
        </Tooltip>

        <Popover>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-none border-b border-border"
                  disabled={!canSelectMore}
                  aria-label="Find adjacent seats"
                >
                  <Users className="w-4 h-4" />
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent side="right">Find Adjacent Seats</TooltipContent>
          </Tooltip>
          <PopoverContent side="right" className="w-64">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-sm mb-2">Find Adjacent Seats</h4>
                <p className="text-xs text-muted-foreground">
                  Find {adjacentCount[0]} seats together
                </p>
              </div>
              <div className="space-y-2">
                <Slider
                  value={adjacentCount}
                  onValueChange={setAdjacentCount}
                  min={2}
                  max={Math.min(8, remainingSlots)}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>2</span>
                  <span>{Math.min(8, remainingSlots)}</span>
                </div>
              </div>
              <Button
                size="sm"
                className="w-full"
                onClick={() => onFindAdjacent(adjacentCount[0])}
              >
                Find Seats
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-none"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            {resolvedTheme === 'dark' ? 'Light' : 'Dark'} Mode
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Connection status */}
      <div className="bg-card border border-border rounded-lg shadow-lg p-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-2 text-xs">
              {isConnected ? (
                <>
                  <Wifi className="w-3 h-3 text-seat-available" />
                  <span className="text-muted-foreground">Live</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3 text-muted-foreground" />
                  <span className="text-muted-foreground">Offline</span>
                </>
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent side="right">
            {isConnected ? 'Real-time updates active' : 'Disconnected'}
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}

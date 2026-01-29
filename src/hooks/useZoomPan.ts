import { useState, useCallback, useRef, useEffect } from 'react';
import type { ViewTransform } from '@/types/venue';

const MIN_SCALE = 0.5;
const MAX_SCALE = 4;
const ZOOM_SENSITIVITY = 0.001;
const TOUCH_ZOOM_SENSITIVITY = 0.01;

interface UseZoomPanOptions {
  containerRef: React.RefObject<HTMLElement>;
  mapWidth: number;
  mapHeight: number;
}

export function useZoomPan({ containerRef, mapWidth, mapHeight }: UseZoomPanOptions) {
  const [transform, setTransform] = useState<ViewTransform>({ x: 0, y: 0, scale: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const lastPanPoint = useRef({ x: 0, y: 0 });
  const lastTouchDistance = useRef<number | null>(null);
  const lastTouchCenter = useRef<{ x: number; y: number } | null>(null);

  // Center the map initially
  useEffect(() => {
    if (containerRef.current && mapWidth && mapHeight) {
      const container = containerRef.current;
      const containerRect = container.getBoundingClientRect();
      
      // Calculate scale to fit the map in the container with padding
      const scaleX = (containerRect.width * 0.9) / mapWidth;
      const scaleY = (containerRect.height * 0.9) / mapHeight;
      const initialScale = Math.min(scaleX, scaleY, 1);
      
      // Center the map
      const x = (containerRect.width - mapWidth * initialScale) / 2;
      const y = (containerRect.height - mapHeight * initialScale) / 2;
      
      setTransform({ x, y, scale: initialScale });
    }
  }, [containerRef, mapWidth, mapHeight]);

  const zoomTo = useCallback((newScale: number, centerX?: number, centerY?: number) => {
    setTransform(prev => {
      const clampedScale = Math.min(Math.max(newScale, MIN_SCALE), MAX_SCALE);
      
      if (centerX !== undefined && centerY !== undefined) {
        // Zoom towards the cursor/touch point
        const scaleRatio = clampedScale / prev.scale;
        const newX = centerX - (centerX - prev.x) * scaleRatio;
        const newY = centerY - (centerY - prev.y) * scaleRatio;
        return { x: newX, y: newY, scale: clampedScale };
      }
      
      return { ...prev, scale: clampedScale };
    });
  }, []);

  const zoomIn = useCallback(() => {
    zoomTo(transform.scale * 1.2);
  }, [transform.scale, zoomTo]);

  const zoomOut = useCallback(() => {
    zoomTo(transform.scale / 1.2);
  }, [transform.scale, zoomTo]);

  const resetView = useCallback(() => {
    if (containerRef.current) {
      const container = containerRef.current;
      const containerRect = container.getBoundingClientRect();
      
      const scaleX = (containerRect.width * 0.9) / mapWidth;
      const scaleY = (containerRect.height * 0.9) / mapHeight;
      const initialScale = Math.min(scaleX, scaleY, 1);
      
      const x = (containerRect.width - mapWidth * initialScale) / 2;
      const y = (containerRect.height - mapHeight * initialScale) / 2;
      
      setTransform({ x, y, scale: initialScale });
    }
  }, [containerRef, mapWidth, mapHeight]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = -e.deltaY * ZOOM_SENSITIVITY;
    const newScale = transform.scale * (1 + delta);
    
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = e.clientX - rect.left;
    const centerY = e.clientY - rect.top;
    
    zoomTo(newScale, centerX, centerY);
  }, [transform.scale, zoomTo]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0) { // Left click
      setIsPanning(true);
      lastPanPoint.current = { x: e.clientX, y: e.clientY };
    }
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      const dx = e.clientX - lastPanPoint.current.x;
      const dy = e.clientY - lastPanPoint.current.y;
      lastPanPoint.current = { x: e.clientX, y: e.clientY };
      
      setTransform(prev => ({
        ...prev,
        x: prev.x + dx,
        y: prev.y + dy,
      }));
    }
  }, [isPanning]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
      lastTouchDistance.current = distance;
      lastTouchCenter.current = {
        x: (touch1.clientX + touch2.clientX) / 2,
        y: (touch1.clientY + touch2.clientY) / 2,
      };
    } else if (e.touches.length === 1) {
      setIsPanning(true);
      lastPanPoint.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastTouchDistance.current !== null) {
      e.preventDefault();
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
      const delta = (distance - lastTouchDistance.current) * TOUCH_ZOOM_SENSITIVITY;
      lastTouchDistance.current = distance;
      
      const centerX = (touch1.clientX + touch2.clientX) / 2;
      const centerY = (touch1.clientY + touch2.clientY) / 2;
      
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const newScale = transform.scale * (1 + delta);
      zoomTo(newScale, centerX - rect.left, centerY - rect.top);
    } else if (e.touches.length === 1 && isPanning) {
      const dx = e.touches[0].clientX - lastPanPoint.current.x;
      const dy = e.touches[0].clientY - lastPanPoint.current.y;
      lastPanPoint.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      
      setTransform(prev => ({
        ...prev,
        x: prev.x + dx,
        y: prev.y + dy,
      }));
    }
  }, [isPanning, transform.scale, zoomTo]);

  const handleTouchEnd = useCallback(() => {
    setIsPanning(false);
    lastTouchDistance.current = null;
    lastTouchCenter.current = null;
  }, []);

  return {
    transform,
    setTransform,
    isPanning,
    zoomIn,
    zoomOut,
    resetView,
    handlers: {
      onWheel: handleWheel,
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      onMouseLeave: handleMouseUp,
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
}

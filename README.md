# Interactive Event Seating Map

A high-performance, accessible React + TypeScript application for interactive venue seating selection.

## Architecture & Trade-offs

**Canvas-based Rendering**: The seating map uses HTML5 Canvas for rendering seats instead of SVG or DOM elements. This choice enables smooth 60fps performance even with 15,000+ seats by avoiding the overhead of managing thousands of DOM nodes. The trade-off is that Canvas doesn't provide native accessibility—we compensate with an invisible but focusable seat list for keyboard/screen reader users.

**Component Structure**: The application follows a modular architecture with custom hooks for separation of concerns:
- `useVenueData` - Fetches and manages venue data
- `useSeatSelection` - Manages seat selection state with localStorage persistence
- `useZoomPan` - Handles zoom/pan transformations including touch gestures
- `useWebSocket` - Simulates real-time seat status updates

**State Management**: We use React's built-in hooks (useState, useCallback, useMemo) rather than external state libraries. For this scope, prop drilling is minimal and the component tree is shallow.

**Styling**: Tailwind CSS with a comprehensive design token system in CSS variables supports both light and dark themes while meeting WCAG 2.1 AA contrast requirements.

## Features Implemented

- ✅ Canvas-based seat rendering with smooth zoom/pan
- ✅ Mouse and keyboard seat selection (up to 8 seats)
- ✅ Seat details tooltip on hover/focus
- ✅ Live selection summary with subtotal
- ✅ localStorage persistence across page reloads
- ✅ Accessibility: aria-labels, focus outlines, keyboard navigation
- ✅ Responsive: desktop and mobile viewports
- ✅ Simulated WebSocket updates with animations
- ✅ Price tier heat map toggle
- ✅ "Find N adjacent seats" helper
- ✅ Pinch-zoom and pan for mobile (touch gestures)
- ✅ Dark mode toggle (WCAG AA compliant)

## Incomplete Features / TODOs

- **E2E Tests**: Playwright/Cypress tests structure exists but full test suite not included
- **Real WebSocket**: Currently uses simulation; replace `useWebSocket.ts` with actual WebSocket connection

## Running the App

```bash
pnpm install && pnpm dev
```

## Running Tests

```bash
pnpm test
```

## Tech Stack

- React 18 with TypeScript (strict mode)
- Vite for development/build
- Tailwind CSS for styling
- Framer Motion for animations
- Sonner for toast notifications

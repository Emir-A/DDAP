# SleepTrack

SleepTrack is a responsive sleep tracking dashboard built with React, TypeScript, and Vite. It helps users record sleep sessions, monitor weekly sleep trends, and review personalized sleep recommendations.

## Features

- Sleep score overview with last-night summary
- Sleep session form with bedtime, wake time, and wake-up mood
- Recent sleep history for the latest logged sessions
- Weekly statistics with Recharts visualizations
- Sleep stage progress indicators and status tags
- Personalized recommendation cards
- Profile, sleep targets, and preference toggles

## Tech Stack

- React 19
- TypeScript
- Vite
- Recharts
- Lucide React
- ESLint

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run linting:

```bash
npm run lint
```

## Project Structure

```text
src/
  App.tsx      Main application UI and state
  App.css      Component and layout styles
  index.css    Global styles and design tokens
  main.tsx     React entry point
public/        Static assets
```

## Notes

The app currently uses local in-memory demo data. New sleep sessions added through the tracker are stored in component state for the active browser session.

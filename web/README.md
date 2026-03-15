# Portfolio Stress Test UI

React + TypeScript frontend for portfolio risk analysis.

## Quick Start

```bash
npm install
npm run dev
```

Backend must be running on `http://localhost:5100`

## Environment Setup

```bash
cp .env.example .env.development
```

Environment variables:
- `VITE_API_BASE_URL` - API base URL

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests (79 tests)
- `npm run preview` - Preview production build

## Tech Stack

- React 18 + TypeScript
- Vite
- Vitest + Testing Library
- CSS3

## Project Structure

```
src/
├── components/        # React components (folder-based)
├── hooks/            # Custom hooks
├── services/         # API client
├── utils/            # Utility functions
├── constants/        # App constants
└── types/            # TypeScript types
```

## Features

- Component-based architecture
- Custom hooks for state management
- Comprehensive test coverage
- Environment-based configuration
- Responsive design

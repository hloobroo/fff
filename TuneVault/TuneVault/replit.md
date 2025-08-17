# replit.md

## Overview

This is a modern web-based music player application called "OffTunes" that provides a Spotify-like experience. The application allows users to upload, organize, and play music files with advanced features including playlists, equalizer controls, audio visualization, and offline storage capabilities. Built as a full-stack application with a React frontend and Express backend, it's designed to work both online and offline using browser-based storage.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the user interface
- **Vite** as the build tool and development server
- **TailwindCSS** with **shadcn/ui** components for consistent, modern styling
- **Wouter** for client-side routing (lightweight alternative to React Router)
- **TanStack Query** for server state management and caching
- **React Hook Form** with Zod validation for form handling

### Backend Architecture
- **Express.js** server with TypeScript
- **In-memory storage** using a custom storage interface that can be extended to use databases
- RESTful API design with `/api` prefix for all endpoints
- Middleware for request logging and error handling
- Session management capabilities with `connect-pg-simple`

### Data Storage Solutions
- **Drizzle ORM** configured for PostgreSQL with schema definitions for tracks, playlists, and user settings
- **Dexie** (IndexedDB wrapper) for client-side offline storage of music files and metadata
- **Neon Database** integration for serverless PostgreSQL hosting
- Dual storage approach: server database for metadata and client storage for audio files

### Audio Processing & Playback
- **Web Audio API** integration through a custom AudioEngine class
- **10-band equalizer** with preset configurations and custom settings
- **Audio visualization** with multiple display modes (bars, waveform, circular)
- **Crossfade support** between tracks
- **Metadata parsing** for audio files with fallback to filename analysis
- **Waveform generation** for visual feedback

### UI/UX Design Patterns
- **Component-based architecture** with reusable UI primitives
- **Mobile-responsive design** with touch-friendly controls
- **Dark mode support** through CSS variables and TailwindCSS
- **Floating player** that persists across navigation
- **Modal-based interfaces** for search, settings, and detailed views
- **Drag-and-drop** file upload functionality

### State Management
- **Custom hooks** for music player state (`useMusicPlayer`)
- **React Context** for global application state
- **Local storage** persistence for user preferences
- **Real-time audio state** tracking (current time, playback status, queue management)

### File Upload & Processing
- **Client-side audio processing** for metadata extraction
- **Progressive upload** with status tracking
- **Audio format support** for MP3, WAV, FLAC, OGG, M4A, AAC
- **Automatic album art extraction** when available
- **File validation** and error handling

## External Dependencies

### Database & Storage
- **@neondatabase/serverless** - Serverless PostgreSQL database driver
- **drizzle-orm** - TypeScript ORM for database operations
- **dexie** - IndexedDB wrapper for client-side storage

### UI Framework & Styling
- **@radix-ui** components - Accessible UI primitives (30+ components)
- **tailwindcss** - Utility-first CSS framework
- **class-variance-authority** - Type-safe CSS class variants
- **lucide-react** - Icon library

### Audio & Media
- **Web Audio API** - Native browser audio processing
- **File API** - Browser file handling capabilities

### Form & Validation
- **react-hook-form** - Form state management
- **@hookform/resolvers** - Validation resolvers
- **zod** - Schema validation

### Development Tools
- **@replit/vite-plugin-runtime-error-modal** - Development error overlay
- **@replit/vite-plugin-cartographer** - Replit integration
- **tsx** - TypeScript execution for development
- **esbuild** - Fast JavaScript bundler for production builds

### Utility Libraries
- **date-fns** - Date manipulation and formatting
- **clsx** & **tailwind-merge** - Conditional CSS class handling
- **nanoid** - Unique ID generation

The application is designed to be easily deployable on Replit with automatic environment detection and can scale from development to production with minimal configuration changes.
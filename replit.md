# MedConnect - Medical Professional Social Network

## Project Overview
A LinkedIn-inspired social networking web application specifically designed for medical professionals. Built with React (frontend) and Express (backend), featuring authentication via Replit Auth and PostgreSQL database integration.

## Architecture
- **Frontend**: React with TypeScript, Wouter for routing, TailwindCSS + shadcn/ui for styling
- **Backend**: Express.js with TypeScript, Drizzle ORM for database operations
- **Database**: PostgreSQL with Drizzle schema management
- **Authentication**: Replit Auth integration with session management

## Key Features
- User authentication and profiles with medical-specific fields
- Post creation and management with visibility controls
- Professional connections system (similar to LinkedIn)
- User search with professional status filtering
- Real-time messaging capabilities
- Mobile-responsive design with bottom navigation

## Database Schema
- **Users**: Medical professionals with fields for professional status, specialty, institution, etc.
- **Posts**: Content sharing with visibility controls and engagement metrics
- **Connections**: Professional networking with request/accept workflow
- **Messages**: Direct messaging between connected users
- **Likes/Comments**: Post engagement system

## User Types
- Doctors
- Residents 
- Medical Students
- Pre-Med Students

## Recent Changes
**2025-08-05**: 
- Fixed database constraint issue where `professionalStatus` was required but not provided during user registration
- Created missing component files (landing page, bottom navigation, post cards, user cards)
- Fixed apiRequest function signature consistency issues
- Resolved authentication flow and routing problems
- **Transformed UI from website to mobile app design:**
  - Applied card-based layouts with rounded corners and shadows throughout
  - Enhanced mobile-first responsive design with proper spacing and typography
  - Added dark mode support across all components
  - Implemented app-like visual hierarchy with gray backgrounds and white content cards
  - Removed website-style borders and added mobile-optimized touch interactions
  - Fixed database query alias conflict in connections functionality
- App successfully running on port 5000 with full mobile app styling

## Technical Decisions
- Used Drizzle ORM for type-safe database operations
- Implemented comprehensive error handling for authentication flows
- Created reusable UI components following shadcn/ui patterns
- Used React Query for efficient data fetching and caching

## User Preferences
- Professional medical terminology preferred
- Clean, accessible UI design prioritizing usability
- **Mobile app experience over website design** - card-based layouts, rounded corners, shadows
- Mobile-first responsive design approach with native app styling

## Known Issues
- Minor TypeScript diagnostics in page components (reduced from 81 to 3 errors)
- User profile completion flow needs implementation
- Real-time messaging features need backend implementation

## Development Setup
- Run `npm run dev` to start development server
- Database migrations handled via `npm run db:push`
- Frontend served on same port as backend via Vite integration
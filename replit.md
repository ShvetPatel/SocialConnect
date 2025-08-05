# Overview

MedConnect is a social media application designed specifically for medical professionals, including doctors, residents, medical students, and pre-med students. The platform enables networking, knowledge sharing, and professional development within the medical community. Built as a full-stack application, it features user authentication, social posting, professional networking, and messaging capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built using React with TypeScript and follows a component-based architecture. The application uses Vite as the build tool and is structured as a single-page application (SPA) with client-side routing via Wouter. The UI leverages shadcn/ui components built on top of Radix UI primitives for consistent design patterns.

**Key Frontend Decisions:**
- **React + TypeScript**: Provides type safety and modern development experience
- **Vite**: Fast development server and optimized production builds
- **TanStack Query**: Handles server state management, caching, and data fetching
- **Wouter**: Lightweight routing solution for navigation
- **Tailwind CSS**: Utility-first styling with custom design tokens
- **Mobile-first Design**: Bottom navigation and responsive layout optimized for mobile devices

## Backend Architecture
The server follows a RESTful API design using Express.js with TypeScript. It implements a layered architecture separating concerns between routing, business logic, and data access.

**Key Backend Decisions:**
- **Express.js**: Mature and flexible web framework for Node.js
- **TypeScript**: Type safety across the entire stack
- **Layered Architecture**: Clear separation between routes, storage layer, and database access
- **Session-based Authentication**: Secure user sessions with PostgreSQL storage
- **Error Handling**: Centralized error handling with proper HTTP status codes

## Database Design
Uses PostgreSQL with Drizzle ORM for type-safe database operations. The schema supports medical professional networking with specialized fields for medical context.

**Key Database Decisions:**
- **PostgreSQL**: Robust relational database with JSON support
- **Drizzle ORM**: Type-safe ORM with excellent TypeScript integration
- **Medical-specific Schema**: Professional status, specialty, institution tracking
- **Relational Design**: Proper foreign key relationships between users, posts, connections, and messages

## Authentication System
Implements Replit's OpenID Connect (OIDC) authentication with session management for secure user authentication and authorization.

**Key Authentication Decisions:**
- **Replit Auth Integration**: Seamless authentication for Replit-hosted applications
- **Session Management**: Secure server-side sessions with PostgreSQL storage
- **Middleware Protection**: Route-level authentication guards
- **User Context**: Consistent user information across client and server

# External Dependencies

## Database Services
- **Neon Database**: PostgreSQL-compatible serverless database
- **DATABASE_URL**: Connection string for database access

## Authentication Services
- **Replit Authentication**: OpenID Connect provider for user authentication
- **Session Storage**: PostgreSQL-based session management with connect-pg-simple

## Development Tools
- **Vite**: Frontend build tool and development server
- **Drizzle Kit**: Database migration and schema management
- **ESBuild**: Server-side bundling for production builds

## Third-party UI Libraries
- **Radix UI**: Unstyled, accessible UI primitives
- **shadcn/ui**: Pre-built component library based on Radix UI
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography

## Utility Libraries
- **TanStack Query**: Server state management and data fetching
- **React Hook Form**: Form state management and validation
- **Zod**: Schema validation for runtime type checking
- **date-fns**: Date manipulation and formatting utilities
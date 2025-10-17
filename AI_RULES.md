# AI Coding Agent Rules & Context

## 🏗️ Project Architecture Overview

This is a **React + TypeScript + Vite** application with a modern tech stack optimized for rapid development and production deployment.

### Core Technologies

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite (fast development and optimized builds)
- **Routing**: React Router v6 (client-side routing)
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: TanStack Query for server state
- **Package Manager**: pnpm (lockfile present)

## 📁 Project Structure & File Organization

### Critical File Locations

src/
├── App.tsx # Main app component with routing setup
├── main.tsx # Application entry point
├── globals.css # Global styles & Tailwind CSS imports
├── pages/ # Page components (route destinations)
│ ├── Index.tsx # Default home page (/)
│ └── NotFound.tsx # 404 page
├── components/ # Reusable components
│ ├── ui/ # shadcn/ui components (DO NOT EDIT)
│ └── [custom].tsx # Custom components go here
├── lib/ # Utility libraries
├── hooks/ # Custom React hooks
└── utils/ # Helper functions

### Configuration Files

- `components.json` - shadcn/ui configuration (CSS: `src/globals.css`)
- `tailwind.config.ts` - Tailwind CSS configuration
- `vite.config.ts` - Vite build configuration
- `package.json` - Dependencies and scripts

## 🎯 Development Rules & Best Practices

### 1. Component Development

- **ALWAYS** place new components in `src/components/`
- **NEVER** edit files in `src/components/ui/` (shadcn/ui managed)
- Create custom components when you need to modify shadcn/ui behavior
- Use TypeScript interfaces for all props and complex types
- Export components as default exports

### 2. Page Management

- **ALL** pages must go in `src/pages/`
- **ALWAYS** update `src/App.tsx` routes when adding new pages
- **CRITICAL**: Update the main page (`src/pages/Index.tsx`) to include new components
- Use React Router's `<Route>` component for new routes

### 3. Styling Guidelines

- **PRIMARY**: Use Tailwind CSS classes for all styling
- **SECONDARY**: Use shadcn/ui components for complex UI elements
- **AVOID**: Custom CSS unless absolutely necessary
- **RESPONSIVE**: Always consider mobile-first design
- **DARK MODE**: Components support theme switching via `next-themes`

### 4. State Management

- **Server State**: Use TanStack Query (`@tanstack/react-query`)
- **Client State**: Use React's built-in hooks (useState, useReducer)
- **Global State**: Consider React Context for app-wide state

## 📦 Available Dependencies

### UI Components (Pre-installed)

- **shadcn/ui**: Complete component library (Radix UI based)
- **Lucide React**: Icon library
- **All Radix UI primitives**: Installed and ready to use

### Key Libraries

- `class-variance-authority` - Component variant management
- `clsx` - Conditional className utility
- `cmdk` - Command palette component
- `date-fns` - Date manipulation
- `embla-carousel-react` - Carousel components
- `input-otp` - OTP input components
- `next-themes` - Theme switching

## ⚠️ Critical Implementation Rules

### 1. Route Updates

<dyad-write>
// ALWAYS update App.tsx when adding new pages
<Routes>
  <Route path="/" element={<Index />} />
  <Route path="/new-page" element={<NewPage />} />
  <Route path="*" element={<NotFound />} />
</Routes>
</dyad-write>

### 2. Component Integration

<dyad-write>
// ALWAYS import and use new components in Index.tsx
import NewComponent from "@/components/NewComponent";

export default function Index() {
return (
<div>
<NewComponent />
</div>
);
}
</dyad-write>

### 3. Import Aliases

Use the configured path aliases:

- `@/components` → `src/components`
- `@/lib` → `src/lib`
- `@/hooks` → `src/hooks`
- `@/utils` → `src/utils`

### 4. CSS Variables

The project uses CSS custom properties defined in `src/globals.css`:

- Theme colors: `--background`, `--foreground`, `--primary`, etc.
- Use `hsl(var(--variable-name))` in Tailwind config

## 🚨 Common Pitfalls to Avoid

1. **DON'T** create `src/index.css` - use `src/globals.css`
2. **DON'T** edit shadcn/ui components directly
3. **DON'T** forget to update routes in `App.tsx`
4. **DON'T** forget to showcase new components in `Index.tsx`
5. **DON'T** use inline styles - prefer Tailwind classes
6. **DON'T** install additional UI libraries - use shadcn/ui first

## 🎨 Design System

### Color Scheme

- Uses CSS custom properties for theming
- Supports light/dark mode switching
- Slate-based color palette as base

### Typography

- Tailwind's default font stack
- Use Tailwind typography utilities

### Spacing & Layout

- Use Tailwind's spacing scale (4px increments)
- Responsive design with mobile-first approach

## 🔧 Development Commands

<dyad-add-dependency>
  npm install {dependencyNames}
</dyad-add-dependency>

## 📋 Code Quality Standards

### TypeScript

- Use strict type checking
- Define interfaces for all props
- Avoid `any` type usage
- Use proper return types for functions

### React Best Practices

- Use functional components with hooks
- Implement proper error boundaries
- Use React.memo for performance optimization when needed
- Follow React naming conventions

### Performance

- Lazy load pages when appropriate
- Optimize bundle size with proper imports
- Use TanStack Query for efficient data fetching

## 🎯 Agent-Specific Instructions

When implementing features:

1. **Analyze First**: Understand the existing component structure
2. **Plan Routes**: Determine if new pages are needed
3. **Design Components**: Use shadcn/ui as foundation
4. **Implement Responsively**: Mobile-first approach
5. **Test Integration**: Ensure components appear in main page
6. **Verify Routing**: Test all navigation paths

Remember: Every change should enhance the user experience while maintaining code quality and project consistency.

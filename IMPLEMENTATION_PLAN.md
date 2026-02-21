# Furniture Room Designer & Visualisation System - Implementation Plan

This document outlines the comprehensive, phase-by-phase implementation plan for the Furniture Room Designer & Visualisation System, based on the project scope defined in `README.md`.

## Phase 1: Foundation & Authentication

**Goal:** Set up the base application structure, database connection, and user authentication.

### Tasks

1.  **Project Initialization**
    - [x] Configure file structure (Completed).
    - [ ] Install necessary dependencies (`mongoose`, `next-auth`, `zod`, `react-hook-form`, `lucide-react`, `three`, `@react-three/fiber`, `@react-three/drei`).
    - [ ] Set up environment variables (`.env.local`).

2.  **Database Setup**
    - [ ] Verify MongoDB connection in `lib/mongodb.ts`.
    - [ ] Define Mongoose schemas in `models/`:
      - `User` (name, email, password, role).
      - `Design` (userId, roomConfig, furnitureLayout, thumbnail).

3.  **Authentication System**
    - [ ] Implement NextAuth.js configuration in `app/api/auth/[...nextauth]/route.ts`.
    - [ ] Create Registration page (`app/(auth)/register/page.tsx`) with form validation.
    - [ ] Create Login page (`app/(auth)/login/page.tsx`).
    - [ ] Create `AuthProvider` component to wrap the app.
    - [ ] Protect routes (Dashboard, Editor) using middleware or HOC.

## Phase 2: Core Design Features (2D Editor)

**Goal:** Enable users to configure rooms and place furniture in a 2D environment.

### Tasks

1.  **Room Configuration**
    - [ ] Create `RoomConfiguration` component.
    - [ ] Input fields for width and length.
    - [ ] Implement state management (Zustand) for room dimensions.

2.  **2D Layout Editor**
    - [ ] Create `EditorCanvas` component using HTML5 Canvas or SVG.
    - [ ] Render room boundaries based on configuration.
    - [ ] Implement "Add Furniture" functionality (list of available items).
    - [ ] Render furniture items on the 2D canvas.

3.  **Interactivity**
    - [ ] Implement Drag-and-Drop for furniture items.
    - [ ] Implement Selection logic (click to select item).
    - [ ] Implement Transformation controls (Rotate, Resize/Scale).
    - [ ] Add collision detection (basic) to prevent furniture from overlapping walls.
    - [ ] **Implement Undo/Redo functionality (History Stack).**

## Phase 3: 3D Visualization

**Goal:** Translate the 2D layout into an interactive 3D scene.

### Tasks

1.  **3D Scene Setup**
    - [ ] Create `Visualizer` component using `@react-three/fiber`.
    - [ ] Set up Scene, Camera (Perspective), and Controls (`OrbitControls`).
    - [ ] Add Lighting (Ambient, Directional).

2.  **Room Generation**
    - [ ] Generate 3D floor and walls based on room dimensions.
    - [ ] Apply textures/colors to floor and walls.

3.  **Furniture Rendering**
    - [ ] Create/Import 3D models for furniture (simplified box primitives or proper GLTF models).
    - [ ] Map 2D furniture positions to 3D coordinates.
    - [ ] Synchronize state: Updates in 2D should reflect in 3D (and vice-versa if implemented).

## Phase 4: Design Management & Persistence

**Goal:** Allow users to save, retrieve, and manage their designs.

### Tasks

1.  **API Development**
    - [ ] Implement `POST /api/designs` to save a design.
    - [ ] Implement `GET /api/designs` to list user designs.
    - [ ] Implement `GET /api/designs/[id]` to fetch a specific design.
    - [ ] Implement `PUT /api/designs/[id]` to update a design.
    - [ ] Implement `DELETE /api/designs/[id]` to remove a design.

2.  **Dashboard Implementation**
    - [ ] Create `Dashboard` page to display saved designs (grid view).
    - [ ] Add "Create New Design" button.
    - [ ] Add "Edit" and "Delete" actions for each design card.

3.  **Save/Load Integration**
    - [ ] Add "Save" button in the Editor.
    - [ ] Implement loading state when opening a design.

## Phase 5: Polish & UI/UX Enhancements

**Goal:** Improve the aesthetic appeal and usability of the application.

### Tasks

1.  **Styling**
    - [ ] Apply consistent design theme using Tailwind CSS.
    - [ ] Improve UI components (Sidebar, Toolbar, Properties Panel).
    - [ ] **Audit and fix Accessibility issues (Colour contrast, Font sizes, ARIA labels).**
    - [ ] Add feedback (toasts/notifications) for actions (Save success, Login error).

2.  **Refinement & Performance**
    - [ ] **Profile and Optimize 2D/3D rendering performance.**
    - [ ] Verify "No noticeable delays" requirement.
    - [ ] Ensure responsive design for mobile/tablet (view-only mode for 3D suggested on small screens).
    - [ ] Conduct internal usability testing and fix identified issues.

## Phase 6: Final Review & Deployment

**Goal:** Prepare the application for submission/demonstration.

### Tasks

1.  **Testing**
    - [ ] Manual testing of all user flows.
    - [ ] Verify "Out of Scope" items are indeed not included (e.g., no payments).

2.  **Documentation**
    - [ ] Update `README.md` with setup instructions.
    - [ ] Document any known issues or limitations.

3.  **Deployment**
    - [ ] Deploy to Vercel (frontend/API).
    - [ ] Ensure MongoDB Atlas whitelist allows Vercel IP (or allow all `0.0.0.0/0`).

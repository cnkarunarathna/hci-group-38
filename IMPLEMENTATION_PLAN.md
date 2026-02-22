# Furniture Room Designer & Visualisation System - Implementation Plan

This document outlines the comprehensive, phase-by-phase implementation plan for the Furniture Room Designer & Visualisation System, based on the project scope defined in `README.md`.

## Phase 1: Foundation & Authentication

**Goal:** Set up the base application structure, database connection, and user authentication.

### Tasks

1.  **Project Initialization**
    - [x] Configure file structure (Completed).
    - [x] Install necessary dependencies (`mongoose`, `next-auth`, `zod`, `react-hook-form`, `lucide-react`, `three`, `@react-three/fiber`, `@react-three/drei`).
    - [x] Set up environment variables (`.env.local`).

2.  **Database Setup**
    - [x] Verify MongoDB connection in `lib/mongodb.ts`.
    - [x] Define Mongoose schemas in `models/`:
      - `User` (name, email, password, role default to `customer`).
      - `Design` (userId, roomConfig, furnitureLayout, thumbnail).
    - [x] Add Database Seeding script for `admin`, `designer`, and `customer`.

3.  **Authentication System**
    - [x] Implement NextAuth.js configuration in `app/api/auth/[...nextauth]/route.ts`.
    - [x] Create Registration page (`app/(auth)/register/page.tsx`) with form validation.
    - [x] Create Login page (`app/(auth)/login/page.tsx`).
    - [x] Create `AuthProvider` component to wrap the app.
    - [x] Protect routes contextually via `app/dashboard/page.tsx` intelligent redirection to `/admin`, `/designer`, and `/customer` distinct hubs.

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
    - [ ] Verify "Out of Scope" items are indeed not included (e.g., no full eCommerce).

2.  **Documentation**
    - [ ] Update `README.md` with setup instructions.
    - [ ] Document any known issues or limitations.

3.  **Deployment**
    - [ ] Deploy to Vercel (frontend/API).
    - [ ] Ensure MongoDB Atlas whitelist allows Vercel IP (or allow all `0.0.0.0/0`).

## Phase 7: E-commerce & Public Gallery (PayHere Integration)

**Goal:** Allow designers to publish their designs and customers to make advance payments on furniture layouts using PayHere Sandbox.

### Tasks

1.  **Public Design Publishing**
    - [ ] Add `isPublished` Boolean to the `Design` schema.
    - [ ] Create a toggle in the Designer Dashboard to publish/unpublish a design.
    - [ ] Create a new Public Gallery page (`app/(public)/gallery/page.tsx`) to display published layouts.

2.  **PayHere Sandbox Checkout Flow**
    - [ ] Integrate the PayHere script and secure hashing (MD5/SHA256 based on PayHere docs) on the server side (`app/api/checkout/route.ts`).
    - [ ] Create a "Pay Advance" button on the individual design view page (`app/(public)/gallery/[id]/page.tsx`).
    - [ ] Handle successful payment callbacks securely in an isolated API route (`app/api/payhere/notify/route.ts`).
    - [ ] Generate basic Order/Transaction records mapped to the Customer `User` ID upon valid verification.

3.  **Customer Hub Updates**
    - [ ] Provide an "Order History" section within `app/customer/page.tsx` for users to view their successful advance payments.

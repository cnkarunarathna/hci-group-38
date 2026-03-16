# Furniture Room Designer & Visualisation System

Final Implementation Document (As-Built)

Module: PUSL3122 - HCI, Computer Graphics & Visualisation

---

## 1. Project Summary

This document describes the final implemented system as it exists in the codebase.

The application delivers a role-based furniture room design platform with:

- Designer-focused authoring tools (2D planning + 3D editing/preview)
- Public marketplace browsing for customers
- Advance payment checkout flow via PayHere sandbox
- Admin moderation and catalog management

Compared to the initial scope in README, the core workflow is fully implemented:
create -> edit -> visualize -> publish -> browse -> pay (advance) -> track order.

---

## 2. Implemented User Roles and Capabilities

### 2.1 Customer

Implemented capabilities:

- Self-registration (always created as `customer` role)
- Login/logout via NextAuth credentials flow
- Browse published designs in public marketplace
- View single design detail page with interactive read-only 3D preview
- Save/unsave favorite designs into personal collections
- Initiate advance payment checkout (10% of computed design total)
- View payment/order history (pending/success/failed/cancelled)

Key implementation points:

- Customer registration enforced in `POST /api/users`
- Collections persisted via `GET/POST/DELETE /api/users/collections`
- Orders persisted via `GET/POST /api/users/orders`

### 2.2 Designer

Implemented capabilities:

- Role-restricted dashboard
- Create new room designs
- Edit existing own designs
- Delete own designs
- Publish/unpublish own designs to/from marketplace
- Use 2D editor and 3D visualizer during authoring

Key implementation points:

- Designer accounts are intended to be provisioned by admin
- Design ownership enforced in `PUT/DELETE /api/designs/[id]`
- Publish flag handled by `isPublished` on design documents

### 2.3 Admin

Implemented capabilities:

- Role-restricted admin portal
- View all users and change roles
- Create designer accounts
- Delete users (with self-delete protection)
- View all designs and moderate publication status
- Delete designs
- Manage furniture catalog entries
- Upload GLB models (with automatic dimension extraction) and PolyHaven ZIP packs to S3-backed catalog

Key implementation points:

- Role checks in `/api/admin/users` and `/api/admin/designs`
- Catalog actions wired through `/api/furniture/*` and upload routes

---

## 3. User Stories Coverage (Final)

Status legend:

- Implemented: fully delivered in current code
- Partial: available with known limitation
- Not implemented: absent from current code

### 3.1 Super Admin Stories

1. Provision/manage designer accounts: Implemented
2. Moderate public design gallery: Implemented
3. Manage 3D furniture models in the system and upload new models directly to system

### 3.2 Designer Stories

1. Drag-drop 2D editing with immediate 3D preview: Implemented
2. Publish finalized designs to public gallery: Implemented
3. Undo/redo for error correction: Partial

Undo/redo limitation:

- History currently tracks furniture layout snapshots only.
- Room geometry/topology edits (room shape/size/adjacency/doors) are not fully represented in the undo stack.

### 3.3 Customer Stories

1. Browse published layouts: Implemented
2. Save favorites to profile: Implemented
3. Pay advance fee through PayHere sandbox: Implemented
4. View payment history: Implemented

---

## 4. 2D and 3D Canvas Features (Implemented)

This section highlights the graphics-heavy features currently delivered.

### 4.1 2D Editor Features

Implemented:

- Multi-room floor plan editing
- Room shapes: rectangular, square (L-shaped temporarily removed)
- Room dimensions (in meters) and naming
- Add adjacent rooms (top/right/bottom/left)
- Remove rooms
- Door opening creation/removal between adjacent rooms
- Furniture placement on plan
- Furniture drag, rotate, scale, duplicate, nudge, center-in-room
- Context-aware right-click menus (canvas, room, item)
- Out-of-bounds detection and visual warning
- Room corner drag-resize handle
- Pan and zoom viewport with fit/reset controls, with state persistence across 2D/3D views
- Keyboard shortcuts:
  - Undo/redo (`Ctrl/Cmd+Z`, `Ctrl+Y` or `Cmd+Shift+Z`)
  - Delete selected item (or room when applicable)
- Global actions:
  - Apply color to all items
  - Apply shading mode to all items

### 4.2 3D Editor/Visualizer Features

Implemented:

- Real-time 3D rendering of room and furniture state
- Interactive camera orbit/zoom controls
- Lighting stack: ambient + directional + environment lighting
- Contact shadows and cast/receive shadows
- Drag furniture in 3D using floor-plane raycasting
- Rotate furniture with 3D rotate handle and live angle feedback
- Active-item highlighting using emissive effects and ring overlay
- Option to apply natural/tint colors for realistic PBR models directly from 3D view
- Wall auto-fade behavior near camera for better visibility
- Room geometry rendering supports L-shaped footprints (currently disabled in UI)
- Shared wall segmentation and door opening representation

### 4.3 Read-Only 3D Experiences

Implemented:

- Reusable read-only visualizer used in:
  - Designer cards
  - Marketplace cards
  - Marketplace detail page
  - Customer dashboard previews
- Supports room+furniture rendering from persisted design data
- Supports textured model tinting and saved texture overrides in preview

---

## 5. Canvas/Graphics Algorithms and Techniques

The following algorithms/techniques are explicitly implemented for editor and canvas behavior.

### 5.1 Spatial and Geometry Algorithms (2D)

1. Rotated AABB computation (`getItemAABB`)

- Computes effective item extents after rotation using $|\cos\theta|$ and $|\sin\theta|$.

2. Point-in-room test (`isPointInRoom`)

- Validates rectangular bounds and excludes cut-out quadrant for L-shaped rooms.

3. Item containment check (`isItemWithinRoom`)

- Validates all four AABB corners against room inclusion logic.

4. Boundary clamping (`clampItemToRoom`)

- Clamps item center to room bounds considering rotated half extents.
- Applies special push logic to avoid entering L-shape cut-out void.

5. Multi-room clamping (`clampItemToRooms`)

- Evaluates candidate clamped positions across rooms.
- Selects nearest valid candidate using squared-distance score.

6. Out-of-bounds detection (`isItemOutOfRoomBounds`)

- Flags items not fully contained in any room.

7. Adjacent room generation (`createAdjacentRoom`)

- Creates top/right/bottom/left room based on active room geometry.

8. Overlap mitigation for new rooms (`clampRoomsAwayFromOverlap`)

- Pushes candidate room to avoid rectangle overlap against existing rooms.

9. Door construction between rooms (`buildDoorBetweenRooms`)

- Detects shared horizontal/vertical wall overlap.
- Computes midpoint placement and safe door width constraints.

10. Local placement search (`findFreePosition`)

- Grid stepping search for first non-overlapping spawn point.
- Includes fallback near room center when space is tight.

### 5.2 Interaction Algorithms (3D)

1. Raycast-to-plane dragging

- Converts pointer to normalized device coordinates.
- Uses `Raycaster` intersection with floor plane $y=0$.
- Applies delta from drag start to update item position.

2. Rotation interaction mapping

- 2D pointer delta mapped to Y-axis object rotation.
- Continuous angle update with visual feedback.

3. Orbit-control interlock

- Orbit controls are disabled during drag/rotate and re-enabled on pointer release.

### 5.3 Rendering/Material Techniques

1. Material mode switching

- Standard: `MeshStandardMaterial`
- Flat: `MeshBasicMaterial`
- Wireframe: wireframe toggle

2. Per-instance material cloning

- Prevents cross-instance material mutation (selection/tint bleed).

3. PBR texture override pipeline

- Texture slots (diffuse/normal/ARM) can be replaced at runtime.
- Texture presets sourced from textured model catalogs.

4. Wall auto-fade

- Computes camera-facing factor from wall normal dot product.
- Damp-interpolates wall opacity to reveal interior.

5. Procedural floor shape generation

- Builds floor polygons for rectangular and L-shaped rooms using `THREE.Shape`.

---

## 6. Tech Stack (As Implemented)

### 6.1 Frontend

- Next.js 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS 4 + custom UI components
- Zustand for editor state
- React Hook Form + Zod (forms/validation)
- Framer Motion (UI animation)

### 6.2 3D / Graphics

- Three.js
- @react-three/fiber
- @react-three/drei
- GLTF/GLB asset pipelines
- Contact shadows, environment presets, orbit controls

### 6.3 Backend and Data

- Next.js API routes
- NextAuth (credentials + JWT sessions)
- MongoDB + Mongoose
- bcryptjs password hashing

### 6.4 Storage and Integrations

- AWS S3 for uploaded models/textures
- JSZip for PolyHaven archive processing
- PayHere Sandbox integration for advance payments

---

## 7. Data Model Summary

### User

- Identity: name, email, hashed password
- Role: customer/designer/admin
- Saved design references

### Design

- Owner reference (`userId`)
- Design name, publish flag
- Room config, room list, door openings
- Furniture layout with transform and appearance fields

### Furniture

- Catalog metadata (label/category/dimensions/availability)
- Model location (`file` and optional `modelPath`)
- Textured model flag

### Order

- User and design linkage
- Merchant/order/payment identifiers
- Amount/currency
- Status lifecycle: pending/success/failed/cancelled

---

## 8. Implemented API Surface

### Authentication

- `/api/auth/[...nextauth]` (NextAuth handlers)

### User and Role Management

- `/api/users` (public customer registration)
- `/api/admin/users` (admin list/create/role-update/delete)

### Design Management

- `/api/designs` (create/list own or list published)
- `/api/designs/[id]` (get/update/delete with ownership checks)
- `/api/admin/designs` (admin moderation and deletion)

### Collections and Orders

- `/api/users/collections` (favorite design CRUD)
- `/api/users/orders` (order create/history)

### Furniture and Models

- `/api/furniture` and `/api/furniture/[id]` (catalog CRUD)
- `/api/furniture/upload` (GLB upload)
- `/api/furniture/upload-polyhaven` (ZIP extraction + upload + catalog create)
- `/api/local-models/[...path]` (serve local bundled 3D assets safely)

### Checkout and Payment Callback

- `/api/checkout` (PayHere MD5 hash generation)
- `/api/payhere/notify` (signature-checked payment status updates)

---

## 9. Planned vs Final (Notable Changes)

Based on original planning in README and the final codebase:

Implemented from plan:

- Role-based system for admin/designer/customer
- 2D editing + 3D visualization workflow
- Transform controls (move/rotate/scale)
- Save/edit/delete/publish lifecycle
- Public design gallery
- Advance payment flow + payment history

Partially implemented:

- Undo/redo exists but scope is mainly furniture snapshots

Not implemented in final code:

- Design image export pipeline
- Advanced furniture-to-furniture collision prevention (boundary containment is implemented)

Intentionally out of scope (per project scope):

- Full eCommerce stack (cart/inventory/shipping)
- AR camera integration

---

## 10. Final Assessment

The system is functionally complete for its core objective:
a practical furniture room design and visualization platform with role-aware workflows, modern web 3D rendering, and a usable publish-to-marketplace-to-payment pipeline.

The strongest implemented area is the canvas subsystem:

- robust 2D placement and room topology handling
- responsive real-time 3D visualization
- practical model/texturing pipeline spanning local assets and S3-hosted content

Primary improvement opportunities after this final milestone:

- broaden undo/redo coverage to room topology
- add explicit export/sharing outputs (images/PDF)
- add optional furniture-furniture collision constraints

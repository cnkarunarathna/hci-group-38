# Furniture Room Designer & Visualisation System

(PUSL3122 – HCI, Computer Graphics & Visualisation Coursework 2025–26)

## Project Overview

This project is a web-based **Furniture Room Design & Visualisation Application** developed as part of the PUSL3122 – HCI, Computer Graphics and Visualisation module.

The system enables in-store designers to create and visualise furniture layouts inside customer rooms. Designers can configure room dimensions, place furniture in a 2D layout editor, and view the final design in an interactive 3D environment.

The project demonstrates:

- Application of **Human-Computer Interaction (HCI)** principles
- Implementation of **2D and 3D rendering techniques**
- Use of **modern web-based UI frameworks**
- Conducting and incorporating **usability evaluation**
- Structured development using **Agile methodology**

---

## Project Scope

### In Scope

- **Designer authentication & Portfolio Management**
- **Room configuration** (size, shape, colour scheme)
- **2D layout editor** (drag & drop, furniture arrangement)
- **3D real-time visualisation** (immersive preview)
- **Furniture placement, scaling, rotation**
- **Colour modification and shading** (selective or global)
- **Save, edit, delete, and publish design functionality**
- **Undo/Redo capabilities for error correction**
- **Accessibility compliance** (contrast, font sizes)
- **Usability testing and iterative improvements**
- **Advance payments for furniture** (PayHere Sandbox integration)
- **Public Design Gallery** (for customers to view published designs)

### Out of Scope

- Full eCommerce checkout (only advance payments are implemented)
- AR camera integration
- Delivery or inventory management
- Full ERP/business management system

_This system functions primarily as a visualization tool with an experimental advance payment gateway._

---

## User Roles

### Designer (Primary Content Creator)

Designers are in-store staff or professionals who use the application to visualise customer room designs.
_Note: Designer accounts cannot be registered publicly; they must be provisioned by an Admin._

**Capabilities:**

- Login / Logout
- Define room dimensions and shape
- Select room colour scheme
- Create and modify room layouts in 2D
- View design in 3D
- Scale furniture to fit room constraints
- Rotate and reposition furniture
- Apply shading and colour changes
- Save, edit, and delete designs
- **Publish designs** to a public-facing gallery

### Admin

Admin users are system administrators who oversee the application.

**Capabilities:**

- Provision and manage designer accounts
- View all stored designs
- Remove inappropriate or duplicate designs
- Monitor system usage statistics

### Customer (Public User)

Customers are public users who can register themselves on the platform to explore concepts. By default, public registration creates a `customer` role.

**Capabilities:**

- Register a public account
- Login / Logout
- Browse existing published layouts
- Save preferred combinations (Collections)
- **Purchase furniture items corresponding to published designs (via advance payment using PayHere Sandbox)**

---

## User Stories

The following user stories drive the UI/UX design and ensure the application fulfills the needs of each distinct demographic while maintaining strong HCI principles (efficiency, learnability, and satisfaction).

### Admin Stories

1. **As an Admin**, I want to manually provision and manage Designer accounts so that I can control who has access to professional layout tools, maintaining a high standard of quality.
2. **As an Admin**, I want to view and moderate the public design gallery so that I can remove inappropriate or low-quality layouts, protecting the platform's reputation.

### Designer Stories

1. **As a Designer**, I want to intuitively drag-and-drop furniture in a 2D editor and immediately preview it in 3D so that I can rapidly iterate on room concepts.
2. **As a Designer**, I want to publish my finalized, high-quality room designs to a public-facing gallery so that potential customers can view my portfolio and purchase the furniture.
3. **As a Designer**, I want robust undo/redo controls and visual feedback for errors (like overlapping walls) so that I can design efficiently without frustration.

### Customer Stories

1. **As a Customer**, I want to browse a visually appealing gallery of published 3D room layouts so that I can find inspiration for my own home.
2. **As a Customer**, I want to be able to save my favorite designs to my profile so that I can easily revisit them later before making a purchase decision.
3. **As a Customer**, I want a clear, secure, and intuitive checkout experience using the PayHere Sandbox so that I can confidently pay an advance fee to reserve my chosen furniture layout.
4. **As a Customer**, I want to view my past advance payment history in my dashboard so that I have a clear record of my transactions with the store.

---

## System Architecture

### Frontend

- **Next.js**
- **React-based UI components**
- **HTML Canvas / SVG** for 2D rendering
- **Three.js (WebGL)** for 3D rendering
- **Responsive UI design principles**

### Backend

- **Next.js API Routes**
- **RESTful CRUD operations**
- **Authentication handling**

### Database

- **MongoDB (or PostgreSQL)**
- Stores:
  - User accounts
  - Room configurations
  - Furniture placements
  - Design metadata

---

## Graphics Implementation

### 2D Rendering

- **Canvas-based rendering** of:
  - Room boundaries
  - Furniture shapes
- **Transformation operations**:
  - Translation
  - Rotation
  - Scaling
- **Grid alignment** (optional enhancement)

### 3D Rendering

- **2D shapes extruded into 3D objects**
- **Lighting models** (ambient, directional light)
- **Material-based shading**
- **Camera controls** (orbit, zoom, pan)
- **Real-time update** from 2D layout

---

## HCI & Usability Considerations

The system design strictly follows key HCI principles identified in the project analysis:

### Usability

- **Intuitive Interface:** Easy to learn with minimal training required.
- **Consistency:** Uniform design patterns across the application.
- **Learnability:** Clear affordances and logical workflows.

### Accessibility

- **Inclusive Design:** Adhering to colour contrast compliance.
- **Readability:** Appropriate font sizes and accessible navigation.

### Feedback

- **Visual Confirmation:** Immediate response to user actions (e.g., selection highlights).
- **Textual Confirmation:** Clear status updates and action acknowledgments.

### Error Handling

- **Mistake Prevention:** Constrained interactions to avoid invalid states.
- **Easy Correction:** Undo/Redo options and clear error prompts.

### Efficiency

- **Streamlined Workflow:** Minimal steps per task for quick consultations.
- **Performance:** Fast 2D/3D rendering with no noticeable delays.

### Engagement

- **Immersive Experience:** Appealing 3D visuals and interactive features.
- **Collaboration:** Facilitates designer-customer interaction.

### Prototyping Approach

1. **Low-fidelity sketches**
2. **Storyboards**
3. **High-fidelity Figma prototype**
4. **Iterative refinement based on feedback**

### Usability Testing

- **Formative testing** (early prototype evaluation)
- **Summative testing** (final system evaluation)
- Minimum of 2 participants per study
- User task-based testing methodology

---

## Key Features

### Room Configuration

- Input width and height
- Choose predefined shapes
- Apply colour scheme

### Furniture Manipulation

- Add chairs and tables
- Drag & drop placement
- Resize and rotate objects
- Snap-to-grid (optional)
- Live dimension labels (optional)

### Appearance Controls

- Change furniture colours
- Change entire room colour scheme
- Apply shading (global or selective)

### 2D Editor

- Visual layout representation
- Real-time object updates
- Layer management (optional enhancement)

### 3D Viewer

- Interactive 3D scene
- Lighting and shading
- Perspective camera controls
- Live sync with 2D design

### Design Management

- Save designs to database
- Edit existing designs
- Delete designs
- View previous designs list
- **Publish designs to the public gallery**

### Public Gallery & E-Commerce

- **Public Design View:** Browse layouts published by designers.
- **Advance Payment:** Securely pay a flat advance fee for furniture arrangements using the PayHere Sandbox integration.
- **Order Tracking:** Customers can view basic history of their advance payments.

### Optional Enhancements

- Export design as image
- Live 2D–3D synchronization
- Measurement overlays
- Preset furniture templates

---

## Getting Started

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

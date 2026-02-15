# 🪑 Furniture Room Designer & Visualisation System

(PUSL3122 – HCI, Computer Graphics & Visualisation Coursework 2025–26)

## 📌 Project Overview

This project is a web-based **Furniture Room Design & Visualisation Application** developed as part of the PUSL3122 – HCI, Computer Graphics and Visualisation module.

The system enables in-store designers to create and visualise furniture layouts inside customer rooms. Designers can configure room dimensions, place furniture in a 2D layout editor, and view the final design in an interactive 3D environment.

The project demonstrates:

- Application of **Human-Computer Interaction (HCI)** principles
- Implementation of **2D and 3D rendering techniques**
- Use of **modern web-based UI frameworks**
- Conducting and incorporating **usability evaluation**
- Structured development using **Agile methodology**

---

## 🎯 Project Scope

### In Scope

- **Designer authentication**
- **Room configuration** (size, shape, colour scheme)
- **2D layout editor**
- **3D real-time visualisation**
- **Furniture placement, scaling, rotation**
- **Colour modification and shading**
- **Save, edit, delete design functionality**
- **Usability testing and iterative improvements**

### Out of Scope

- Customer-facing eCommerce
- Online payments
- AR camera integration
- Delivery or inventory management
- Full ERP/business management system

_This system is intended as a design visualisation tool, not a commercial sales platform._

---

## 👥 User Roles

### 1️⃣ Designer (Primary Role)

Designers are in-store staff who use the application to visualise customer room designs.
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

### 2️⃣ Admin (Optional – Innovation Feature)

If implemented, Admin users can:

- Manage designer accounts
- View all stored designs
- Remove inappropriate or duplicate designs
- Monitor system usage statistics

---

## 🖥️ System Architecture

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

## 🎨 Graphics Implementation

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

## 🧠 HCI & Usability Considerations

The system design follows key HCI principles:

- **Consistency**
- **Feedback**
- **Visibility of system status**
- **Error prevention**
- **User control and freedom**
- **Minimal cognitive load**
- **Clear affordances**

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

## 🚀 Key Features

### 🏠 Room Configuration

- Input width and height
- Choose predefined shapes
- Apply colour scheme

### 🪑 Furniture Manipulation

- Add chairs and tables
- Drag & drop placement
- Resize and rotate objects
- Snap-to-grid (optional)
- Live dimension labels (optional)

### 🎨 Appearance Controls

- Change furniture colours
- Change entire room colour scheme
- Apply shading (global or selective)

### 📐 2D Editor

- Visual layout representation
- Real-time object updates
- Layer management (optional enhancement)

### 🧊 3D Viewer

- Interactive 3D scene
- Lighting and shading
- Perspective camera controls
- Live sync with 2D design

### 💾 Design Management

- Save designs to database
- Edit existing designs
- Delete designs
- View previous designs list

### 🛠️ Optional Enhancements

- Undo / Redo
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

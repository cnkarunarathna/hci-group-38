# HCI Group 38: Furniture Room Designer

Modern room-planning platform for creating 2D layouts, previewing them in 3D, publishing designer showcases, and taking advance payments through PayHere Sandbox.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47a248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Three.js](https://img.shields.io/badge/3D-Three.js-000000?logo=three.js)](https://threejs.org/)

> **Note:** For a detailed breakdown of the final implemented features, algorithms, and technical architecture, please refer to the [Final Implementation Document](FINAL_IMPLEMENTATION.md).

## Quick Links

- [How to Test the System](#examiner-test-logins)

## Used Technologies

<p align="left">
	<img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,threejs,nodejs,mongodb,aws" alt="Next.js, React, TypeScript, Tailwind CSS, Three.js, Node.js, MongoDB, AWS" />
</p>

## Design Resources

Use the links below to explore the project design system and architecture planning workspace.

[![Figma Design](https://img.shields.io/badge/Figma-Design%20File-1abcfe?logo=figma&logoColor=white)](https://www.figma.com/design/XsB0gXhFwtq8uURVaNTHQZ/HCI?node-id=0-1&t=wq2KFqbkan1eZaSC-1)
[![Eraser Workspace](https://img.shields.io/badge/Eraser-Architecture%20Workspace-0f172a?logo=bookstack&logoColor=white)](https://app.eraser.io/workspace/dnT3LuvRwGXCs23g7ZEi?origin=share)

## Product Gallery

### Screens to include

<table>
	<tr>
		<td><strong>Customer Dashboard</strong></td>
		<td><strong>Designer 3D Editor</strong></td>
	</tr>
	<tr>
		<td><img src="public/images/showcase/customer-dashboard.png" alt="Customer dashboard" width="100%" /></td>
		<td><img src="public/images/showcase/designer-3d-editor.png" alt="Designer 3D editor" width="100%" /></td>
	</tr>
	<tr>
		<td><strong>Landing Page</strong></td>
		<td><strong>Checkout View</strong></td>
	</tr>
	<tr>
		<td><img src="public/images/showcase/landing-page.png" alt="Landing page" width="100%" /></td>
		<td><img src="public/images/showcase/checkout-view.png" alt="Checkout view" width="100%" /></td>
	</tr>
</table>

## Why this project

This coursework project for PUSL3122 (HCI, Computer Graphics and Visualisation, 2025-26) focuses on:

- Designer-first room composition workflow
- Fast visual iteration with 2D editing plus 3D preview
- Role-based access for admin, designer, and customer users
- Public design gallery and sandbox payment flow

## Feature Highlights

- Interactive room editing with furniture placement and transforms
- Live 3D visualization using Three.js and React Three Fiber
- Authentication with role-aware dashboards
- Published design marketplace for customer discovery
- Customer collections and order history
- PayHere Sandbox integration for advance payments
- MongoDB-backed persistence for users, designs, furniture, and orders

## Tech Stack

| Layer        | Tools                                                  | Visual                                                                                                                                                                                                                                                                                                                                                          |
| ------------ | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend     | Next.js App Router, React 19, TypeScript, Tailwind CSS | ![Next.js](https://img.shields.io/badge/Next.js-black?logo=next.js&logoColor=white) ![React](https://img.shields.io/badge/React-149eca?logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-06b6d4?logo=tailwindcss&logoColor=white) |
| 3D           | Three.js, @react-three/fiber, @react-three/drei        | ![Three.js](https://img.shields.io/badge/Three.js-000000?logo=three.js&logoColor=white) ![React Three Fiber](https://img.shields.io/badge/React%20Three%20Fiber-149eca?logo=react&logoColor=white) ![Drei](https://img.shields.io/badge/Drei-111827?logo=react&logoColor=white)                                                                                 |
| Backend      | Next.js API routes, NextAuth credentials provider      | ![Next.js API](https://img.shields.io/badge/Next.js%20API-black?logo=next.js&logoColor=white) ![NextAuth](https://img.shields.io/badge/NextAuth-111827?logo=auth0&logoColor=white)                                                                                                                                                                              |
| Data         | MongoDB + Mongoose                                     | ![MongoDB](https://img.shields.io/badge/MongoDB-47a248?logo=mongodb&logoColor=white) ![Mongoose](https://img.shields.io/badge/Mongoose-880000?logo=mongoose&logoColor=white)                                                                                                                                                                                    |
| State/Form   | Zustand, React Hook Form, Zod                          | ![Zustand](https://img.shields.io/badge/Zustand-6b4f2a?logo=redux&logoColor=white) ![React Hook Form](https://img.shields.io/badge/React%20Hook%20Form-ec5990?logo=reacthookform&logoColor=white) ![Zod](https://img.shields.io/badge/Zod-3e67b1?logo=zod&logoColor=white)                                                                                      |
| Integrations | AWS S3 (assets), PayHere Sandbox (payments)            | ![AWS S3](https://img.shields.io/badge/AWS%20S3-ff9900?logo=amazons3&logoColor=white) ![PayHere](https://img.shields.io/badge/PayHere-Sandbox-0f766e?logo=googlepay&logoColor=white)                                                                                                                                                                            |

## User Roles

### Admin

- Manage designer accounts
- Moderate platform content
- View system-level data

### Designer

- Create, edit, and publish interior designs
- Configure rooms and furniture arrangement
- Preview layouts in 3D

### Customer

- Register and browse published designs
- Save favorites to collections
- Place advance payments for selected layouts

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment file

Create `.env.local` at the project root.

```env
MONGODB_URI=
NEXTAUTH_SECRET=
NEXT_PUBLIC_APP_URL=http://localhost:3000

AWS_S3_BUCKET_NAME=
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET_URL=

PAYHERE_MERCHANT_ID=
PAYHERE_SECRET=
```

### 3. Start development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Examiner Test Logins

> [!IMPORTANT]
> Use these credentials to quickly test each role during evaluation.

| Role     | Email                  | Password      |
| -------- | ---------------------- | ------------- |
| Designer | `designer@example.com` | `designer123` |
| Admin    | `admin@example.com`    | `admin123`    |
| Customer | `customer@example.com` | `customer123` |

Seed file location:

- `scripts/seed.ts`

## Available Scripts

```bash
npm run dev    # Start local development server
npm run build  # Build production bundle
npm run start  # Run production server
npm run lint   # Run ESLint
```

## API Areas

- Auth: `app/api/auth/[...nextauth]/route.ts`
- Designs: `app/api/designs/*`
- Furniture: `app/api/furniture/*`
- Users: `app/api/users/*`
- Checkout and payments: `app/api/checkout/route.ts`, `app/api/payhere/notify/route.ts`

## Project Structure

```text
app/          Next.js routes, pages, and API endpoints
components/   Reusable UI and feature components
lib/          Auth, database, and integration helpers
models/       Mongoose schemas
scripts/      Utility scripts (including seed script)
store/        Zustand state management
types/        Shared TypeScript types
```

## Scope Notes

- The payment flow currently supports advance payments only.
- This project is a design visualization platform, not a full ERP or inventory system.

## Contributors

This project was designed and implemented by **HCI Group 38** for the PUSL3122 coursework module.

### Team Details

- Module: PUSL3122 - HCI, Computer Graphics and Visualisation (2025-26)
- Team: HCI Group 38
- Project: Furniture Room Designer and Visualisation System

### Member Contributions

| Name                          | Role                                                        | Responsibility                                                                                         |
| ----------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Sethunga Karunarathna         | Team Lead / Graphics Implementation                         | Led project coordination; implemented the 2D/3D design canvas and designer dashboard features.         |
| Katiyapa Manohara             | Full-Stack Developer / Canvas & Customer Related Interfaces | Contributed to canvas interaction features and implemented customer dashboard functionality.           |
| Koswaththa Liyanage           | Backend Developer / Authentication & Marketplace Features   | Implemented user authentication/authorization and the public marketplace module.                       |
| Wickramasinghe Wickramasinghe | Full-Stack Developer / Admin Related Features               | Developed the admin dashboard for managing users, designs, and furniture catalog.                      |
| Mathugamage Gunawardana       | Feature Developer / Design Customization for Customers      | Implemented design customization features for customers to interact with published designs.            |
| Warnamanna Bandara            | UI/UX and Frontend Developer / Requirement Gathering        | Implemented room size configuration, developed the landing page, and supported requirements gathering. |

## Credits

Built by HCI Group 38 for PUSL3122 coursework.

# 🎵 Mood Music AI Monorepo

> A high-performance, scalable Microservices Monorepo architecture for E-Commerce & Digital Game Recharge platforms. Powered by **Turborepo**, **Next.js 16**, **Node.js & Express**, **Prisma ORM**, and **MongoDB**.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [Monorepo Architecture](#-monorepo-architecture)
- [Services & Applications Breakdown](#-services--applications-breakdown)
  - [Apps](#apps)
  - [Microservices](#microservices)
  - [Shared Packages](#shared-packages)
- [Database & Data Models](#-database--data-models)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the Application](#running-the-application)
- [Monorepo Scripts](#-monorepo-scripts)
- [License](#-license)

---

## 🚀 Overview

**Mood Music AI** is structured as an enterprise-grade monorepo containing a modern web application frontend, documentation app, decoupled Node.js microservices for backend logic, and shared internal TypeScript libraries/packages. 

The backend utilizes microservices architecture to handle distinct domains independently:
- **Authentication & User Management**
- **Catalog & Product Management** (Manual & API-based top-ups)
- **Order Processing & Recharge Automations**
- **Wallet & Payment Gateway Integration** (BusanGateway, Wallet balance)
- **Banner & Media Upload Services**

---

## 🛠 Tech Stack

### **Frontend & Tooling**
- **Framework:** [Next.js 16](https://nextjs.org/) (React 19, TypeScript)
- **Monorepo Engine:** [Turborepo 2.x](https://turbo.build/repo)
- **Package Manager:** npm (Workspaces enabled)
- **Code Quality:** ESLint, Prettier, TypeScript static checking

### **Backend & Microservices**
- **Runtime:** Node.js (>=18)
- **Framework:** Express.js (TypeScript)
- **Architecture:** Decoupled Microservices
- **Security & Utilities:** CORS, Morgan, Cookie-Parser, Custom Error/Response Handler libs

### **Database & Infrastructure**
- **Database:** MongoDB
- **ORM:** [Prisma ORM](https://www.prisma.io/)
- **State & Data Sharing:** Centralized `@repo/db` package

---

## 🏗 Monorepo Architecture

```
mood-music-ai/
├── apps/                        # Frontend Web Applications
│   ├── web/                     # Next.js 16 Main E-Commerce & Music App (Port: 3000)
│   └── docs/                    # Next.js Documentation App
│
├── services/                    # Express Backend Microservices
│   ├── admin/                   # Admin Operations & Management
│   ├── auth/                    # Authentication & Authorization Service
│   ├── banner/                  # Promotional Banners & Carousel API
│   ├── fileUpload/              # Media & File Upload Handler
│   ├── order/                   # Order Creation & Lifecycle Management
│   ├── payment/                 # Payment Gateway Integration (BusanGateway & Wallet)
│   ├── product/                 # Product Catalog & Game Top-Up Services
│   ├── recharge/                # Digital Game Top-up & Api Processing Engine
│   ├── user/                    # User Profile & Account Management
│   └── wallet/                  # Digital Wallet & Transaction Ledger
│
└── packages/                    # Shared Packages & Libraries
    ├── db/                      # Shared Prisma Schema & Database Client (MongoDB)
    ├── helpers/                 # Utility functions & helpers
    ├── libs/                    # Common libraries (errorHandler, responseHandler)
    ├── types/                   # Shared TypeScript Types & Interfaces
    ├── eslint-config/           # Centralized ESLint configurations
    └── typescript-config/       # Base tsconfig configurations
```

---

## ⚡ Services & Applications Breakdown

### **Apps**
- **`apps/web`**: Next.js client interface featuring product catalog, user wallet, payment processing, recharge order placement, and responsive UI.
- **`apps/docs`**: Documentation platform built with Next.js for developer guides and API docs.

### **Microservices**
| Service | Folder | Description |
| :--- | :--- | :--- |
| **Auth** | `services/auth` | User registration, login, JWT token issuance, and password security. |
| **User** | `services/user` | User profiles, account status management, roles (user, reseller, admin). |
| **Admin** | `services/admin` | Platform administration, monitoring, product and system controls. |
| **Product** | `services/product` | Game top-up item list, dynamic pricing (user vs. reseller), product input parameters. |
| **Order** | `services/order` | Game recharge order placement, invoice generation, status tracking. |
| **Recharge** | `services/recharge` | Automated API and manual recharge execution pipelines. |
| **Payment** | `services/payment` | Payment processing via gateways (BusanGateway, Wallet) and webhooks. |
| **Wallet** | `services/wallet` | Digital wallet balance deposits, purchases, refunds, and admin adjustments. |
| **Banner** | `services/banner` | Homepage banners and promotional content management. |
| **FileUpload** | `services/fileUpload` | File uploads, image hosting, and storage integration. |

### **Shared Packages**
- **`@repo/db`**: Encapsulates Prisma Client and MongoDB connection.
- **`@repo/libs`**: Provides unified middleware for standard API responses and global error handling (`@repo/errorhandler`).
- **`@repo/types`**: Shared types across microservices and frontend apps.
- **`@repo/eslint-config` & `@repo/typescript-config`**: Standardized code style and compilation rules.

---

## 🗄 Database & Data Models

The system uses **MongoDB** via **Prisma ORM** with the following key domain models:

- `User`: Roles (`user`, `reseller`, `admin`), authentication credentials, account lock state.
- `WalletTransaction`: Wallet movements (`deposit`, `purchase`, `refund`, `admin_adjustment`).
- `Product` & `ProductInput`: Catalog items, top-up input parameters, availability toggles.
- `Item`: Game recharge packages with customer and reseller pricing structures (`price`, `resPrice`, `costPrice`).
- `Order`: Order invoices, recharge type (`manual`, `api`), status (`pending`, `processing`, `completed`, `cancelled`, `failed`, `refunded`).
- `Payment`: Transaction status, payment gateway (`BusanGateway`, `Wallet`).
- `Banner` & `File`: Image URLs and indexed banners.

---

## 💻 Getting Started

### Prerequisites

- **Node.js**: `v18.0.0` or higher
- **Package Manager**: `npm v10.9.2` or compatible
- **Database**: MongoDB cluster instance or local MongoDB server

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/mood-music-ai.git
   cd mood-music-ai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

### Environment Variables

Configure `.env` files in `packages/db` and the respective services as required:

#### `packages/db/.env`
```env
DATABASE_URL="mongodb+srv://<user>:<password>@cluster.mongodb.net/mood-music-db?retryWrites=true&w8=majority"
```

### Running the Application

To start all applications and microservices in development mode concurrently with **Turborepo**:

```bash
npm run dev
```

To run a specific service or app using Turborepo filtering:

```bash
# Run web application only
npx turbo dev --filter=web

# Run auth service only
npx turbo dev --filter=auth
```

---

## 📜 Monorepo Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| **`npm run dev`** | `turbo run dev` | Runs development servers for all apps and microservices. |
| **`npm run build`** | `turbo run build` | Builds production artifacts across the monorepo. |
| **`npm run lint`** | `turbo run lint` | Runs ESLint checks on all workspace projects. |
| **`npm run check-types`** | `turbo run check-types` | Executes TypeScript type checking across all apps & services. |
| **`npm run format`** | `prettier --write ...` | Formats TypeScript, TSX, and Markdown files using Prettier. |

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for details.

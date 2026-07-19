# 🎵 AI Music Mood Classification Monorepo

> A high-performance, scalable Microservices Monorepo architecture for **AI Music & Audio Mood Classification**. Powered by **Turborepo**, **Next.js 16**, **Node.js & Express**, **Prisma ORM**, and **MongoDB**.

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

**AI Music Mood Classification** is structured as a clean, decoupled monorepo containing a modern web application frontend, documentation app, microservices for backend audio/music handling, and shared internal TypeScript libraries.

The backend features a minimal microservices design:
- **Authentication Service (`services/auth`)**: User login, signup, security, and JWT sessions.
- **User Service (`services/user`)**: Account details, roles, and user profile management.
- **FileUpload Service (`services/fileUpload`)**: Audio track & image asset upload processing (S3).
- **Product / Music Catalog Service (`services/product`)**: Audio tracks catalog, genres, and mood classification tags.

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
│   ├── web/                     # Next.js 16 Main AI Music App (Port: 3000)
│   └── docs/                    # Next.js Documentation App
│
├── services/                    # Express Backend Microservices
│   ├── auth/                    # Authentication & Authorization Service (Port: 3001)
│   ├── product/                 # Music Track Catalog & Mood Tagging (Port: 3005)
│   ├── user/                    # User Profile & Account Management (Port: 3007)
│   └── fileUpload/              # Audio & File Upload Handler (Port: 3011)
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
- **`apps/web`**: Next.js client interface featuring audio track browsing, mood classification player, and user profile dashboard.
- **`apps/docs`**: Documentation platform built with Next.js for developer guides and API docs.

### **Microservices**
| Service | Folder | Default Port | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `services/auth` | `3001` | User registration, login, JWT token issuance, and password security. |
| **Product / Music** | `services/product` | `3005` | Music tracks catalog, genres, audio items, and mood classification tags. |
| **User** | `services/user` | `3007` | User profiles, account status management, roles (user, admin). |
| **FileUpload** | `services/fileUpload` | `3011` | Audio files upload, artwork hosting, and AWS S3 storage integration. |

### **Shared Packages**
- **`@repo/db`**: Encapsulates Prisma Client and MongoDB connection.
- **`@repo/libs`**: Provides unified middleware for standard API responses and global error handling (`@repo/errorhandler`).
- **`@repo/types`**: Shared types across microservices and frontend apps.
- **`@repo/eslint-config` & `@repo/typescript-config`**: Standardized code style and compilation rules.

---

## 🗄 Database & Data Models

The system uses **MongoDB** via **Prisma ORM** with the following domain models:

- `User`: Roles (`user`, `admin`), authentication credentials, and user tracks.
- `Product`: Music catalog collections, audio categories, and metadata.
- `Track`: Audio tracks with metadata (`title`, `artist`, `audioUrl`, `duration`), and mood tags (`happy`, `sad`, `energetic`, `calm`, `focused`, `relaxed`).
- `File`: Uploaded audio tracks and image file references.

---

## 💻 Getting Started

### Prerequisites

- **Node.js**: `v18.0.0` or higher
- **Package Manager**: `npm v10.9.2` or compatible
- **Database**: MongoDB cluster instance or local MongoDB server

### Installation

1. **Clone the repository:**
   ```bash
   # SSH
   git clone git@github.com:PremRaj99/AI-Music-Mood-Classification.git
   cd AI-Music-Mood-Classification

   # HTTPS (Alternative)
   git clone https://github.com/PremRaj99/AI-Music-Mood-Classification.git
   cd AI-Music-Mood-Classification
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

### Environment Variables

Set up environment variables for the database and individual microservices as required.

#### 1. Database Connection (`packages/db/.env`)
```env
DATABASE_URL="mongodb+srv://<username>:<password>@<cluster-url>/mood-music-db?retryWrites=true&w=majority"
```

#### 2. Microservice Base Configuration (`services/<service-name>/.env`)
Each service supports standard environment variables:
```env
PORT=3001                          # Service specific port
NODE_ENV=development               # development | production
CORS_ORIGIN=http://localhost:3000   # Allowed origins
```

#### 3. AWS S3 Storage Config (`services/fileUpload/.env`)
```env
AWS_ACCESS_KEY="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_BUCKET_NAME="mood-music-audio-bucket"
AWS_BUCKET_REGION="ap-south-1"
```

---

## 🏃 Running the Application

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

# Run product/music service only
npx turbo dev --filter=product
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

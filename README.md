# 🍣 DashboardRestaurante — RestoAdmin

> A full-featured restaurant management dashboard built with Angular, designed to streamline order processing, inventory management, and staff administration in real time.

![Angular](https://img.shields.io/badge/Angular-v21.1.4-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Screenshots](#-screenshots)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Development Server](#-development-server)
- [Code Scaffolding](#-code-scaffolding)
- [Building](#-building)
- [Testing](#-testing)
- [Additional Resources](#-additional-resources)

---

## 🔍 Overview

**RestoAdmin** is a single-page application (SPA) that provides restaurant administrators and operators with a centralized control panel. It handles the complete lifecycle of orders — from creation to delivery or cancellation — while offering granular management of products, users, and system settings.

The application supports role-based access control (Admin / Operador), dark/light theme switching, multi-currency display (USD/EUR), and real-time order status tracking through a Kanban-style workflow.

---

## ✨ Features

| Module | Description |
|--------|-------------|
| **📦 Orders (Pedidos)** | Kanban board with `Pending` and `Ready` columns, sorted by desired delivery time. Create, update, and transition orders in real time. |
| **❌ Cancelled Orders** | Dedicated view for cancelled orders with restore functionality. Displays client info, address, phone, timestamp, and total. |
| **🕐 Order History** | Searchable and filterable log grouped by date. Supports filtering by status, date range (`Desde` / `Hasta`), and text search (name or phone). |
| **🍽️ Products** | Full CRUD for menu items with photo, ingredients, category, price (CUP), and active/inactive status. Includes duplicate, edit, and delete actions. |
| **👥 User Management** | Admin panel to create, edit, and delete staff accounts with role assignment (`ADMIN` / `OPERADOR`). |
| **⚙️ Settings** | Theme toggle (Light / Dark), preview mode control, and restaurant branding configuration. |
| **💱 Multi-Currency** | Live USD/EUR conversion display for pricing reference. |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Angular 21.1.4](https://angular.dev) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS / Custom SCSS |
| State Management | Angular Signals / Services |
| Testing | [Vitest](https://vitest.dev/) |
| Build Tool | Angular CLI (Vite-powered) |
| Runtime | Node.js ≥ 20.x |

---

## 📸 Screenshots

| Orders Board | Products Catalog |
|:---:|:---:|
| ![Pedidos](docs/screenshots/pedidos.png) | ![Productos](docs/screenshots/productos.png) |

| Order History | User Management |
|:---:|:---:|
| ![Historial](docs/screenshots/historial.png) | ![Usuarios](docs/screenshots/usuarios.png) |

> *Place your actual screenshots in `docs/screenshots/` for the images to render on GitHub.*

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 20.x ([download](https://nodejs.org/))
- **npm** or **pnpm** (recommended)
- **Git**

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/DashboardRestaurante.git

# 2. Navigate into the project directory
cd DashboardRestaurante

# 3. Install dependencies
npm install
# or
pnpm install

# 4. Start the development server
ng serve

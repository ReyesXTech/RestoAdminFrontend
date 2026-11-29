Aquí tienes el README mejorado y profesionalizado. Mantuve tu contenido original de Angular CLI pero lo reorganicé dentro de una estructura que demuestra que es un proyecto serio y bien documentado:

```markdown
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
```

Once the server is running, open your browser and navigate to:

```
http://localhost:4200/
```

The application will automatically reload whenever you modify any of the source files.

---

## 📁 Project Structure

```
DashboardRestaurante/
├── src/
│   ├── app/
│   │   ├── core/              # Singleton services, guards, interceptors
│   │   │   ├── services/
│   │   │   ├── guards/
│   │   │   └── models/
│   │   ├── features/          # Feature modules (lazy-loaded)
│   │   │   ├── pedidos/
│   │   │   ├── cancelados/
│   │   │   ├── historial/
│   │   │   ├── productos/
│   │   │   ├── usuarios/
│   │   │   └── ajustes/
│   │   ├── shared/            # Reusable components, pipes, directives
│   │   │   ├── components/
│   │   │   └── pipes/
│   │   ├── layout/            # Sidebar, header, theme wrapper
│   │   ├── app.component.ts
│   │   └── app.routes.ts
│   ├── assets/                # Static files, images, fonts
│   └── styles/                # Global styles, theme variables
├── docs/
│   └── screenshots/           # README images
├── angular.json
├── package.json
└── tsconfig.json
```

---

## 🖥 Development Server

To start a local development server, run:

```bash
ng serve
```

The application will automatically reload whenever you modify any of the source files.

---

## 🧱 Code Scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

---

## 🏗 Building

To build the project, run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

---

## 🧪 Testing

### Unit Tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

### End-to-End Tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

> ⚠️ Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs (e.g., Cypress, Playwright).

---

## 📚 Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Rafael** — [GitHub](https://github.com/<your-username>) · [LinkedIn](https://linkedin.com/in/<your-profile>)

---

<p align="center">
  <sub>Built with ❤️ and Angular</sub>
</p>
```

---

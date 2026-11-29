# 🍣 RestoAdmin — Restaurant Management Dashboard

> A restaurant management platform that combines an admin dashboard (orders, products, users) with a WhatsApp ordering bot powered by a local LLM. The whole stack runs on Docker, except the LLM, which runs on the host through LM Studio.

![Angular](https://img.shields.io/badge/Angular-21.1.4-DD0031?style=flat-square&logo=angular&logoColor=white)
![.NET](https://img.shields.io/badge/.NET-Backend_API-512BD4?style=flat-square&logo=dotnet&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-336791?style=flat-square&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-Cache-DC382D?style=flat-square&logo=redis&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-Automation-EA4B71?style=flat-square&logo=n8n&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Repository Scope](#-repository-scope)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Services & Ports](#-services--ports)
- [Screenshots](#-screenshots)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
- [Default Credentials](#-default-credentials)
- [Configuration](#-configuration)
- [Useful Docker Commands](#-useful-docker-commands)
- [Local Development](#-local-development)
- [Troubleshooting](#-troubleshooting)
- [License](#-license)
- [Author](#-author)

---

## 🔍 Overview

**RestoAdmin** has two faces:

1. **Admin dashboard** — an Angular SPA where administrators and operators manage the order lifecycle (creation, preparation, delivery, cancellation), the product catalog and staff accounts, with role-based access control.
2. **WhatsApp ordering bot** — customers place orders through WhatsApp. Messages are received by **Evolution API**, processed by an **n8n** workflow that uses a local **LLM (≈4B parameters, served by LM Studio)** as its "brain", and confirmed orders end up in the same database the dashboard reads from.

---

## 🧭 Repository Scope

The system is split across several repositories. This README documents the **overall system and its Docker orchestration**; component internals live in their own repositories.

| Component | Where it lives | Documented here |
|-----------|----------------|:---------------:|
| Frontend (Angular) | This repository | ✅ |
| Docker Compose orchestration | This repository | ✅ |
| Backend API (.NET) | `<backend-repo-url>` | Only how it connects to the rest |
| n8n workflows (bot logic, LLM agent) | `<n8n-repo-url>` | Only how it connects to the rest |
| LM Studio (LLM) | Runs on the host, outside Docker | Only how it connects to the rest |

---

## ✨ Key Features

| Module | Description |
|--------|-------------|
| **📦 Order Management (Kanban)** | Visual board with `Pending` and `Ready` columns. Orders are sorted by desired delivery time to optimize kitchen workflow. |
| **❌ Cancelled Orders** | Dedicated view for cancelled orders with full client details and timestamps, including order restoration. |
| **🕐 Order History** | Searchable log grouped by date. Filter by status, date range, and text (client name or phone). |
| **🍽️ Product Catalog** | Full CRUD for menu items: photo upload, ingredients, category, price (CUP) and active/inactive toggle. |
| **👥 User & Role Management** | Admin panel to manage staff accounts with role-based access control (`ADMIN` / `OPERADOR`). |
| **⚙️ System Settings** | Dark/Light theme, preview modes and restaurant branding. |
| **💱 Multi-Currency Reference** | USD and EUR reference values displayed alongside the local currency (CUP). |
| **🤖 WhatsApp Ordering Bot** | Conversational ordering through WhatsApp, driven by an LLM agent in n8n. Orders pass through a validated draft before being saved. |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Angular 21.1.4 (standalone components, signals), TypeScript |
| **Backend** | .NET REST API, JWT authentication, Serilog |
| **Database** | PostgreSQL 18 (Alpine) |
| **Cache** | Redis (used by Evolution API) |
| **Automation** | n8n (with FFmpeg) |
| **WhatsApp gateway** | Evolution API |
| **LLM** | ~4B-parameter model served by LM Studio (runs on the host, outside Docker) |
| **Infrastructure** | Docker & Docker Compose, one shared bridge network |

---

## 🏗 System Architecture

All containers share the `restoadmin-network` bridge network and reach each other by service name. LM Studio is the only component outside Docker: it runs on the host machine and n8n reaches it through `host.docker.internal`.

```mermaid
flowchart LR
    ADM([Admin / Operator<br/>Browser]) -->|:4200| FE

    CUS([Customer<br/>WhatsApp]) <--> WA((WhatsApp))
    WA <--> EVO

    subgraph DOCKER["Docker · restoadmin-network"]
        FE[Frontend<br/>Angular]
        BE[Backend API<br/>.NET]
        DB[(PostgreSQL)]
        RD[(Redis)]
        EVO[Evolution API]
        N8N[n8n<br/>Workflows + Agent]

        FE -->|REST| BE
        BE -->|read / write| DB
        EVO -->|webhook| N8N
        N8N -->|replies| EVO
        N8N -->|read queries| DB
        N8N -->|order drafts<br/>API key| BE
        EVO --> DB
        EVO --> RD
    end

    N8N -->|host.docker.internal| LLM[LM Studio<br/>LLM ~4B<br/>on the host]
```

### How an order flows

1. The customer writes to the WhatsApp number linked to **Evolution API**.
2. Evolution forwards the message to **n8n** through a webhook.
3. The n8n agent sends the conversation to the **LLM (LM Studio)** to understand the request and decide what to do.
4. For **read-only queries** (menu, prices, availability), n8n queries the database directly.
5. To **create or modify an order**, n8n never writes to the database. It builds an **order draft** and sends it to the **Backend API**, which validates it and, if valid, persists the order.
6. n8n replies to the customer through Evolution API.
7. The **dashboard** reads everything through the Backend API, so new orders appear on the Kanban board.

> The frontend never talks to the database directly: it only calls the Backend API, which owns the data access.

---

## 🔌 Services & Ports

| Service | Container | Image | Host → Container | Purpose |
|---------|-----------|-------|:----------------:|---------|
| `frontend` | `restoadmin-frontend` | `restoadmin-frontend:local-v1` | **4200 → 80** | Angular web app |
| `backend` | `restoadmin-backend` | `restoadmin-backend:local-v1` | **5000 → 8080** | REST API |
| `postgres` | `restoadmin-db` | `postgres:18-alpine` | **5433 → 5432** | Database |
| `redis` | `restoadmin-redis` | `redis:local-v1` | *not exposed* | Cache (internal) |
| `evolution-api-evoapicloud` | `restoadmin-evolution-evoapicloud` | `evoapicloud/evolution-api:local-v1` | **8081 → 8080** | WhatsApp gateway |
| `n8n` | `restoadmin-n8n` | `rxchi1d/n8n-ffmpeg:local-v1` | **5678 → 5678** | Workflows & LLM agent |

**Access from your machine**

| Service | URL |
|---------|-----|
| Frontend | http://localhost:4200 |
| Backend API | http://localhost:5000 |
| n8n | http://localhost:5678 |
| Evolution API | http://localhost:8081 |
| PostgreSQL | `localhost:5433` |

**Access between containers (internal)**

| From → To | Address |
|-----------|---------|
| Backend → PostgreSQL | `postgres:5432` |
| Evolution → PostgreSQL | `postgres:5432` (schema `evolution`) |
| Evolution → Redis | `redis://restoadmin-redis:6379` |
| n8n → Backend | `http://backend:8080` |
| n8n → Evolution API | `http://evolution-api-evoapicloud:8080` |
| Evolution → n8n (webhook) | `http://n8n:5678/webhook/...` |
| n8n → LM Studio | `http://host.docker.internal:<lmstudio-port>` |

> **Why can the backend and Evolution API both use 8080?** Each container has its own network identity, so two containers can listen on the same *internal* port without conflict. Only the **host** ports (left side of the mapping) must be unique: `5000` and `8081`. Inside the network they are told apart by name.
>
> **Why 5433 for PostgreSQL?** To avoid clashing with a local PostgreSQL on `5432`. Containers always use `5432` internally.

---

## 📸 Screenshots

| Order Board (Kanban) | Cancelled Orders |
|:---:|:---:|
| ![Orders](docs/screenshots/pedidos.png) | ![Cancelled Orders](docs/screenshots/pedidos_cancelados.png) |

| Product Catalog | Order History |
|:---:|:---:|
| ![Products](docs/screenshots/productos.png) | ![History](docs/screenshots/historial.png) |

| User Management |
|:---:|
| ![Users](docs/screenshots/usuarios.png) |

---

## ✅ Prerequisites

- **Docker Desktop** (or Docker Engine) with Docker Compose.
- **LM Studio** installed on the host, with a ~4B model downloaded and loaded, and the **local server enabled**. Any free port works; the port and model name are configured in the **agent node of the n8n workflow**.
- **A mobile phone line** to link to Evolution API (scanning a QR code from WhatsApp). The bot currently works with Cuban phone numbers.
- Free host ports: `4200`, `5000`, `5433`, `5678`, `8081`.
- The **backend** and **n8n workflows** repositories (see [Repository Scope](#-repository-scope)).
- At least 8 GB of RAM recommended (the containers use ~700 MB at idle, plus the memory needed by the LLM).

---

## 🚀 Getting Started

### 1. Prepare the Docker images

`docker-compose.yml` references images tagged `local-v1`, which are **local tags** (not published on Docker Hub):

| Image | How to obtain it |
|-------|------------------|
| `restoadmin-frontend:local-v1` | Build from this repository's Dockerfile |
| `restoadmin-backend:local-v1` | Build from the backend repository |
| `evoapicloud/evolution-api:local-v1` | Pull `evoapicloud/evolution-api:<tag>` and retag it |
| `rxchi1d/n8n-ffmpeg:local-v1` | Pull `rxchi1d/n8n-ffmpeg:<tag>` and retag it |
| `redis:local-v1` | Pull `redis:<tag>` and retag it |

```bash
# Example: build the frontend image
docker build -t restoadmin-frontend:local-v1 .

# Example: retag a pulled image
docker pull redis:<tag>
docker tag redis:<tag> redis:local-v1
```

### 2. Create the external n8n volume

The `n8n_data` volume is declared as `external`, so it must exist before starting:

```bash
docker volume create n8n_data
```

### 3. Start the stack

```bash
git clone https://github.com/<your-username>/DashboardRestaurante.git
cd DashboardRestaurante

docker compose up -d
docker compose ps
```

### 4. Set up the bot

1. Open **n8n** at http://localhost:5678 and import the workflows from the n8n repository.
2. In the **agent node**, set the LM Studio URL (`http://host.docker.internal:<port>/v1`) and the model name.
3. Configure the credentials the workflows need (Evolution API key, backend API key).
4. In **Evolution API** (http://localhost:8081), create an instance and **scan the QR code** with the phone line you want to use.
5. Configure the instance **webhook** to point to the n8n webhook using the internal address (`http://n8n:5678/webhook/...`).

### 5. Open the dashboard

Go to **http://localhost:4200** and sign in with the [default credentials](#-default-credentials).

### Stop / remove

```bash
docker compose down       # stop and remove containers
docker compose down -v    # also remove volumes (⚠️ deletes database data)
```

---

## 🔐 Default Credentials

Fixed credentials for the current development stage:

| Role | Username | Password |
|------|----------|----------|
| **Administrator** | `admin` | `Admin123!` |

> ⚠️ For development only. Change every credential and secret before any real deployment.

---

## ⚙️ Configuration

Settings are defined in `docker-compose.yml` as environment variables. These are the ones you should review or change:

### PostgreSQL
| Variable | Description |
|----------|-------------|
| `POSTGRES_USER` | Database user |
| `POSTGRES_PASSWORD` | Database password — **change it** |
| `POSTGRES_DB` | Database name (`restoadmin`) |

### Backend
| Variable | Description |
|----------|-------------|
| `ConnectionStrings__DefaultConnection` | Database connection. Overrides the `localhost` value in `appsettings.json`; inside Docker the host is `postgres`. |
| `ApiKey` | Key used by n8n to call the backend. **Must match the key configured in the n8n workflows.** |
| `Jwt__SecretKey` | JWT signing key (≥ 32 chars) — **change it** |
| `ASPNETCORE_ENVIRONMENT` | `Development` by default |

### Evolution API
| Variable | Description |
|----------|-------------|
| `AUTHENTICATION_API_KEY` | API key to access Evolution API — **change it** |
| `SERVER_URL` | Public URL of the service (use `http://localhost:8081` for the default mapping) |
| `DATABASE_CONNECTION_URI` | PostgreSQL URI; uses its own schema (`?schema=evolution`) |
| `CACHE_REDIS_URI` | Redis URI (`redis://restoadmin-redis:6379`) |
| `GLOBAL_PROXY` | *(Optional)* proxy used by WhatsApp sessions |

### n8n
| Variable | Description |
|----------|-------------|
| `WEBHOOK_URL` | Base URL n8n displays for webhooks |
| n8n account | Your own credentials: set them to whatever you prefer on first access |

> 🔒 **Never commit real secrets.** Move values to a `.env` file (listed in `.gitignore`) and reference them from the compose file as `${VARIABLE}`.

---

## 🧰 Useful Docker Commands

```bash
# Follow logs of one service
docker compose logs -f backend

# Restart one service
docker compose restart n8n

# Shell inside a container
docker exec -it restoadmin-backend sh

# Connect to PostgreSQL
docker exec -it restoadmin-db psql -U postgres -d restoadmin

# Inspect the shared network
docker network inspect restoadmin-network

# Resource usage
docker stats
```

---

## 💻 Local Development

Run the infrastructure in Docker and work on the frontend locally:

```bash
# Infrastructure and backend
docker compose up -d postgres redis backend

# Frontend (from the frontend folder of this repository)
npm install
ng serve          # http://localhost:4200
```

```bash
# Frontend tests
ng test

# Production build
ng build
```

For backend and n8n development, see their own repositories.

---

## 🩺 Troubleshooting

| Problem | Likely cause / fix |
|---------|--------------------|
| `docker compose up` fails with *external volume not found* | Run `docker volume create n8n_data`. |
| *Image not found* for a `local-v1` tag | Build or retag the image as described in [Getting Started](#1-prepare-the-docker-images). |
| Port already in use | Change the left side of the mapping (e.g. `4201:80`). |
| n8n can't reach the LLM | Check that the LM Studio server is running and use `host.docker.internal:<port>`, not `localhost`. |
| n8n can't call the backend or Evolution | Use service names (`http://backend:8080`), not `localhost:5000`. |
| Evolution doesn't deliver messages to n8n | Check the instance webhook uses the internal address `http://n8n:5678/webhook/...`. |
| Backend returns 401 to n8n | The `ApiKey` in the compose file and in the n8n workflow don't match. |
| Data lost after restart | You ran `docker compose down -v`. |

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Rafael**
[GitHub](https://github.com/<your-username>) • [LinkedIn](https://linkedin.com/in/<your-profile>)

---

<p align="center">
  <sub>Built with ❤️ using Angular, .NET, n8n and Docker</sub>
</p>

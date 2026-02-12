# SignalMesh
### Market Intelligence & Manipulation Detection Platform

![Build Status](https://img.shields.io/badge/build-passing-brightgreen?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![License](https://img.shields.io/badge/license-Proprietary-red?style=for-the-badge)

## ⚡ System Overview

SignalMesh is a **production-grade market surveillance system** engineered to identify coordinated, inorganic trading behaviors. By correlating market microstructure data with behavioral graph analytics, it provides risk-weighted suspicion scores with fully interpretable evidence trails. This is not a toy project; it is designed for scale, utilizing time-series databases and graph theory to map actor relationships in real-time.

---

## 🏗️ Technical Architecture

The platform operates on a microservices-based architecture, decoupling the ingestion, analysis, and presentation layers for maximum throughput and reliability.

```mermaid
graph TD
    Client[React Frontend] -->|REST/WS| Backend[NestJS API Gateway]
    Backend -->|read/write| PG[(PostgreSQL / TimescaleDB)]
    Backend -->|graph query| Neo4j[(Neo4j Graph DB)]
    Backend -->|RPC/HTTP| AI[Python AI Engine]
    
    subgraph "Data Processing Layer"
        AI -->|Analysis| PG
        AI -->|Graph Updates| Neo4j
    end
```

### Core Services
| Service | Tech Stack | Port | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** | React, Vite, D3.js, Tailwind | `5173` | Real-time visualization dashboard |
| **Backend API** | NestJS, TypeORM, Passport | `3000` | Orchestration, Auth, Data Management |
| **AI Engine** | FastAPI, NetworkX, Scikit-learn | `8000` | Statistical Scoring, ML Models |
| **Time-Series DB** | PostgreSQL + TimescaleDB | `5432` | High-frequency market data storage |
| **Graph DB** | Neo4j | `7474` | Entity relationship mapping |

---

## � Key Capabilities

### 1. Advanced Coordination Analysis
- **Graph Theory Application**: Utilizes **Louvain Community Detection** and **K-Clique Percolation** to identify non-obvious actor clusters.
- **Centrality Scoring**: Calculates Betweenness, Degree, and Eigenvector centrality to pinpoint key market influencers.
  
### 2. Probabilistic Risk Engine
- **Ensemble Scoring**: Aggregates signals from Isolation Forests (Anomalies) and Graph Topology (Coordination).
- **Evidence Trails**: Generates natural language justifications for every risk score (e.g., "High centrality combined with 3+ high-risk neighbors").

### 3. High-Performance Ingestion
- **TimescaleDB Integration**: Optimized for high-velocity tick data ingestion and rapid time-window queries.
- **Automated Anomaly Detection**: Real-time outlier detection using Local Outlier Factor (LOF) algorithms.

---

## 🛠️ Deployment & Setup

### Prerequisites
- Docker Desktop (Allocated: 4GB+ RAM)
- Node.js 20+ (LocalDev)
- Python 3.11+ (LocalDev)

### 1. Initialization
```bash
git clone <repo-url> market-sentinel
cd market-sentinel
cp .env.example .env
```

### 2. Container Orchestration
Launch the entire stack. This will provision all database containers and application services.
```bash
docker-compose up -d --build
```
> **Note**: First-time startup may take 2-3 minutes as PostgreSQL and Neo4j initialize their schemas.

### 3. Verification
Ensure all services are operational:
- **Dashboard**: [http://localhost:5173](http://localhost:5173)
- **API Swagger**: [http://localhost:3000/api/docs](http://localhost:3000/api/docs)
- **Neo4j Browser**: [http://localhost:7474](http://localhost:7474)

---

## � API Quick Reference

Full documentation available via Swagger/OpenAPI on `localhost:3000`.

### Auth
- `POST /api/auth/login` - Exchange credentials for JWT.

### Intelligence
- `GET /api/coordination/graph` - Retrieve the raw NetworkX graph data structure.
- `GET /api/risk/assessment` - Fetch the current consolidated risk vector.
- `POST /analyze/anomalies` - Force trigger the isolation forest model on latest window.

---

## 👨‍� Development Protocol

### Backend (NestJS)
```bash
cd backend
npm install
npm run start:dev
```

### AI Engine (Python)
```bash
cd ai-engine
pip install -r requirements.txt
uvicorn main:app --reload
```

---

## 🔐 Security Defaults
**Warning**: Default credentials are strictly for development environments.

- **Neo4j**: `neo4j` / `signalmesh_dev_2024`
- **Postgres**: `postgres` / `signalmesh_dev_2024`

---

**© 2024 SignalMesh Development Team** | Proprietary Software

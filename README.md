# FlowMind IA 

> **AI-Native Scalable Project Management Platform**

**FlowMind IA** é uma plataforma de gerenciamento de projetos orientada por IA, construída com foco em **arquitetura escalável**, **resiliência** e **design de sistemas modernos**.

Pense em uma mistura entre **Jira**, **Linear** e agentes de IA especializados.

Em vez de apenas armazenar tarefas, o FlowMind analisa continuamente o board para:

* Priorizar tarefas automaticamente
* Estimar esforço com base em histórico real (RAG)
* Detectar gargalos e riscos de atraso
* Gerar insights operacionais em background

A IA não bloqueia o fluxo do usuário: toda análise roda de forma **assíncrona via filas resilientes**.

---

## ✨ Core Features

### 🤖 AI Task Prioritization

Cada tarefa recebe um **AI Priority Score**, calculado dinamicamente com base em:

* urgência
* complexidade
* dependências
* risco de atraso

---

### ⏱ Smart Estimation (RAG-based)

O **Estimator Agent** não gera estimativas aleatórias.

Ele usa **RAG (Retrieval-Augmented Generation)** para buscar tarefas similares já concluídas no projeto e estimar horas usando contexto histórico real.

Exemplo:

* Task anterior: CRUD auth → 6h
* Task atual: OAuth + JWT → ~7h estimadas

---

### 🚨 Blocker Detection

O **Blocker Detector Agent** analisa o board periodicamente e detecta:

* tarefas sem assignee
* tarefas paradas por muitos dias
* tarefas em risco de atraso
* gargalos em sprints

---

### ⚡ Async AI Pipeline

Processos pesados de IA são executados em **background workers**, evitando bloquear requests HTTP.

Fluxo:

Task criada → salva no banco → job enfileirado → AI processa → dashboard atualizado

---

## 🏗️ Architecture

O projeto segue princípios de:

* Clean Architecture
* Domain-Driven Design (DDD)
* Dependency Inversion
* Queue-Based Async Processing

Arquitetura em camadas:

```id="a1"
Presentation → Application → Domain ← Infrastructure
```

Responsabilidades:

### Presentation

Camada HTTP/UI.

Responsável por:

* Controllers
* Routes
* Middlewares
* Request/Response mapping

---

### Application

Contém os **Use Cases**.

Exemplos:

* CreateTask
* CreateProject
* UpdateTaskStatus

Regras de orquestração ficam aqui.

---

### Domain

O núcleo do sistema.

Contém:

* Entities
* Domain Rules
* Domain Events
* Repository Contracts

Essa camada **não depende de frameworks**.

---

### Infrastructure

Tudo que é externo ao core:

* Prisma
* Redis
* BullMQ
* OpenAI
* PostgreSQL

---

## 📊 System Design

```mermaid
flowchart TD
    A[Next.js Frontend] --> B[Fastify API]
    B --> C[Application Use Cases]
    C --> D[Domain Layer]
    D --> E[Repository Interfaces]
    E --> F[Prisma Repositories]
    F --> G[(PostgreSQL)]

    C --> H[Queue Service]
    H --> I[(Redis/BullMQ)]

    I --> J[Estimator Agent]
    I --> K[Blocker Detector Agent]

    J --> L[OpenAI API]
    K --> L
```

---

## 📁 Project Structure

```bash id="a2"
flowmind IA /
├── apps/
│   ├── api/
│   │   └── src/
│   │       ├── application/
│   │       │   └── use-cases/
│   │       │       └── CreateTask/
│   │       │           ├── CreateTaskUseCase.ts
│   │       │           └── CreateTaskUseCase.spec.ts
│   │       ├── domain/
│   │       │   ├── entities/
│   │       │   │   ├── Task.ts
│   │       │   │   └── Project.ts
│   │       │   └── repositories/
│   │       │       ├── ITaskRepository.ts
│   │       │       └── IProjectRepository.ts
│   │       ├── infrastructure/
│   │       │   ├── ai/
│   │       │   │   ├── agents/
│   │       │   │   │   ├── EstimatorAgent.ts
│   │       │   │   │   └── BlockerDetectorAgent.ts
│   │       │   │   └── AiWorker.ts
│   │       │   ├── database/
│   │       │   │   ├── prisma/
│   │       │   │   │   └── schema.prisma
│   │       │   │   └── repositories/
│   │       │   │       └── PrismaTaskRepository.ts
│   │       │   └── queue/
│   │       │       └── BullMQService.ts
│   │       ├── presentation/
│   │       │   └── http/
│   │       │       ├── controllers/
│   │       │       │   └── TaskController.ts
│   │       │       └── routes/
│   │       │           └── taskRoutes.ts
│   │       ├── shared/
│   │       │   ├── errors/
│   │       │   │   └── AppError.ts
│   │       │   └── utils/
│   │       │       ├── env.ts
│   │       │       └── logger.ts
│   │       └── server.ts
│   └── web/
│       └── src/
│           └── app/
│               ├── dashboard/
│               │   └── page.tsx
│               ├── layout.tsx
│               └── page.tsx
├── docker-compose.yml
├── turbo.json
└── package.json
```

---

## 🛠 Tech Stack

### Backend

* Node.js
* TypeScript
* Fastify
* Prisma ORM
* PostgreSQL
* BullMQ
* Redis
* OpenAI API
* Vitest

---

### Frontend

* Next.js 14
* App Router
* TypeScript
* Tailwind CSS
* shadcn/ui

---

### Infra

* Docker Compose
* GitHub Actions (CI)
* Monorepo (Turborepo)

---

## 📈 Scalability Decisions

Este projeto foi desenhado com foco em escalabilidade.

---

### Stateless API

A API não mantém estado em memória.

Isso permite escalar horizontalmente com múltiplas instâncias.

---

### Queue-Based Processing

Operações pesadas de IA não rodam durante requests.

Benefícios:

* menor latência
* melhor throughput
* retry automático
* isolamento de falhas

---

### Graceful Degradation

Mesmo que Redis ou a pipeline de IA falhem:

* tarefas continuam sendo criadas
* sistema permanece funcional

Exemplo de decisão arquitetural:

```ts id="a3"
try {
   await queueService.add(...)
} catch {
   // AI failure should not block task creation
}
```

---

### Repository Abstraction

O domínio depende de interfaces, não de ORM.

Isso permite trocar:

* Prisma → TypeORM
* PostgreSQL → MongoDB
* BullMQ → Kafka

sem reescrever business logic.

---

## ⚖️ Engineering Trade-offs

Nem toda decisão priorizou simplicidade.

Alguns trade-offs escolhidos:

### Monorepo

Prós:

* shared contracts
* melhor organização
* versionamento centralizado

Contras:

* setup inicial mais complexo

---

### Clean Architecture

Prós:

* testabilidade
* baixo acoplamento
* alta manutenibilidade

Contras:

* mais boilerplate

---

### Async AI via Queue

Prós:

* resiliente
* escalável
* baixa latência

Contras:

* maior complexidade operacional

---

## 🧪 Testing Strategy

Os Use Cases são testados isoladamente.

Sem:

* banco
* Redis
* OpenAI
* APIs externas

Somente lógica de negócio com mocks tipados.

Objetivo:

Garantir que o core do sistema seja determinístico e confiável.

---

## 🚀 Running Locally

### Requirements

* Node.js 20+
* Docker Desktop

---

### Clone repository

```bash id="a4"
git clone https://github.com/arcspots/flowmind.git
cd flowmind
```

---

### Install dependencies

```bash id="a5"
npm install
```

---

### Start services

```bash id="a6"
docker-compose up -d
```

Isso sobe:

* PostgreSQL
* Redis

---

### Configure environment

```bash id="a7"
cp apps/api/.env.example apps/api/.env
```

Adicione:

```env id="a8"
DATABASE_URL=
REDIS_URL=
OPENAI_API_KEY=
JWT_SECRET=
```

---

### Run migrations

```bash id="a9"
npm run db:migrate
```

---

### Start project

```bash id="a10"
npm run dev
```

---

## Endpoints

Frontend:

```id="a11"
http://localhost:3000
```

API:

```id="a12"
http://localhost:3001
```

---

## 🖼 Screenshots


### Dashboard

*<img width="1920" height="900" alt="print screen_flowmind" src="https://github.com/user-attachments/assets/6da96c8f-1a1f-4d44-8317-88168b4b67a6" />
*
---

## 🔮 Future Improvements

Roadmap planejado:

* Multi-tenancy
* RBAC (roles & permissions)
* WebSockets
* Real-time board updates
* Sprint Planner Agent
* Risk Analyzer Agent
* Notification Service
* Observability (metrics/tracing)
* Production deployment

---

## 💡 Why This Project Exists

FlowMind IA foi criado para demonstrar capacidade em:

* software architecture
* system design
* scalable backend engineering
* async distributed processing
* AI integration beyond simple API calls

O objetivo não era apenas construir um dashboard.

Era modelar como sistemas modernos de produção são desenhados.

---

## 👨‍💻 Author

Desenvolvido por **Alyson Ribeiro**

GitHub: https://github.com/arcspots 

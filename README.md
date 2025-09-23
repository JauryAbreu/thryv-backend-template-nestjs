# Thryv Backend Template - NestJS

A production-ready Node.js template built with TypeScript and NestJS, designed for microservices architecture with AWS Lambda deployment support. Features modular design, PostgreSQL/DynamoDB integration, Auth0 authentication, and comprehensive observability with Datadog and Cube Cloud analytics.

## 🏗️ Architecture Overview

This template implements a modular microservices architecture using:

- **Framework**: NestJS with TypeScript (strict mode)
- **Databases**: PostgreSQL (via TypeORM) and DynamoDB (AWS SDK v3)
- **Authentication**: Auth0 JWT with RS256 validation
- **Deployment**: AWS Lambda via Serverless Framework
- **Observability**: Datadog APM, CloudWatch logging, Cube Cloud analytics
- **Testing**: Jest with unit, integration, and E2E tests
- **Code Quality**: ESLint, Prettier, Husky pre-commit hooks

### Entity Design

#### Customer Entity (PostgreSQL)
- **id**: UUID (primary key)
- **identification**: string (max 25 chars, unique)
- **name**: string (max 50 chars)  
- **lastname**: string (max 50 chars)
- **dateBorn**: date
- **gender**: enum ['male','female','other']
- **status**: enum ['active','pending','inactive']
- **createDate/updateDate**: UTC timestamps
- **deletedAt**: nullable datetime for soft delete

#### Company Entity (DynamoDB)
- **id**: UUID (partition key)
- **identification**: string (max 25 chars, GSI)
- **name**: string (max 50 chars)
- **alias**: string (max 100 chars)
- **address**: string (max 250 chars)
- **status**: enum ['active','pending','inactive']
- **createDate/updateDate**: ISO 8601 strings
- **deletedAt**: nullable for soft delete

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Docker & Docker Compose
- AWS CLI (for deployment)
- Auth0 account (for authentication)

### Local Development Setup

1. **Clone and install dependencies**
```bash
git clone <repository-url>
cd thryv-backend-template-nestjs
npm install
```

2. **Environment configuration**
```bash
cp .env.example .env.development
# Edit .env.development with your configuration
```

3. **Start local services**
```bash
# Start PostgreSQL, DynamoDB Local, and supporting services
npm run docker:up

# Run database migrations and seed data
npm run seed:dev

# Note: If you encounter database connection issues, clean Docker volumes:
# docker-compose down -v && docker-compose up postgres dynamodb-local -d
```

4. **Start the application**
```bash
# Development mode with hot reload
npm run start:dev

# Application will be available at http://localhost:3000
# API documentation at http://localhost:3000/api/docs
```

### Environment Variables

Required environment variables (see `.env.example` for complete list):

```bash
# Core Configuration
NODE_ENV=development
PORT=3000

# Database URLs
DATABASE_URL=postgresql://postgres:password@localhost:5432/thryv_db
DYNAMODB_REGION=us-east-1
DYNAMODB_TABLE_COMPANY=company-table
DYNAMODB_ENDPOINT=http://localhost:8000  # Local development only

# AWS Credentials
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1

# Auth0 Configuration
AUTH0_DOMAIN=your-domain.auth0.com
AUTH0_AUDIENCE=your-api-identifier
AUTH0_JWKS_URI=https://your-domain.auth0.com/.well-known/jwks.json

# Observability
DD_API_KEY=your-datadog-api-key
DD_SERVICE=thryv-backend
DD_ENV=development
CUBE_API_URL=https://your-deployment.cubecloud.dev/cubejs-api/v1
CUBE_API_TOKEN=your-cube-token

# Security & Performance
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
RATE_LIMIT_TTL=60
RATE_LIMIT_LIMIT=100
LOG_LEVEL=debug
```

## 📡 API Endpoints

All endpoints require `Authorization: Bearer <jwt-token>` header.

### Customers (PostgreSQL)
- `POST /customers` - Create customer
- `GET /customers` - List customers (supports pagination & status filter)
- `GET /customers/:id` - Get customer by ID
- `GET /customers/identification/:identification` - Get by identification
- `PUT /customers/:id` - Update customer
- `DELETE /customers/:id` - Soft delete customer
- `PATCH /customers/:id/restore` - Restore deleted customer

### Companies (DynamoDB)  
- `POST /companies` - Create company
- `GET /companies` - List companies (supports pagination & status filter)
- `GET /companies/:id` - Get company by ID
- `GET /companies/identification/:identification` - Get by identification
- `PUT /companies/:id` - Update company
- `DELETE /companies/:id` - Soft delete company
- `PATCH /companies/:id/restore` - Restore deleted company

### Reports & Analytics
- `GET /reports/customers` - Customer analytics report
- `GET /reports/companies` - Company analytics report  
- `GET /reports/dashboard` - Combined analytics dashboard
- `GET /reports/health` - Reports service health check

### Health & Status
- `GET /` - Basic health check
- `GET /health` - Detailed health check with system info

## 🧪 Testing

### Running Tests

```bash
# Unit tests
npm run test

# Integration tests  
npm run test:integration

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

### Test Database Setup

Tests use isolated test databases:
- PostgreSQL: `thryv_test_db`
- DynamoDB Local: `company-table-test`

Test configuration automatically mocks Auth0 JWT validation.

## 🐳 Docker Development

The template includes comprehensive Docker support:

```bash
# Start all services (app, PostgreSQL, DynamoDB, Redis, Admin UIs)
docker-compose up

# Alternative: Development version with additional services
docker-compose -f docker-compose.dev.yml up

# View logs
docker-compose logs -f app

# Stop all services
docker-compose down

# Clean restart (removes volumes and cached data)
docker-compose down -v && docker-compose up --build
```

### Included Services
- **Application**: NestJS app with hot reload
- **PostgreSQL**: Database with PgAdmin UI (port 8080)
- **DynamoDB Local**: NoSQL database with Admin UI (port 8001)  
- **Redis**: Caching layer
- **Health checks**: Automatic service dependency management

### Viewing Application Logs

To view real-time application logs:

```bash
# View main application logs
docker-compose logs -f app

# View logs from all services
docker-compose logs -f

# View logs from a specific service
docker-compose logs -f postgres
docker-compose logs -f dynamodb-local

# View last N logs
docker-compose logs --tail=100 app

# View logs without real-time following
docker-compose logs app
```

The structured JSON logs will appear in readable format and include:
- **timestamp**: UTC timestamp
- **level**: Log level (info, error, debug, warn)
- **message**: Descriptive message
- **requestId**: Unique request ID
- **service**: Service name (thryv-backend)
- **traceId**: Datadog trace ID (if enabled)

## ☁️ AWS Lambda Deployment

### Deployment Commands

```bash
# Install Serverless Framework globally
npm install -g serverless@3

# Build and deploy to development
npm run build
npm run serverless:deploy:dev

# Deploy to staging  
npm run serverless:deploy:staging

# Deploy to production
npm run serverless:deploy:prod

# Remove deployment
npm run serverless:remove
```

### AWS Resources Created

The serverless deployment creates:
- **Lambda Functions**: API and Reports handlers
- **DynamoDB Table**: Company table with GSI
- **CloudWatch Log Groups**: Structured logging  
- **IAM Roles**: Least privilege access
- **API Gateway**: HTTP endpoints with CORS

### Environment-Specific Deployment

Configure environment variables for each stage:

```bash
# Development
export SERVERLESS_STAGE=development
export DATABASE_URL=postgresql://...
export DYNAMODB_TABLE_COMPANY=company-dev
export AUTH0_DOMAIN=dev.auth0.com
# ... other dev-specific vars

# Staging  
export SERVERLESS_STAGE=staging
# ... staging-specific vars

# Production
export SERVERLESS_STAGE=production  
# ... production-specific vars
```

## 📊 Observability & Monitoring

### Datadog Integration

The template includes comprehensive Datadog integration:

- **APM Tracing**: Automatic request tracing with custom tags
- **Structured Logging**: JSON logs with correlation IDs
- **Custom Metrics**: Request counts, error rates, latency
- **Service Map**: Automatic service discovery

Configuration:
```bash
DD_API_KEY=your-datadog-key
DD_SERVICE=thryv-backend  
DD_ENV=production
DD_VERSION=1.0.0
DD_TRACE_ENABLED=true
```

### CloudWatch Logging

Structured JSON logs automatically forwarded to CloudWatch:

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "level": "info", 
  "message": "Customer created successfully",
  "service": "thryv-backend",
  "requestId": "uuid-123",
  "traceId": "datadog-trace-id",
  "userId": "auth0-user-id"
}
```

### Cube Cloud Analytics

Integrated analytics with Cube Cloud for advanced reporting:

- **Real-time Dashboards**: Customer and company metrics
- **Custom Queries**: Flexible data exploration  
- **API Integration**: Automatic data forwarding
- **Business Intelligence**: Growth and trend analysis

## 🔒 Security & Authentication

### Auth0 JWT Validation

- **Algorithm**: RS256 with JWKS validation
- **Claims Validation**: Issuer, audience, expiration
- **Role-Based Access**: Custom roles claim support
- **Rate Limiting**: Configurable per endpoint

### Example JWT Payload
```json
{
  "sub": "auth0|user-123",
  "email": "user@example.com", 
  "roles": ["admin", "analyst"],
  "permissions": ["read:customers", "write:companies"],
  "aud": "thryv-api",
  "iss": "https://thryv.auth0.com/"
}
```

### Security Headers & Middleware

- **Helmet**: Security headers (CSP, HSTS, etc.)
- **CORS**: Configurable cross-origin policies
- **Rate Limiting**: Request throttling
- **Input Validation**: Class-validator with DTOs
- **SQL Injection Prevention**: TypeORM parameterized queries

## 📁 Project Structure

```
src/
├── common/                    # Shared modules
│   ├── auth/                 # Authentication & authorization
│   │   ├── guards/           # JWT & roles guards
│   │   ├── strategies/       # Passport strategies
│   │   └── auth.module.ts
│   ├── interceptors/         # Logging & response interceptors
│   ├── services/            # Shared services (logger)
│   └── common.module.ts
├── config/                   # Configuration files
│   ├── database.config.ts    # TypeORM configuration
│   └── tracing.config.ts     # Datadog tracing setup
├── modules/                  # Business modules
│   ├── customer/            # Customer module (PostgreSQL)
│   │   ├── controllers/     # REST controllers  
│   │   ├── dto/            # Data transfer objects
│   │   ├── entities/       # TypeORM entities
│   │   ├── services/       # Business logic
│   │   └── customer.module.ts
│   ├── company/            # Company module (DynamoDB)  
│   │   ├── controllers/
│   │   ├── dto/
│   │   ├── entities/       # DynamoDB entities
│   │   ├── repositories/   # DynamoDB repository
│   │   ├── services/
│   │   └── company.module.ts
│   └── reports/            # Analytics & reporting
│       ├── controllers/
│       ├── services/       # Cube Cloud integration
│       └── reports.module.ts
├── app.controller.ts       # Health check endpoints
├── app.module.ts          # Root application module
├── app.service.ts         # Application service
├── main.ts               # Application entry point
└── lambda.ts            # AWS Lambda entry point

scripts/                   # Utility scripts
├── init-db.sql           # PostgreSQL initialization
└── seed.ts              # Database seeding script

test/                     # Test configuration
├── jest-e2e.json        # E2E test config
├── jest-integration.json # Integration test config  
└── setup.ts             # Test setup & mocks

docker/                   # Docker configuration
└── dynamodb/            # DynamoDB Local data

```

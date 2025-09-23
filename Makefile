# Thryv Backend Template - Makefile
# Simplifies common development and deployment tasks

.PHONY: help install dev test lint format deploy clean setup

# Default target
help: ## Show this help message
	@echo "Thryv Backend Template - Available Commands:"
	@echo ""
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo ""
	@echo "Environment Management:"
	@echo "  make env-dev     Generate development environment"
	@echo "  make env-staging Generate staging environment"  
	@echo "  make env-prod    Generate production environment"
	@echo ""
	@echo "Deployment:"
	@echo "  make deploy-dev     Deploy to development"
	@echo "  make deploy-staging Deploy to staging"
	@echo "  make deploy-prod    Deploy to production"

## Development Commands
install: ## Install dependencies
	npm install

dev: ## Start development environment with all services
	npm run dev

dev-fast: ## Start development without infrastructure setup
	npm run dev:skip-infra

setup: ## Setup databases and infrastructure
	npm run setup:db

clean: ## Clean build artifacts and caches
	rm -rf dist/
	rm -rf node_modules/.cache/
	rm -rf coverage/
	docker system prune -f

## Code Quality Commands
lint: ## Run ESLint
	npm run lint:check

lint-fix: ## Fix ESLint issues
	npm run lint:fix

format: ## Check code formatting
	npm run format:check

format-fix: ## Fix code formatting
	npm run format:fix

## Testing Commands  
test: ## Run all tests
	npm run test:all

test-unit: ## Run unit tests only
	npm run test:unit

test-integration: ## Run integration tests only
	npm run test:integration

test-e2e: ## Run end-to-end tests only
	npm run test:e2e

test-watch: ## Run tests in watch mode
	npm run test:watch

## Build Commands
build: ## Build the application
	npm run build

build-docker: ## Build Docker image
	docker build -t thryv-backend-template .

## Database Commands
db-setup: ## Setup all databases
	npm run setup:db

db-migrate: ## Run database migrations
	npx prisma db push

db-seed: ## Seed databases with sample data  
	npm run seed

db-studio: ## Open Prisma Studio
	npm run prisma:studio

## Environment Management
env-dev: ## Generate development environment file
	npm run env:generate development

env-staging: ## Generate staging environment file
	npm run env:generate staging

env-prod: ## Generate production environment file
	npm run env:generate production

env-validate: ## Validate current environment file
	npm run env:validate .env

## Deployment Commands
deploy-dev: ## Deploy to development environment
	npm run deploy:dev

deploy-staging: ## Deploy to staging environment
	npm run deploy:staging

deploy-prod: ## Deploy to production environment
	npm run deploy:prod

deploy-dev-fast: ## Deploy to dev without tests
	npm run deploy:dev-fast

## Infrastructure Commands
infra-up: ## Start local infrastructure (Docker)
	docker-compose up -d

infra-down: ## Stop local infrastructure
	docker-compose down

infra-logs: ## View infrastructure logs
	docker-compose logs -f

## Quality Assurance
qa: ## Run complete quality check suite
	npm run lint:check
	npm run format:check
	npm run test:all
	npm run build

security-audit: ## Run security audit
	npm audit
	npm run test:security

## Documentation
docs: ## Generate documentation
	@echo "Generating API documentation..."
	npm run build
	@echo "API documentation available at http://localhost:3000/api when server is running"

## Utility Commands
logs: ## View application logs
	tail -f logs/app.log

status: ## Show project status
	@echo "Thryv Backend Template Status:"
	@echo "Node version: $$(node --version)"
	@echo "NPM version: $$(npm --version)"
	@echo "Git branch: $$(git branch --show-current 2>/dev/null || echo 'Not a git repo')"
	@echo "Git status: $$(git status --porcelain 2>/dev/null | wc -l | xargs) files changed"
	@echo "Dependencies: $$([ -d node_modules ] && echo 'Installed' || echo 'Not installed')"
	@echo "Build: $$([ -d dist ] && echo 'Available' || echo 'Not built')"

update-deps: ## Update all dependencies
	npm update
	npm audit fix

## Docker Commands
docker-run: ## Run application in Docker
	docker run -d --name thryv-backend -p 3000:3000 thryv-backend-template

docker-stop: ## Stop Docker container
	docker stop thryv-backend || true
	docker rm thryv-backend || true

docker-shell: ## Get shell in Docker container
	docker exec -it thryv-backend /bin/bash

## Quick Start
quick-start: install env-dev setup dev ## Complete setup and start development

## Production Ready
prod-ready: qa security-audit build ## Verify production readiness

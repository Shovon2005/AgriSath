.PHONY: help setup venv install setup-frontend run-backend run-frontend dev test train audit experiments report-card \
        lint typecheck frontend-test frontend-build verify-all clean

PYTHON := .venv/bin/python
PYTEST := .venv/bin/pytest

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[32m%-16s\033[0m %s\n", $$1, $$2}'

setup: venv install setup-frontend ## One-shot environment setup (Python + Node)

venv:
	uv venv .venv --python 3.10

install: ## Install backend dependencies (editable)
	uv pip install -r backend/requirements.txt -e "backend[dev]"

setup-frontend: ## Install frontend dependencies
	cd frontend && npm install

run-backend: ## Start the Flask API on :5001
	$(PYTHON) backend/scripts/run_server.py

run-frontend: ## Start the Next.js UI on :3000
	cd frontend && npm run dev

dev: ## Start API and UI together (Ctrl-C stops both)
	@trap 'kill 0' INT TERM; \
	$(PYTHON) backend/scripts/run_server.py & \
	(cd frontend && npm run dev) & \
	wait

test: ## Backend tests
	cd backend && ../$(PYTEST) -q tests/

train: ## Train and persist all four models
	$(PYTHON) backend/scripts/train.py

audit: ## Dataset audit report
	$(PYTHON) backend/scripts/audit_data.py

experiments: ## Benchmarks, XAI stability, tables
	$(PYTHON) backend/scripts/evaluate.py

report-card: ## Generate the college report-card PDF
	$(PYTHON) backend/scripts/generate_college_report_card.py

lint: ## Ruff (Python) + ESLint
	$(PYTHON) -m ruff check backend/agrisathi backend/scripts backend/tests
	cd frontend && npm run lint

typecheck: ## TypeScript type check
	cd frontend && npm run typecheck

frontend-test: ## Frontend unit and component tests
	cd frontend && npm test

frontend-build: ## Production build of the UI
	cd frontend && npm run build

verify-all: lint typecheck test frontend-test frontend-build ## Everything CI runs

clean: ## Remove caches and build output
	rm -rf .pytest_cache backend/.pytest_cache backend/*.egg-info frontend/.next
	find . -type d -name "__pycache__" -not -path "./.venv/*" -not -path "./frontend/node_modules/*" -exec rm -rf {} +

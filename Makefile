.PHONY: dev-backend dev-frontend docker-build docker-run test

dev-backend:
	@echo "Iniciando backend en modo desarrollo..."
	cd backend && \
	pip install -q fastapi "uvicorn[standard]" polars pydantic python-multipart pytest httpx && \
	uvicorn app.main:app --reload --port 8000

dev-frontend:
	@echo "Iniciando frontend en modo desarrollo..."
	cd frontend && \
	npm install && \
	npm run dev

docker-build:
	@echo "Construyendo imagen Docker multi-stage..."
	docker compose build

docker-run:
	@echo "Levantando contenedor principal en background..."
	docker compose up -d

test:
	@echo "Ejecutando pruebas integradas en Docker..."
	docker compose --profile test run --rm tests

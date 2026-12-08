.PHONY: install lint test build build-web build-python up down clean

install:
	npm ci
	python3 -m venv .venv
	. .venv/bin/activate && pip install -r requirements.txt pytest ruff build
	npm --prefix web ci

lint:
	npx eslint src tests tools
	npx prettier --check "src/**/*.js" "tests/**/*.js" "web/src/**/*.{js,css}"
	. .venv/bin/activate && ruff check . && ruff format --check .

test:
	npm test
	. .venv/bin/activate && pytest -q

build: build-web build-python

build-web:
	npm --prefix web run build

build-python:
	. .venv/bin/activate && rm -rf dist && python -m build

up:
	npm start

down:
	pkill -f "node src/index.js" || true

clean:
	rm -rf web/dist dist build *.egg-info

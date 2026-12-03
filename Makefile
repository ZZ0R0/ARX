.DEFAULT_GOAL := help

.PHONY: help install info fmt check clippy build release frontend desktop dev cli

help:
	@echo "ARX development targets"
	@echo ""
	@echo "  install    Install frontend dependencies"
	@echo "  info       Display Tauri environment information"
	@echo "  fmt        Format Rust source code"
	@echo "  check      Check the Rust workspace"
	@echo "  clippy     Run Rust static analysis"
	@echo "  build      Build the Rust workspace"
	@echo "  release    Build the optimized Rust workspace"
	@echo "  frontend   Build the frontend"
	@echo "  desktop    Build the desktop application and bundles"
	@echo "  dev        Start the desktop development environment"
	@echo "  cli        Run the ARX command-line application"

install:
	npm ci

info:
	npm run tauri:info

fmt:
	cargo fmt --all

check:
	cargo check --workspace --locked

clippy:
	cargo clippy --workspace --all-targets --locked

build: frontend
	cargo build --workspace --locked

release: frontend
	cargo build --workspace --release --locked

frontend:
	npm run build:frontend

desktop:
	npm run build

dev:
	npm run dev

cli:
	cargo run --package arx-cli --locked

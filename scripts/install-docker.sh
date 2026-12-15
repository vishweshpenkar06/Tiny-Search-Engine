#!/usr/bin/env bash
set -euo pipefail

VERSION="${VERSION:-1.0.0}"
INSTALL_DIR="${INSTALL_DIR:-$HOME/tiny-search-engine}"
REPO_URL="https://raw.githubusercontent.com/vishweshpenkar06/Tiny-Search-Engine/v${VERSION}"

command -v docker >/dev/null || { echo "Docker is required. Install Docker Desktop or Docker Engine first." >&2; exit 1; }

mkdir -p "$INSTALL_DIR"
curl -fsSL "$REPO_URL/docker-compose.release.yml" -o "$INSTALL_DIR/docker-compose.yml"
if [ ! -f "$INSTALL_DIR/.env" ]; then
  curl -fsSL "$REPO_URL/.env.example" -o "$INSTALL_DIR/.env"
fi

printf 'IMAGE_TAG=%s\n' "$VERSION" >> "$INSTALL_DIR/.env"
docker compose -f "$INSTALL_DIR/docker-compose.yml" --env-file "$INSTALL_DIR/.env" pull
docker compose -f "$INSTALL_DIR/docker-compose.yml" --env-file "$INSTALL_DIR/.env" up -d

echo "Tiny Search Engine is starting at http://localhost:3000"
echo "Data directory: $INSTALL_DIR (Docker volume: tiny-search-engine_backend_data)"

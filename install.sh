#!/usr/bin/env bash
set -euo pipefail

KEY_URL="https://realm-os-official.github.io/AntiPilot-Website/apt/antipilot.gpg"
REPO_URL="https://realm-os-official.github.io/AntiPilot-Website/apt"
KEYRING_PATH="/usr/share/keyrings/antipilot-archive-keyring.gpg"
LIST_PATH="/etc/apt/sources.list.d/antipilot.list"

echo "Adding AntiPilot APT repository..."
sudo mkdir -p /usr/share/keyrings /etc/apt/sources.list.d
curl -fsSL "$KEY_URL" | sudo tee "$KEYRING_PATH" >/dev/null
sudo chmod 644 "$KEYRING_PATH"
echo "deb [arch=amd64 signed-by=${KEYRING_PATH}] ${REPO_URL} stable main" | sudo tee "$LIST_PATH" >/dev/null

echo "Updating APT package index and installing antipilot..."
sudo apt-get update
sudo apt-get install -y antipilot

echo "AntiPilot is installed! Launch it from your app menu or run: antipilot"

#!/bin/sh
# Replace ${API_BASE_URL} placeholder with the value passed via -e API_BASE_URL=...
# If not provided, fall back to empty string
mkdir -p /usr/share/nginx/html/assets
sed "s|\${API_BASE_URL}|${API_BASE_URL:-}|g" \
  /usr/share/nginx/html/runtime-config.template.json \
  > /usr/share/nginx/html/assets/runtime-config.json

# Execute the command passed to the container (default: nginx)
exec "$@"


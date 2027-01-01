#!/bin/sh
# Replace ${API_BASE_URL} placeholder with the value passed via -e API_BASE_URL=...
# If not provided, fall back to empty string.
# NOTE: This file MUST use Unix line endings (LF). Windows CRLF line endings
# will cause "no such file or directory" when the container tries to execute it.
mkdir -p /usr/share/nginx/html/assets
sed \
  -e "s|\${API_BASE_URL}|${API_BASE_URL:-}|g" \
  -e "s|\${API_KEY}|${API_KEY:-}|g" \
  -e "s|\${LOG_PUBLISHER_URL}|${LOG_PUBLISHER_URL:-/logs}|g" \
  /usr/share/nginx/html/runtime-config.template.json \
  > /usr/share/nginx/html/assets/runtime-config.json

# Execute the command passed to the container (default: nginx)
exec "$@"



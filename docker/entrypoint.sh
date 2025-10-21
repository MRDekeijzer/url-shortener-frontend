#!/bin/sh
set -eu

PORT="${PORT:-8080}"
export PORT

template_path=/etc/nginx/templates/default.conf.template
rendered_config=/tmp/nginx.conf

envsubst '\$PORT' < "$template_path" > "$rendered_config"

if [ "${1:-}" = "nginx" ]; then
  set -- "$@" -c "$rendered_config"
fi

exec "$@"

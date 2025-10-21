FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27.2-alpine AS runner

ENV PORT=8080

RUN apk add --no-cache gettext && \
  addgroup -g 1001 --system app && \
  adduser -S -u 1001 -G app app

COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY docker/entrypoint.sh /entrypoint.sh
COPY --from=builder /app/dist /usr/share/nginx/html

RUN chmod +x /entrypoint.sh \
  && mkdir -p /var/cache/nginx /var/run/nginx /var/log/nginx \
  && chown -R app:app /etc/nginx /var/cache/nginx /var/run/nginx /var/log/nginx /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT:-8080}/ || exit 1

USER app

ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]

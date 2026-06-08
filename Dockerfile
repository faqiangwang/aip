FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8791 \
    DATA_DIR=/var/lib/aip-reference-node \
    MAX_BODY_BYTES=1048576 \
    RATE_LIMIT_WINDOW_MS=60000 \
    RATE_LIMIT_MAX=60 \
    NONCE_TTL_SECONDS=300 \
    SIGNATURE_WINDOW_SECONDS=300

RUN addgroup -S aip \
  && adduser -S aip -G aip \
  && mkdir -p /var/lib/aip-reference-node \
  && chown -R aip:aip /var/lib/aip-reference-node

COPY --chown=aip:aip package.json ./
COPY --chown=aip:aip schemas ./schemas
COPY --chown=aip:aip sdks ./sdks
COPY --chown=aip:aip reference/node-server ./reference/node-server

USER aip

EXPOSE 8791

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 8791) + '/readyz').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "reference/node-server/src/server.mjs"]

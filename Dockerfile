# syntax=docker/dockerfile:1
FROM node:24.23.0-bookworm-slim AS dependencies
WORKDIR /app
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund && chown node:node /app

FROM dependencies AS development
COPY --chown=node:node . .
ENV NEXT_PUBLIC_API_URL=/api/v1
USER node
EXPOSE 3000
CMD ["npm", "run", "dev"]

FROM dependencies AS build
COPY . .
ENV NEXT_PUBLIC_API_URL=/api/v1
ARG NEXT_PUBLIC_BOOKING_TIME_ZONE=Asia/Ho_Chi_Minh
ENV NEXT_PUBLIC_BOOKING_TIME_ZONE=$NEXT_PUBLIC_BOOKING_TIME_ZONE
ARG API_INTERNAL_URL=http://api:4000
ENV API_INTERNAL_URL=$API_INTERNAL_URL
RUN npm run build
FROM node:24.23.0-bookworm-slim AS runtime
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
    CMD node -e 'fetch("http://127.0.0.1:"+(process.env.PORT||3000)+"/").then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))'
CMD ["node", "server.js"]

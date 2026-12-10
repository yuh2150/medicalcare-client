FROM node:24.23.0-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV NEXT_PUBLIC_API_URL=/api/v1
ARG NEXT_PUBLIC_BOOKING_TIME_ZONE=Asia/Ho_Chi_Minh
ENV NEXT_PUBLIC_BOOKING_TIME_ZONE=$NEXT_PUBLIC_BOOKING_TIME_ZONE
ARG API_INTERNAL_URL=http://api:4000
ARG ASSISTANT_INTERNAL_URL=http://host.docker.internal:8000
ENV API_INTERNAL_URL=$API_INTERNAL_URL ASSISTANT_INTERNAL_URL=$ASSISTANT_INTERNAL_URL
RUN npm run build
FROM node:24.23.0-bookworm-slim
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]

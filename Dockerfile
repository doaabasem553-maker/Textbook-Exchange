FROM node:22-alpine AS api-dependencies
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS api
WORKDIR /app
ENV NODE_ENV=production
COPY backend ./backend
COPY --from=api-dependencies /app/backend/node_modules ./backend/node_modules
EXPOSE 4000
CMD ["node", "backend/server.js"]

FROM node:22-alpine AS frontend-dependencies
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci

FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend ./
COPY --from=frontend-dependencies /app/frontend/node_modules ./node_modules
RUN npm run build

FROM nginx:1.27-alpine AS frontend
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend-build /app/frontend/dist /usr/share/nginx/html
EXPOSE 80

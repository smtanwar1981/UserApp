# Stage 1: Build the Angular application
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency definitions first for better layer caching
COPY package.json package-lock.json ./

# Install dependencies (including devDependencies needed for build)
RUN npm ci

# Copy the rest of the application source
COPY . .

# Build the Angular application for production
RUN npm run build -- --configuration production

# Stage 2: Serve with nginx
FROM nginx:alpine AS runner

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy built Angular assets from the builder stage
COPY --from=builder /app/dist/user-app/browser /usr/share/nginx/html

# Copy custom nginx config (optional: for SPA fallback routing)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
# Stage 1: Build Angular application
FROM node:20-alpine AS build

WORKDIR /app

# Install Angular CLI
RUN npm install -g @angular/cli@latest

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build application
ARG CONFIGURATION=production
RUN ng build --configuration=${CONFIGURATION}

# Stage 2: Development
FROM node:20-alpine AS development

WORKDIR /app

# Install Angular CLI
RUN npm install -g @angular/cli@latest

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Set environment variable to disable analytics prompt
ENV NG_CLI_ANALYTICS=false

EXPOSE 4200

CMD ["sh", "-c", "ng serve --host 0.0.0.0 --port 4200 --poll 2000"]

# Stage 3: Production with Nginx
FROM nginx:alpine AS production

# Copy built application from build stage
COPY --from=build /app/dist/*/browser /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

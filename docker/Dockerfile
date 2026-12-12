# =============================================================================
# Dockerfile for Frontend Application with Multi-Stage Build
# =============================================================================
# Description: This Dockerfile sets up a multi-stage build for a frontend 
#              application using Node.js and Nginx. It installs dependencies,
#              builds the application, and serves it using Nginx.
#
#  Key Features:
#  - Multi-stage build for optimized image size
#  - Configurable environment variables for API and WebSocket URLs
#  - Healthcheck for Nginx server
#
# Usage:
#       Build:   docker build -t frontend-app .
#       Run: docker run -p 8080:8080 frontend-app
#
# Author: Mohammad Ali Amini
# Date: 2026-12-08
# =============================================================================


# =============================================================================
# BUILD ARGUMENTS
# =============================================================================
# These arguments can be overridden at build time using --build-arg
# =============================================================================

# Base image tag for Node.js
ARG NODE_TAG=26-bookworm-slim

# Base image tag for Nginx
ARG NGINX_TAG=alpine


# =============================================================================
# Bootstrap Stage
# =============================================================================
# Stage: bootstrap
# Base Image: node:${NODE_TAG}
# Description: This stage sets up the base environment for the Nuxt.js application. 
#              It uses a Node.js base image, sets the working directory, copies the 
#              package.json and package-lock.json files, and installs the dependencies 
#              using npm ci. This stage is used as a foundation for both development 
#              and production builds.
# =============================================================================
FROM node:${NODE_TAG} AS bootstrap

# Set the working directory inside the container to /app
WORKDIR /app

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Run npm ci to install dependencies based on package-lock.json
RUN npm ci


# =============================================================================
# Runtime Stage (Development)
# =============================================================================
FROM bootstrap as development

# -----------------------------------------------------------------------------
# Configure Container Scripts and Entrypoint
# -----------------------------------------------------------------------------
# Description: Copies maintenance scripts and makes them executable.
#              These scripts handle database migrations, static file collection,
#              and other maintenance tasks.
# -----------------------------------------------------------------------------
COPY ./docker/scripts /usr/local/bin/maintenance

# Convert scripts to Unix line endings (fix Windows CRLF issues)
# Remove carriage returns (\r) from Windows line endings
RUN find /usr/local/bin/maintenance -type f -exec sed -i 's/\r$//' {} \;

# Make all scripts executable and move to PATH
# This allows running them as commands from anywhere in the container
RUN chmod a+x /usr/local/bin/maintenance/* \
    && mv /usr/local/bin/maintenance/* /usr/local/bin \
    && rmdir /usr/local/bin/maintenance

# ------------------------------------------------------------------------------
# Copy Application Source Code
# ------------------------------------------------------------------------------
# Set the working directory inside the container to /app
WORKDIR /app

# Copy the entire application source code to the working directory
COPY . .

# -----------------------------------------------------------------------------
# Configure Container Runtime
# -----------------------------------------------------------------------------
# Description: Sets environment variables for API and WebSocket URLs, as well as the default locale.
#              These variables can be overridden at runtime to configure the application.
# -----------------------------------------------------------------------------
# Expose port 5173 for the development server
EXPOSE 5173

# Set the default command to run the development server using npm
CMD ["npm", "run", "dev"]


# =============================================================================
# Build Stage (Production)
# =============================================================================
# Stage: builder
# Base Image: bootstrap
# Description: This stage builds the frontend application. It sets environment
#              variables for API and WebSocket URLs, as well as the default locale.
#              The source code is copied to the container, and the npm run build
#              command is executed to create a production-ready build of the application.
# =============================================================================
FROM bootstrap AS builder

# Copy the entire application source code to the working directory
COPY . .

# Run npm run build to create a production-ready build of the application
RUN npm run build


# =============================================================================
# Runtime Stage (Production)
# =============================================================================
# Stage: runner
# Base Image: nginx:${NGINX_TAG}
# Description: This stage serves the built frontend application using Nginx. It
#              installs curl for health checks, creates necessary temporary directories,
#              and copies the Nginx configuration file. The built application is copied
#              from the builder stage to the Nginx HTML directory. The container runs
#              as the nginx user, exposes port 8080, and includes a health check to
#              ensure the Nginx server is running and serving the application correctly.
# =============================================================================
FROM nginx:${NGINX_TAG} AS runner

# Install curl for health checks
RUN apk add --no-cache curl

# Create necessary temporary directories for Nginx and set ownership to the nginx user
RUN mkdir -p /tmp/nginx/{client_temp,proxy_temp,fastcgi_temp,uwsgi_temp,scgi_temp} \
    && chown -R nginx:nginx /tmp/nginx

# Copy the Nginx configuration file to the appropriate location
COPY ./docker/nginx.conf /etc/nginx/nginx.conf

# Copy the built application from the builder stage to the Nginx HTML directory
COPY --from=builder /app/dist /usr/share/nginx/html

# Set the user to nginx for running the container
USER nginx

# Expose port 8080 for the Nginx server
EXPOSE 8080

# Set the default command to run Nginx in the foreground
HEALTHCHECK --interval=30s --timeout=3s CMD curl -f http://localhost:8080/ || exit 1

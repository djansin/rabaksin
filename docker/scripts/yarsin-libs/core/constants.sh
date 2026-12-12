#!/usr/bin/env bash

# =============================================================================
# YARSIN - Nuxt.js Project Management Tool
# =============================================================================
# Description: Yarsin is a command-line tool designed to streamline the
#              management of Nuxt.js projects.
#
# Author: Mohammad Ali Amini
# Date: 2026
# =============================================================================


# =============================================================================
# DEFAULT CONFIGURATION
# =============================================================================
# These variables define the default behavior of Yarsin commands.
# They can be overridden by environment variables or command-line options.
# -----------------------------------------------------------------------------


# -----------------------------------------------------------------------------
# Command Routing Configuration
# -----------------------------------------------------------------------------
# DEFAULT_SUBCOMMAND: The default subcommand to execute when no specific
#                     command is provided.
# -----------------------------------------------------------------------------
: "${DEFAULT_SUBCOMMAND:=npm}"


# -----------------------------------------------------------------------------
# Directory Structure Configuration
# -----------------------------------------------------------------------------
# These paths define the project's directory layout. All paths are relative
# to WORK_DIRECTORY unless specified otherwise.
# -----------------------------------------------------------------------------

# WORK_DIRECTORY: The root directory of the Nuxt.js project inside the container.
#                 This is where the project and all its components live.
: "${WORK_DIRECTORY:=/app}"


# -----------------------------------------------------------------------------
# Server Configuration
# -----------------------------------------------------------------------------
# SERVER_PORT: The port on which the Nuxt.js development server runs.
#              Used by runserver and healthcheck commands.
# -----------------------------------------------------------------------------

# SERVER_PORT: Development server port (default: 8000 for Nuxt.js)
: "${SERVER_PORT:=8000}"

# DEV_SERVER_HOST: Development server host (0.0.0.0 allows external access)
: "${SERVER_HOST:=0.0.0.0}"


# -----------------------------------------------------------------------------
# User Configuration
# -----------------------------------------------------------------------------
# USERNAME: The username used when creating a new user inside the container.
#           Used by run-as command for privilege escalation.
# -----------------------------------------------------------------------------
: "${USERNAME:=rabaksin}"

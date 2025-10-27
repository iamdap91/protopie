# Gemini Instructions for This Repository

This document provides guidelines for the Gemini AI assistant to effectively contribute to this project. Adhering to these instructions is crucial for maintaining code quality and architectural integrity.

## 1. Project Overview

This is a NestJS monorepo application for managing IoT devices and their temperature data.

- **Key Technologies**: NestJS, TypeScript, TypeORM, PostgreSQL, Redis, Docker, Jest, ESLint, Prettier
- **Structure**: NestJS monorepo with two applications (`api`, `consumer`) and shared libraries (`libs`).

### Applications (`apps`)

-   **`api`**: A RESTful API application that provides endpoints for:
    -   Registering device groups (`/device-groups`).
    -   Registering individual devices within a group (`/devices`).
    -   Receiving and storing temperature data from devices (`/devices/temperature`).
-   **`consumer`**: A placeholder for a future consumer application (e.g., for message queues or other background processing). Currently, it has basic boilerplate code.

### Libraries (`libs`)

-   **`@libs/infra`**: Manages infrastructure connections.
    -   `postgres`: Contains TypeORM entities (`Device`, `DeviceGroup`, `TemperatureData`) and repositories for database interaction.
    -   `redis`: Configures the Redis client connection.
-   **`@libs/shared`**: Contains shared code used across applications.
    -   `config`: Manages application configuration for the database, Redis, and common settings using `.env` files.
    -   `core`: A core module that integrates essential components like configuration (`AppConfigModule`), database (`TypeOrmModule`), and Redis (`RedisModule`).

### Architectural Notes

-   The project follows a standard NestJS modular architecture.
-   Configuration is centralized in `@libs/shared/config` and loaded globally.
-   Database logic is encapsulated within the `@libs/infra/postgres` library, which exports repositories for use in the `api` application's services.
-   The `api` application uses global interceptors for logging, response formatting, and exception handling to ensure consistent API behavior.
-   DTOs with `class-validator` are used for robust request payload validation.

## 2. Think and Infer in English, and Answer in Korean
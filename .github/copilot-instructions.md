# Copilot Instructions for ProtoPie Assignment Project

## Project Overview

This is a **NestJS monorepo** project using TypeScript, designed as a modular backend application with separation of concerns between applications and reusable libraries. The project uses Docker Compose for containerized development with PostgreSQL (TimescaleDB), Redis, and Adminer.

## Architecture

### Monorepo Structure

The project follows a **monorepo pattern** with apps and libs separation:

- **apps/**: Contains application entry points
  - `api/`: REST API application with JWT-based authentication
  - `consumer/`: Background job consumer application (BullMQ)
- **libs/**: Contains reusable shared libraries
  - `infra/`: Infrastructure layer (database, cache)
  - `shared/`: Shared business logic and configuration

### Technology Stack

- **Framework**: NestJS 11.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL (TimescaleDB) with TypeORM 0.3.x
- **Cache**: Redis (ioredis 5.x)
- **Queue**: BullMQ 5.x with Bull 4.x
- **Authentication**: JWT (jsonwebtoken) with bcrypt for password hashing
- **API Documentation**: Swagger (NestJS Swagger)
- **Validation**: class-validator & class-transformer
- **Build Tool**: NestJS CLI
- **Container Runtime**: Docker & Docker Compose
- **Database Naming**: snake_case (via typeorm-naming-strategies)

## Project Structure Details

### Applications (apps/)

#### API Application (`apps/api/`)
- **Entry Point**: `main.ts` - Bootstrap the NestJS application with global interceptors and Swagger configuration
- **Module**: `api.module.ts` - Root module importing CoreModule with global filters, pipes, guards, and interceptors
- **Port**: Configurable via environment (default: 8080, container: 3002)
- **Logger**: ConsoleLogger with JSON format enabled
- **API Documentation**: Swagger UI available at `/api-docs`

**Module Structure**:
- **ComponentsModule** (`components/`): Global module for shared components
  - **auth/**: JWT and hash services for authentication
    - `JwtService`: Generates and verifies access/refresh tokens
    - `HashService`: Bcrypt-based password hashing
    - **interface/**: JwtPayload type definition
  - **decorators/**: Custom decorators
    - `@CurrentUser()`: Extract current user from request
    - `@Public()`: Mark routes as public (bypass auth)
    - `@Roles()`: Role-based access control
  - **guards/**: Authentication and authorization
    - `AuthGuard`: JWT token validation (globally applied)
    - `RolesGuard`: Role-based access control (globally applied)
  - **interceptor/**: Request/response handling
    - `LoggingInterceptor`: HTTP request logging
    - `HttpExceptionFilter`: Exception handling
    - `validationExceptionFilter`: DTO validation errors
    - **global/**: Global response formatting
      - `ResponseInterceptor`: Wraps responses in ApiResponseDto
      - `ApiResponseDto`: Standard response format
  - **type/**: Common DTOs and types
    - `ListOption`: Pagination and filtering options (skip, limit)
    - `ListResponse<T>`: Paginated response format (items, total, skip, limit)

- **UserModule** (`user/`): User domain module
  - **controller/**: HTTP endpoints
    - `RootController`: Public auth endpoints (signup, signin)
    - `UserController`: Protected user endpoints (CRUD)
  - **dto/**: Data transfer objects
    - `SignupDto`, `SigninDto`: Authentication DTOs
    - `UpdateUserDto`: User update DTO
    - `UserResponse`: Response DTO with transformation from User entity (in common.ts)
  - **service/**: Business logic
    - `SignupService`, `SigninService`: Authentication logic
    - `FindOneUserService`, `FindManyUserService`: User retrieval
    - `UpdateUserService`, `DeleteUserService`: User modification

**Global Components**:
- **ResponseInterceptor**: Wraps all responses in `ApiResponseDto` format with `msg` and `data` fields
- **LoggingInterceptor**: Logs all HTTP requests with method, URL, status code, user agent, and IP
- **HttpExceptionFilter**: Catches all exceptions and formats error responses
- **ValidationPipe**: Validates DTOs with class-validator and uses custom exception factory
- **AuthGuard**: Validates JWT tokens on all routes (except `@Public()` decorated)
- **RolesGuard**: Enforces role-based access control using `@Roles()` decorator

**Response Format**:
```typescript
{
  msg: "success" | "failure",
  data: T | ErrorObject
}
```

**Authentication Flow**:
1. User signs up via POST `/signup` (public route)
2. Password is hashed using bcrypt
3. User signs in via POST `/signin` (public route)
4. Access token (15m) and refresh token (7d) are returned
5. Protected routes require Bearer token in Authorization header
6. Role-based access control via `@Roles()` decorator

#### Consumer Application (`apps/consumer/`)
- **Entry Point**: `main.ts` - Bootstrap NestJS as a microservice for background job processing
- **Module**: `consumer.module.ts` - Root module importing CoreModule
- **Logger**: ConsoleLogger with JSON format enabled
- **Purpose**: Process asynchronous jobs from BullMQ queues

**Module Structure**:
- **BaseConsumer** (`base.consumer.ts`): Base class for all consumers with common functionality
  - Implements job lifecycle decorators: `@OnQueueActive()`, `@OnQueueFailed()`, `@OnQueueError()`
  - Provides centralized logging for job execution
- **UserModule** (`user/`): User domain consumers
  - **service/**: Consumer services
    - `RemoveUserConsumer`: Handles user deletion jobs from queue

**Usage Pattern**:
- Consumers process jobs from Redis-backed BullMQ queues
- Jobs are added to queues from API services
- Ideal for long-running tasks, batch processing, and async operations

### Libraries (libs/)

#### Infrastructure Layer (`libs/infra/`)

##### PostgreSQL Module (`libs/infra/postgres/`)
- **Base Entity**: `base.entity.ts` - Provides `id` (auto-increment), `createdAt`, and `updatedAt` (timestamp with timezone)
- **User Module**: `user/` - User domain entity with User entity and repository
  - **entity/**: User entity definition
  - **repository/**: UserRepository for data access
  - **interface/**: Type definitions
  - **constants.ts**: USER_ROLE enum and other constants
- **Repository Pattern**: Uses EntityManager injection for database operations
- **Naming Strategy**: SnakeNamingStrategy (converts camelCase to snake_case)
- **Caching**: Integrated with Redis for query caching

**Entity Conventions**:
- Extend `BaseEntity` for common fields
- Use `@Entity()` decorator with table name in plural snake_case (e.g., `'users'`)
- TypeORM will automatically convert property names to snake_case

##### Redis Module (`libs/infra/redis/`)
- **Provider**: `REDIS_TOKEN` - Injectable Redis client
- **Configuration**: Uses RedisConfigService with named connections
- **Named Connections**: Support for multiple Redis instances via `REDIS_NAME` enum

#### Shared Layer (`libs/shared/`)

##### Config Module (`libs/shared/config/`)
- **Global Module**: Decorated with `@Global()` for app-wide availability
- **Config Services**:
  - `CommonConfigService`: Port, NODE_ENV, container detection
  - `PostgresConfigService`: Database connection settings
  - `RedisConfigService`: Redis connection settings
- **Config Sources**: Separate config files for each service in `source/`
- **Environment Variables**:
  - `NODE_ENV`: development | test | production
  - `PORT`: Application port
  - `IS_CONTAINER`: Boolean flag for container detection
  - `POSTGRES_*`: Database credentials and connection info
  - `REDIS_*`: Redis connection settings

##### Core Module (`libs/shared/core/`)
- **Central Import Module**: Bundles AppConfigModule, RedisModule, and TypeORM configuration
- **TypeORM Integration**: Configures TypeORM with async factory using PostgresConfigService
- **Purpose**: Simplify imports in application modules

## Development Guidelines

### Module Creation

1. **Library Modules**:
   - Create in `libs/` with appropriate category (infra/shared)
   - Add to `nest-cli.json` projects section
   - Export via barrel exports (`index.ts`)
   - Add TypeScript path mapping in `tsconfig.json`

2. **Application Modules**:
   - Create in `apps/` directory
   - Configure in `nest-cli.json` as type "application"
   - Import `CoreModule` for database and config access

### Entity Guidelines

```typescript
import { Entity, Column } from 'typeorm';
import { BaseEntity } from '@libs/infra/postgres';

@Entity('table_name') // plural snake_case
export class EntityName extends BaseEntity {
  @Column()
  propertyName: string; // will be converted to property_name in DB
}
```

### Repository Pattern

```typescript
@Injectable()
export class EntityRepository {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async save(entity: Entity | Entity[]): Promise<Entity | Entity[]> {
    return await this.entityManager.save(entity);
  }
}
```

### Controller Guidelines (when created)

- Use DTOs with class-validator decorators
- Return data directly; ResponseInterceptor will wrap it
- Throw HttpException for errors; HttpExceptionFilter will handle formatting
- All responses are automatically logged via LoggingInterceptor

### Import Path Aliases

Always use path aliases for cross-module imports:
- `@libs/infra/postgres` - PostgreSQL infrastructure
- `@libs/infra/redis` - Redis infrastructure
- `@libs/shared/config` - Configuration services
- `@libs/shared/core` - Core module

## Docker & Environment

### Services
- **postgres**: TimescaleDB on PostgreSQL 17, port 5432
- **redis**: Redis 8.0-M03-alpine, port 6379
- **adminer**: Database admin UI, port 8080
- **api** (commented out): NestJS API application, port 3002 - run locally with npm

### Running the Project

```bash
# Start infrastructure
docker-compose up -d

# Install dependencies
npm install

# Start API in watch mode
npm run start:api

# Start Consumer in watch mode (별도 터미널에서 실행)
npm run start:consumer

# Build project
npm run build

# Format code
npm run format

# Run tests
npm run test

# Lint and fix
npm run lint:fix
```

### Environment Configuration

Create `.env` file with:
```env
NODE_ENV=development
PORT=8080
IS_CONTAINER=false

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DATABASE=protopie

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_DB=0

JWT_ACCESS_SECRET=your-access-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
```

## Code Style Conventions

### Naming Conventions
- **Files**: kebab-case (e.g., `user.repository.ts`)
- **Classes**: PascalCase (e.g., `UserRepository`)
- **Interfaces**: PascalCase with 'I' prefix optional
- **Variables/Functions**: camelCase
- **Constants/Enums**: UPPER_SNAKE_CASE or PascalCase for enum types
- **Database Tables**: plural snake_case (e.g., `users`)
- **Database Columns**: snake_case (auto-converted by naming strategy)

### Module Organization
- Group related files by feature/domain
- Use barrel exports (`index.ts`) for clean imports
- Keep modules focused and single-responsibility
- Separate interfaces, entities, repositories, and services

### Dependency Injection
- Use constructor injection
- Inject services via tokens or classes
- Use `@InjectEntityManager()` for TypeORM EntityManager
- Use `@Inject()` with config tokens for configuration

## Testing

### Test Configuration
- **Framework**: Jest 30.x
- **Config**: Defined in package.json
- **Test Files**: `*.spec.ts` pattern
- **Coverage**: Reports to `./coverage`
- **Module Aliases**: Mapped in Jest config matching TypeScript paths

### Running Tests
```bash
npm run test        # Run tests once
npm run test:watch  # Watch mode
npm run test:cov    # With coverage
```

## Best Practices

1. **Error Handling**:
   - Throw appropriate HttpExceptions
   - Let global filters handle formatting
   - Include meaningful error messages

2. **Validation**:
   - Use class-validator decorators on DTOs
   - ValidationPipe is globally configured
   - Whitelist unknown properties automatically stripped

3. **Logging**:
   - Use ConsoleLogger with JSON format
   - Logs are automatically created for HTTP requests
   - Add custom logging in services as needed

4. **Configuration**:
   - Never hardcode values
   - Use ConfigService injection
   - Define environment variables clearly

5. **Database**:
   - Extend BaseEntity for common fields
   - Use repository pattern for data access
   - Leverage TypeORM query caching with Redis
   - Use transactions for complex operations

6. **Module Imports**:
   - Import CoreModule for database and config access
   - Import specific domain modules as needed
   - Avoid circular dependencies

## Security Considerations

- Validate all inputs with class-validator
- Use whitelist option in ValidationPipe
- Keep sensitive data in environment variables
- Never commit `.env` file
- Use proper TypeORM query builders to prevent SQL injection

## Performance Optimization

- Redis caching is configured for TypeORM queries
- Use proper database indexes
- Leverage TimescaleDB for time-series data
- Consider pagination for large datasets
- Use select queries to fetch only needed fields

## Future Development

When adding new features:
1. Create domain module in appropriate libs directory
2. Define entities extending BaseEntity
3. Create repository with EntityManager
4. Create service layer for business logic
5. Create controller in api app (if needed)
6. Add DTOs with validation decorators
7. Write unit and integration tests
8. Update this documentation

## Troubleshooting

- **Port conflicts**: Check if ports 3002, 5432, 6379, 8080 are available
- **Database connection**: Verify PostgreSQL is running and credentials are correct
- **Redis connection**: Ensure Redis container is up
- **Build errors**: Clear dist folder and rebuild
- **Import errors**: Check tsconfig.json paths and nest-cli.json configuration


## ETC
- Think and infer in english, and answer in korean.
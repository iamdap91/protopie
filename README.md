## 개요

본 문서는 과제의 구조와 실행에 대한 내용을 다룹니다.

## 프로젝트 구조

이 프로젝트는 NestJS 모노레포로 구성되어 있으며, 애플리케이션과 라이브러리가 분리되어 있습니다.

![img.png](docs/img.png)

```mermaid
graph TB
    subgraph "Docker Network: network"
        subgraph "Infrastructure Services"
            Redis[Redis<br/>redis:8.0-M03-alpine<br/>Port: 6379]
            Postgres[PostgreSQL<br/>timescaledb:latest-pg17<br/>Port: 5432<br/>SHM: 2048mb]
            Adminer[Adminer<br/>Database Admin UI<br/>Port: 8080]
        end
        
        subgraph "Application Services"
            API[API Service<br/>protopie-api<br/>Port: 3000<br/>NestJS REST API]
            Consumer[Consumer Service<br/>protopie-consumer<br/>BullMQ Worker]
        end
    end
    
    subgraph "External Environment"
        EnvFile[.env.container<br/>Environment Variables]
        Dockerfile[tools/Dockerfile<br/>Build Context]
    end
    
    %% Dependencies
    Adminer -.->|depends_on| Postgres
    API -.->|depends_on| Postgres
    API -.->|depends_on| Redis
    Consumer -.->|depends_on| Postgres
    Consumer -.->|depends_on| Redis
    
    %% Environment Configuration
    EnvFile -->|env_file| Postgres
    EnvFile -->|env_file| API
    EnvFile -->|env_file| Consumer
    
    %% Build Configuration
    Dockerfile -->|build| API
    Dockerfile -->|build| Consumer
    
    %% Data Flow
    API -->|TypeORM| Postgres
    API -->|Cache/Session| Redis
    Consumer -->|TypeORM| Postgres
    Consumer -->|BullMQ Queue| Redis
    Adminer -->|Admin UI| Postgres
    
    %% Port Exposure
    Client[Client/Browser] -->|:3000| API
    Client -->|:8080| Adminer
    Client -->|:6379| Redis
    Client -->|:5432| Postgres
    
    style Redis fill:#DC382D
    style Postgres fill:#336791
    style Adminer fill:#34495E
    style API fill:#E0234E
    style Consumer fill:#E0234E
    style EnvFile fill:#F39C12
    style Dockerfile fill:#2496ED


```

## 실행
### 컨테이너
```bash
$ docker-compose up -d
```

### 로컬
```bash
$ npm run start:api
$ npm run start:consumer
```


## 사용한 AI 프롬프트 
```text
scrutinize this project and fill in copilot-instructions.md
instruction must be in english
```

```text
update copilot-instructions.md based on project structure. 
```

```text
*.service.spec 의 통합테이스 테스트케이스를 목록으로 뽑아.
```

```text
(템플릿격 테스트코드 작성 후)
위의 통합테스트를 참고해서 *.service.spec.ts 의 (통합)테스트를 작성해.
```

```text
mermaid 다이어그램으로 아키텍처 도표를 작성해
```


## DDL
```
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'MEMBER')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
```
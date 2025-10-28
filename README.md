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
    style Redis fill: #DC382D
    style Postgres fill: #336791
    style Adminer fill: #34495E
    style API fill: #E0234E
    style Consumer fill: #E0234E
    style EnvFile fill: #F39C12
    style Dockerfile fill: #2496ED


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

## 설계 목적
### Layered 아키텍처
- 관심사의 분리를 통한 코드 유지보수성 향상
- 각 계층의 독립적인 테스트 가능
- 비즈니스 로직과 인프라 로직의 명확한 분리
- 향후 추상화만 가져가면 clean architecture 로 넘어가기 용이

### Repository Pattern
**사용 이유**:
- 데이터 접근 로직의 추상화
- 테스트 시 데이터 레이어 모킹 용이
- ORM 변경 시 서비스 계층 영향 최소화

### 비동기 처리
- 요구사항상 탈퇴를 제외하면 비동기처리가 필요한 부분은 없고, eventual consistency 만 만족하면 되기 때문에 가장 접근성 좋은 bullmq 이용 (api -> redis -> consumer)

### Secure by default
- guard는 기본으로 사용하되, public 함수의 경우에는 그에 따른 데코레이터를 이용.

### 고민되었던 부분
- 인가 과정을 Guard에 포함시킬지 여부. 위 로직은 대개 개별적인 처리가 필요할 수 있다는 판단하에 서비스로직내에서 처리. (validation, 개별 에러 처리 등)

## 기술 스택 및 라이브러리

### Core Framework

- **NestJS** 11.1.6 - 프로그레시브 Node.js 프레임워크
- **TypeScript** 5.9.2 - 타입 안정성을 위한 JavaScript 슈퍼셋
- **Node.js** - 서버 사이드 JavaScript 런타임

### 데이터베이스

- **PostgreSQL** 17 (TimescaleDB) - 관계형 데이터베이스
- **TypeORM** 0.3.26 - TypeScript ORM
- **typeorm-naming-strategies** 4.1.0 - snake_case 네이밍 전략

### 캐시 & 메시지 큐

- **Redis** 8.0-M03 - 인메모리 데이터 스토어
- **ioredis** 5.7.0 - Redis 클라이언트
- **BullMQ** 5.61.2 - Redis 기반 메시지 큐
- **Bull** 4.16.5 - 작업 큐 관리
- **@nestjs/bull** 11.0.4 - NestJS Bull 통합

### 인증 & 보안

- **jsonwebtoken** 9.0.2 - JWT 토큰 생성 및 검증
- **bcrypt** 6.0.0 - 비밀번호 해싱

### 검증 & 변환

- **class-validator** 0.14.2 - 데코레이터 기반 DTO 검증
- **class-transformer** 0.5.1 - 객체 변환

### API 문서화

- **@nestjs/swagger** 11.2.1 - OpenAPI 문서 자동 생성

### 개발 도구

- **Jest** 30.1.3 - JavaScript 테스팅 프레임워크
- **ts-jest** 29.4.1 - TypeScript용 Jest 변환기
- **ESLint** 8.57.1 - 코드 린팅
- **Prettier** 3.6.2 - 코드 포맷팅
- **Supertest** 7.1.4 - HTTP 테스팅

### 컨테이너화

- **Docker** - 컨테이너 플랫폼
- **Docker Compose** 3.8 - 멀티 컨테이너 오케스트레이션

### 유틸리티

- **date-fns** 4.1.0 - 날짜 조작 라이브러리
- **rxjs** 7.8.2 - 반응형 프로그래밍
- **nest-commander** 3.19.1 - CLI 명령어 개발

### 데이터베이스 관리 UI

- **Adminer** - 데이터베이스 관리 웹 인터페이스 (포트 8080)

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


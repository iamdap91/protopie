## 개요

본 문서는 과제의 구조와 실행에 대한 내용을 다룹니다.

## 프로젝트 구조

이 프로젝트는 NestJS 모노레포로 구성되어 있으며, 애플리케이션과 라이브러리가 분리되어 있습니다.

```
/
├── apps/
│   ├── api/              # 외부로 노출되는 REST API 서버
│   ├── command/          # CLI 명령어 실행
│   └── consumer/         # 메시지 큐 또는 백그라운드 작업을 처리하는 서버 (현재는 플레이스홀더)
├── libs/
│   ├── infra/
│   │   ├── postgres/     # PostgreSQL 데이터베이스 연동 (TypeORM 엔티티, 레포지토리)
│   │   └── redis/        # Redis 클라이언트 설정
│   └── shared/
│       ├── config/       # .env 파일을 이용한 환경 변수 및 설정 관리
│       └── core/         # 핵심 모듈 (DB, Config, Redis 등 통합)
├── .github/
├── dist/
├── node_modules/
├── docker-compose.yml    # Docker 실행 환경
├── GEMINI.md             # Gemini AI 개발 가이드
├── package.json
└── tsconfig.json
```

### 주요 디렉토리 설명

- **`apps/api`**: 클라이언트 요청을 처리하는 주 애플리케이션입니다. HTTP 요청을 받아 비즈니스 로직을 수행하고 응답을 반환합니다.
- **`apps/command`**: `nest-commander`를 사용하여 CLI 명령을 실행하는 애플리케이션입니다. 데이터베이스에 더미 데이터를 삽입하는 등의 작업을 수행합니다.
- **`apps/consumer`**: 현재는 기본 구조만 있으며, 향후 비동기 작업이나 메시지 큐 처리를 담당할 애플리케이션으로 확장될 수 있습니다.
- **`libs/infra`**: 데이터베이스, 캐시 등 외부 인프라와의 연동을 담당하는 라이브러리입니다.
    - `postgres`: `TypeORM`을 사용하여 데이터베이스 스키마(Entity)와 데이터 접근 로직(Repository)을 정의합니다.
    - `redis`: `ioredis` 클라이언트 설정을 담당합니다.
- **`libs/shared`**: 여러 애플리케이션에서 공통으로 사용되는 코드를 모아둔 라이브러리입니다.
    - `config`: 애플리케이션의 환경 변수와 설정을 관리합니다.
    - `core`: `TypeOrmModule`, `ConfigModule` 등 핵심 모듈을 통합하여 다른 애플리케이션에서 쉽게 가져와 사용할 수 있도록 합니다.

## 실행

### 컨테이너 실행

```bash
$ docker-compose up -d
```

### 1. 의존성 설치

```bash
$ npm install
```

### 2. API 서버 실행

API 서버를 개발 모드(watch)로 실행합니다.

```bash
$ npm run start:api
```



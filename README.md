## 개요

본 문서는 과제의 구조와 실행에 대한 내용을 다룹니다.

## 프로젝트 구조

이 프로젝트는 NestJS 모노레포로 구성되어 있으며, 애플리케이션과 라이브러리가 분리되어 있습니다.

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

## AI 프롬프트 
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
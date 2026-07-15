# 프로젝트 디렉토리 구조 (Project Structure)

현재 프로젝트는 도메인 설계(Clean Architecture)와 유사한 형태를 따르며,
핵심 비즈니스 로직과 화면(UI) 영역이 깔끔하게 분리되어 있습니다.

## 전체 구조 트리

```text
.
├── docs/                   # 프로젝트 기획 및 디자인 문서들
│   ├── bible/              # 핵심 기획 문서 (FUNCTIONS.md, PRD.md, TECHSTACK.md)
│   └── design/             # 컴포넌트, 페이지 등 디자인 관련 가이드
├── public/                 # 정적 자산들 (favicon.svg, icons.svg)
├── src/                    # 소스 코드 메인 디렉토리
│   ├── assets/             # 이미지 등 미디어 파일
│   ├── core/               # 핵심 공통 로직
│   ├── data/               # 데이터 통신 및 외부 연동 (Repositories)
│   ├── domain/             # 핵심 비즈니스 로직 및 모델 (Entities)
│   └── presentation/       # 화면에 보여지는 UI 요소
│       ├── components/     # 재사용 가능한 UI 부품
│       ├── pages/          # 라우팅되는 전체 화면
│       └── styles/         # 스타일시트
│   ├── App.jsx             # 앱 실행 시작점 (라우터 설정)
│   └── main.jsx            # 앱 최상위 진입점
├── .gitignore
├── .oxlintrc.json          # 코드 품질 린터 설정
├── index.html              # Vite 진입 HTML
├── package.json            # 패키지 및 의존성 정의
├── README.md
└── vite.config.js          # Vite 빌드 설정
```

## 폴더별 역할 설명

### `docs/`
- `bible/`: PRD.md(제품 정의), FUNCTIONS.md(기능 명세), TECHSTACK.md(기술 스택)
- `design/`: 화면 설계, 컴포넌트 가이드

### `src/core/`
모든 레이어에서 공통으로 사용하는 유틸리티, 상수, 공통 타입 등
> 비유: 자동차로 따지면 보이지 않는 엔진이나 뼈대

### `src/data/`
외부 API 호출, Firebase, 로컬 스토리지 등 데이터 통신 담당
> 비유: 외부에서 식자재를 사다 창고로 배달하는 트럭

### `src/domain/`
핵심 비즈니스 규칙, 데이터 모델(Entities), 인터페이스(Repository 계약)
> 비유: 식당의 절대 변하지 않는 비법 레시피

### `src/presentation/`
실제로 사용자에게 보이는 UI 전체 영역
> 비유: 손님을 맞이하는 식당의 홀과 예쁜 테이블 세팅

- `components/`: 재사용 가능한 작은 UI 조각 (비유: 레고 블록 한 개)
- `pages/`: 화면 단위의 완성된 뷰 (비유: 레고 블록이 모여 완성된 멋진 성)
- `styles/`: 전역 CSS, 디자인 토큰

## 업데이트 이력
- [2026-07-10] 초기 구조 생성

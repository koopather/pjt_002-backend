# 🧠 AI 핵심 기억 (Core Memory)

## 프로젝트 정보
- **프로젝트명:** Mother's Safety Monitor (MSM)
- **한 줄 설명:** WiFi 전파(CSI) 분석 기반 비접촉 노인 낙상 감지 및 보호자 알림 서비스
- **현재 단계:** 프로토타입 → Vite+React 앱 전환 중

## 핵심 기술 스택
- **프론트엔드:** React 19 + Vite 8 (웹 프로토타입)
- **모바일:** React Native (또는 Flutter)
- **AI 서버:** Python (FastAPI) + PyTorch
- **배포:** AWS / Vercel

## 아키텍처 원칙
- **Clean Architecture** 유사 구조 적용
- `core/` → `domain/` → `data/` → `presentation/` 계층 분리
- 핵심 비즈니스 로직과 UI는 철저히 분리

## 주요 규칙
1. 새 파일 생성 시 반드시 `STRUCTURE.md` 업데이트
2. 컴포넌트는 `presentation/components/`에, 전체 화면은 `presentation/pages/`에
3. API 통신 코드는 `data/`에만 위치
4. 비즈니스 로직(도메인 모델)은 `domain/`에만 위치

## 진행 이력
- [2026-07-10] .agents 구조 세팅 (memory/, skills/tree/, workflows/)
- [2026-07-10] Vite+React 기반 src/ 폴더 구조 생성

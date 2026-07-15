# ERD 명세서 (Database Entity Relationship Diagram)

이 문서는 **Mother's Safety Monitor** 서비스의 백엔드 데이터베이스 구축 및 데이터 연동을 위한 ERD(Entity Relationship Diagram) 명세서입니다. 
이 명세서는 `docs/data/API_SPEC.md`에 정의된 RESTful API 스펙을 바탕으로 관계형 데이터베이스(RDBMS) 테이블을 설계한 구조도입니다.

---

## 💡 시작하기 전에: 초보자를 위한 기술 용어 가이드
데이터베이스 설계가 낯선 분들을 위해 실생활 비유를 곁들인 가이드입니다!

1. **ERD (Entity Relationship Diagram / 개체-관계 다이어그램)**
   * 🗺️ **실생활 비유**: 아파트 단지의 **'동호수 상세 배치도 및 입주 장부'**
   * **설명**: 서비스에 쓰이는 모든 정보(부모님 상태, 로그, 공유기/센서 기기 목록 등)를 어떤 테이블(구역)에 나눠 담고, 테이블 간에 어떤 통로(관계)로 연결할지 한눈에 보여주는 DB 설계도입니다.

2. **Primary Key (PK / 기본 키)**
   * 🔑 **실생활 비유**: 호텔 객실의 유일한 **'출입 카드키'**
   * **설명**: 테이블 내의 수많은 데이터 줄(Row) 중에서 오직 한 줄만 정확히 콕 집어낼 수 있는 중복되지 않는 고유 번호(예: 대상자 고유 ID 등)입니다.

3. **Foreign Key (FK / 외래 키)**
   * 🔗 **실생활 비유**: 옆 건물로 건너가는 **'비밀 통로 연결 통행증'**
   * **설명**: 한 테이블이 다른 테이블과 관계를 맺기 위해 가져온 상대편 테이블의 카드키(PK) 정보입니다. 이를 통해 "어떤 기기가 어떤 부모님 댁에 설치되었는지" 서로 관계를 연결합니다.

4. **1:N 관계 (일대다 관계)**
   * 👨‍👩‍👧 **실생활 비유**: 부모님(1)과 자녀(N)들의 관계
   * **설명**: 부모 한 명은 여러 명의 자녀를 가질 수 있지만, 자녀 한 명은 생물학적 부모가 하나인 것처럼, "한 명의 보호 대상자(1)"가 "여러 개의 활동 기록(N)" 또는 "여러 개의 센서 기기(N)"를 가질 수 있는 구조적 연결 방식입니다.

---

## 1. ERD 다이어그램 (ERD Diagram)
아래 다이어그램은 테이블 간의 포함 관계와 외래 키(FK) 연결 통로를 나타냅니다.

```mermaid
erDiagram
    monitored_subjects ||--o| safety_statuses : "has current (1:1)"
    monitored_subjects ||--o{ activity_logs : "records (1:N)"
    monitored_subjects ||--o{ devices : "has registered (1:N)"
    monitored_subjects ||--o{ emergency_notifications : "sends (1:N)"
    monitored_subjects ||--o{ weekly_reports : "analyzes (1:N)"
    devices ||--o{ sensor_events : "generates (1:N)"

    monitored_subjects {
        int id PK "대상자 고유 식별자"
        varchar name "대상자 이름 (예: 어머님)"
        varchar guardian_phone "보호자 긴급 연락처 (010-2704-0202)"
        varchar profile_image_url "부모님 프로필 이미지 주소 (Google Drive URL)"
        decimal latitude "정밀 위도 좌표 (GPS)"
        decimal longitude "정밀 경도 좌표 (GPS)"
        varchar medical_conditions "기저질환 등 특이사항 필터링 정보"
        timestamp created_at "등록 일시"
    }

    safety_statuses {
        int id PK "상태 식별자"
        int subject_id FK "대상자 ID"
        varchar status "안전 상태 (SAFE / DANGER)"
        varchar last_active_location "최종 활동 감지 공간"
        timestamp last_detected_at "최종 활동 감지 일시"
    }

    activity_logs {
        int id PK "활동 로그 ID"
        int subject_id FK "대상자 ID"
        varchar room "활동 감지 방 (Kitchen 등)"
        varchar icon "UI 아이콘 식별자"
        timestamp detected_at "감지 시각"
    }

    devices {
        int id PK "기기 고유 ID"
        int subject_id FK "설치된 대상자 ID"
        varchar type "기기 유형 (Router / Sensor)"
        varchar name "기기 명칭"
        varchar status "연결 상태 (Connected / Disconnected)"
        varchar power_source "전원 공급 방식"
        int battery_level "배터리 잔량 (1-100)"
        varchar icon "UI 아이콘 식별자"
    }

    sensor_events {
        int id PK "센서 수집 이벤트 ID"
        int device_id FK "이벤트를 올린 기기 ID"
        varchar detected_status "감지 상태 (SAFE / DANGER)"
        varchar location "감지 구역 공간"
        timestamp created_at "데이터 수집 일시"
    }

    emergency_notifications {
        int id PK "알림 내역 고유 ID"
        int subject_id FK "대상자 ID"
        varchar receiver_number "수신 보호자 번호"
        varchar notification_type "알림 형태 (SMS / VOICE)"
        text message_body "발송 메시지 본문"
        varchar status "발송 성공 여부 (SUCCESS / FAILED)"
        varchar service_id "외부 API 발송 ID (Twilio ID 등)"
        timestamp sent_at "발송 일시"
    }

    weekly_reports {
        int id PK "리포트 고유 ID"
        int subject_id FK "대상자 ID"
        date start_date "주간 시작일"
        date end_date "주간 종료일"
        int average_sleep_minutes "평균 수면 시간 (분)"
        text sleep_evaluation "수면 분석 코멘트"
        int average_toilet_frequency "일 평균 화장실 횟수"
        text toilet_evaluation "화장실 분석 코멘트"
        varchar activity_level_status "활동성 등급 필터링 (HIGH/NORMAL/LOW)"
        text recommendation_text "AI 안심생활 가이드 제안"
        varchar activity_graph_url "분석 그래프 이미지 경로"
        text activity_summary "종합 평가 요약"
        timestamp created_at "작성 일시"
    }
```

---

## 2. 테이블(Entity) 상세 정의서

### 2.1. 보호 대상자 테이블 (`monitored_subjects`)
안심 모니터링을 받는 부모님(대상자)의 핵심 인적 사항 및 보호자 매핑 정보를 보관합니다.

| 컬럼명 (Physical) | 논리명 (Logical) | 데이터 타입 (Type) | 제약 조건 (Constraint) | 설명 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | 대상자 ID | `INT` | PK, AUTO_INCREMENT | 대상자 고유 일련번호 |
| `name` | 대상자 성명 | `VARCHAR(50)` | NOT NULL | 보호받는 어르신 성함 |
| `guardian_phone` | 보호자 연락처 | `VARCHAR(20)` | NOT NULL | 비상 연락망 (`010-2704-0202`) |
| `profile_image_url`| 프로필 사진 URL | `VARCHAR(500)` | NULL | 부모님 얼굴 사진 클라우드/구글 드라이브 주소 |
| `latitude` | 정밀 위도 좌표 | `DECIMAL(10,8)` | NULL | 자택의 정밀 GPS 위도 좌표 |
| `longitude` | 정밀 경도 좌표 | `DECIMAL(11,8)` | NULL | 자택의 정밀 GPS 경도 좌표 |
| `medical_conditions`| 기저질환 정보 | `VARCHAR(200)` | NULL | 당뇨, 고혈압 등 응급 시 구조대 필터링용 정보 |
| `created_at` | 등록 일자 | `TIMESTAMP` | NOT NULL, DEFAULT NOW() | 계정 최초 등록 일시 |

---

### 2.2. 실시간 안전 상태 테이블 (`safety_statuses`)
대상자의 최신 실시간 상태를 유지합니다. (API `/dashboard/safety-status` 조회 대상)

| 컬럼명 (Physical) | 논리명 (Logical) | 데이터 타입 (Type) | 제약 조건 (Constraint) | 설명 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | 상태 식별 ID | `INT` | PK, AUTO_INCREMENT | 상태 데이터의 유일한 카드키 |
| `subject_id` | 대상자 ID | `INT` | FK, UNIQUE | `monitored_subjects.id` 참조 (1:1) |
| `status` | 현재 안전 상태 | `VARCHAR(10)` | NOT NULL, DEFAULT 'SAFE' | `SAFE` (안정) / `DANGER` (위험) |
| `last_active_location`| 최종 활동 공간 | `VARCHAR(50)` | NULL | 마지막 움직임 감지 장소 (Living Room 등) |
| `last_detected_at` | 최종 활동 일시 | `TIMESTAMP` | NOT NULL | 최종 활동 시각 (현재와의 차이를 구해 경과 분 계산) |

---

### 2.3. 활동 로그 테이블 (`activity_logs`)
부모님이 오늘 하루 동안 집 안에서 이동하며 남긴 활동 발자취를 누적 기록합니다.

| 컬럼명 (Physical) | 논리명 (Logical) | 데이터 타입 (Type) | 제약 조건 (Constraint) | 설명 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | 로그 식별 ID | `INT` | PK, AUTO_INCREMENT | 로그 고유 번호 |
| `subject_id` | 대상자 ID | `INT` | FK | `monitored_subjects.id` 참조 (1:N) |
| `room` | 감지 공간 명칭 | `VARCHAR(50)` | NOT NULL | 감지된 공간명 (예: Kitchen, Bedroom) |
| `icon` | 아이콘 코드 | `VARCHAR(20)` | NULL | 대시보드 표시용 이모지 및 그래픽 키값 |
| `detected_at` | 감지 일시 | `TIMESTAMP` | NOT NULL, DEFAULT NOW() | 공간 이동이 포착된 실제 시각 |

---

### 2.4. 기기 정보 테이블 (`devices`)
보호 대상자 자택에 설치되어 있는 WiFi 공유기 및 CSI/UWB 센서 장비 목록을 기록합니다.

| 컬럼명 (Physical) | 논리명 (Logical) | 데이터 타입 (Type) | 제약 조건 (Constraint) | 설명 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | 기기 ID | `INT` | PK, AUTO_INCREMENT | 기기 고유 번호 |
| `subject_id` | 설치 자택 ID | `INT` | FK | `monitored_subjects.id` 참조 (1:N) |
| `type` | 기기 종류 | `VARCHAR(20)` | NOT NULL | `Router` (공유기) / `Sensor` (CSI/UWB 센서) |
| `name` | 기기 명칭 | `VARCHAR(100)` | NOT NULL | 거실 공유기, 안방 센서 등 사용자 별명 |
| `status` | 연결 상태 | `VARCHAR(20)` | NOT NULL | `Connected` / `Disconnected` |
| `power_source` | 전원 공급 방식 | `VARCHAR(20)` | NULL | `AC Power` (상시 전원) / `Battery` |
| `battery_level` | 배터리 잔량 | `INT` | NULL | 배터리 구동 센서의 잔여 퍼센트 (1-100) |
| `icon` | 아이콘 코드 | `VARCHAR(20)` | NULL | UI에 매칭할 그래픽 아이콘명 (wifi, radio) |

---

### 2.5. 센서 원시 감지 데이터 테이블 (`sensor_events`)
CSI/UWB 하드웨어가 공간을 스캔하여 서버로 포스팅하는 이상 징후 원시(Raw) 이벤트 내역입니다.

| 컬럼명 (Physical) | 논리명 (Logical) | 데이터 타입 (Type) | 제약 조건 (Constraint) | 설명 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | 이벤트 ID | `INT` | PK, AUTO_INCREMENT | 수집된 감지 데이터 고유 ID |
| `device_id` | 감지 기기 ID | `INT` | FK | `devices.id` 참조 (1:N) |
| `detected_status` | 센서 판정 상태 | `VARCHAR(10)` | NOT NULL | 기기가 일차로 판정한 상태 (`SAFE` / `DANGER`) |
| `location` | 수집 지역 구역 | `VARCHAR(50)` | NOT NULL | 센서가 커버하는 방 명칭 |
| `created_at` | 데이터 수집 일시 | `TIMESTAMP` | NOT NULL, DEFAULT NOW() | 하드웨어가 이벤트를 쏘아 올린 시각 |

---

### 2.6. 긴급 알림 전송 내역 테이블 (`emergency_notifications`)
낙상이 발생하여 보호자(`010-2704-0202`)에게 문자 혹은 전화를 실제로 발신한 통신 기록입니다.

| 컬럼명 (Physical) | 논리명 (Logical) | 데이터 타입 (Type) | 제약 조건 (Constraint) | 설명 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | 알림 ID | `INT` | PK, AUTO_INCREMENT | 알림 내역 고유 번호 |
| `subject_id` | 대상자 ID | `INT` | FK | `monitored_subjects.id` 참조 (1:N) |
| `receiver_number` | 수신자 전화번호 | `VARCHAR(20)` | NOT NULL | 보호자 연락처 (`010-2704-0202`) |
| `notification_type`| 알림 수단 | `VARCHAR(10)` | NOT NULL | `SMS` (문자) / `VOICE` (전화) |
| `message_body` | 알림 메시지 본문 | `TEXT` | NOT NULL | 발송된 메시지 본문 내용 혹은 TTS 안내 텍스트 |
| `status` | 발송 처리 결과 | `VARCHAR(20)` | NOT NULL | `SUCCESS` (발송완료) / `FAILED` (실패) |
| `service_id` | 통신사 트래킹 ID | `VARCHAR(100)` | NULL | Twilio 등 외부 솔루션에서 넘겨준 발송 영수증 ID |
| `sent_at` | 발송 처리 시각 | `TIMESTAMP` | NOT NULL, DEFAULT NOW() | SMS 또는 전화를 발신한 정확한 시각 |

---

### 2.7. 주간 분석 리포트 테이블 (`weekly_reports`) - [2차 고도화 예정]
수면 상태와 화장실 사용량을 주간 단위로 통계 내어 저장하는 테이블입니다.

| 컬럼명 (Physical) | 논리명 (Logical) | 데이터 타입 (Type) | 제약 조건 (Constraint) | 설명 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | 리포트 ID | `INT` | PK, AUTO_INCREMENT | 주간 보고서의 고유 ID |
| `subject_id` | 대상자 ID | `INT` | FK | `monitored_subjects.id` 참조 (1:N) |
| `start_date` | 주 분석 시작일 | `DATE` | NOT NULL | 주간 범위 시작 날짜 |
| `end_date` | 주 분석 종료일 | `DATE` | NOT NULL | 주간 범위 종료 날짜 |
| `average_sleep_minutes`| 주간 평균 수면분 | `INT` | NOT NULL | 일 평균 수면 시간 계산 결과 (분 단위) |
| `sleep_evaluation` | 수면 평가 코멘트 | `TEXT` | NULL | 수면 상태 요약 소견 텍스트 |
| `average_toilet_frequency`| 주간 평균 화장실 | `INT` | NOT NULL | 일 평균 화장실 방문 횟수 |
| `toilet_evaluation`| 화장실 평가 코멘트 | `TEXT` | NULL | 화장실 사용 패턴 요약 소견 텍스트 |
| `activity_level_status`| 주간 활동성 필터 | `VARCHAR(20)` | NOT NULL | 활동성 수치 등급 필터링 (`HIGH`/`NORMAL`/`LOW`) |
| `recommendation_text` | AI 추천 처방전 | `TEXT` | NULL | 주간 데이터 기반 AI 건강 생활 제안 가이드 |
| `activity_graph_url` | 통계 그래프 URL | `VARCHAR(500)` | NULL | 주간 활동 통계 시각화 이미지 경로 |
| `activity_summary` | 종합 상태 요약 | `TEXT` | NULL | 보호 대상자의 한 주간 종합 컨디션 평가 요약 |
| `created_at` | 작성 일시 | `TIMESTAMP` | NOT NULL, DEFAULT NOW() | 리포트 생성 및 등록 시각 |

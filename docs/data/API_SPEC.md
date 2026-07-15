# RESTful API 명세서 (Backend Integration Spec)

이 문서는 **Mother's Safety Monitor** 서비스의 프론트엔드와 백엔드 간 통신을 위해 정의된 RESTful API 명세서입니다. 
이 명세서는 현재 `docs/bible/FUNCTIONS.md` 및 프로젝트 소스 코드(`src/api/`)에 구현된 Mocking 데이터를 기반으로 설계되었습니다.

---

## 💡 시작하기 전에: 초보자를 위한 기술 용어 가이드
웹 개발이 처음이신가요? 아래 비유를 통해 API 연동 개념을 쉽게 이해해 보세요!

1. **API (Application Programming Interface)**
   * 🛒 **실생활 비유**: 레스토랑의 **'점원(웨이터)'**
   * **설명**: 손님(프론트엔드)이 메뉴를 고르고 점원(API)에게 주문을 하면, 점원이 주방(백엔드)에 전달하여 요리(데이터)를 가져다주는 소통 통로 역할을 합니다.

2. **RESTful API**
   * 📋 **실생활 비유**: 전 세계 레스토랑이 공통으로 사용하는 **'표준 주문서 양식'**
   * **설명**: 정보를 주고받을 때 누구나 쉽게 알아볼 수 있도록 통일된 주소 규칙(`GET /api/devices` 등)을 사용하여 소통하는 규칙적인 통신 설계 스타일입니다.

3. **JSON (JavaScript Object Notation)**
   * 📦 **실생활 비유**: 택배 상자에 붙은 **'공통 송장 스티커'**
   * **설명**: 데이터를 보낼 때 누구나 읽기 편하도록 `{ 이름: "값" }` 형태로 표기하는 문자열 텍스트 형식입니다. 프론트엔드와 백엔드가 데이터를 주고받는 공통 언어입니다.

4. **Mocking (모킹)**
   * 🏠 **실생활 비유**: 모델하우스(견본 주택)에 전시된 **'가짜 가구'**
   * **설명**: 실제 백엔드 서버가 완성되기 전에, 프론트엔드 개발을 미리 진행할 수 있도록 임시로 실제와 똑같이 생긴 가짜 데이터를 만들어 동작을 흉내 내는 기법입니다.

---

## 1. API 개요 (Overview)
* **Base URL**: `http://localhost:8080/api/v1` (개발 서버 기준)
* **Content-Type**: `application/json; charset=utf-8`

---

## 2. API 상세 목록

### 2.1. 실시간 안전 상태 조회 (Get Safety Status)
대시보드 첫 화면에 표시할 대상자의 현재 안전 상태, 마지막 활동 위치 및 감지 경과 시간을 조회합니다.

* **Endpoint**: `/dashboard/safety-status`
* **Method**: `GET`
* **Request Header**:
  * `Authorization: Bearer <Access_Token>` (추후 인증 도입 시 사용)
* **Query Parameters**: 없음
* **Request Body**: 없음

#### Response (응답)
* **Status Code**: `200 OK`
* **Response Body (JSON)**:
  ```json
  {
    "status": "SAFE",
    "location": "Living Room",
    "minutesAgo": 2,
    "profileImageUrl": "https://drive.google.com/uc?id=example_file_id",
    "latitude": 37.5665,
    "longitude": 126.9780,
    "medicalConditions": "고혈압 및 약한 관절염"
  }
  ```
* **필드 설명**:
  * `status` (String): 현재 대상자의 안전 상태 (`SAFE`: 안정, `DANGER`: 위험 - 낙상 등 감지)
  * `location` (String): 최종 활동이 감지된 공간의 영문 이름 (예: `Living Room`, `Kitchen`, `Bedroom` 등)
  * `minutesAgo` (Number): 마지막으로 전파 파형 변화가 감지된 후 경과된 시간 (분 단위)
  * `profileImageUrl` (String): 부모님 얼굴 프로필 이미지 주소 (구글 드라이브/클라우드 URL)
  * `latitude` (Number): 실제 자택의 정밀 GPS 위도 좌표
  * `longitude` (Number): 실제 자택의 정밀 GPS 경도 좌표
  * `medicalConditions` (String): 기저 질환 등 비상 출동 시 구조대 필터링 참고용 의료 정보

---

### 2.2. 낙상 모의 감지 설정 (Set Fall Detection Status) - [테스트 전용]
개발 및 테스트 목적으로 강제로 낙상 상황을 발생시키거나 해제하여 푸시 알림 및 화면 UI가 정상 동작하는지 테스트합니다.

* **Endpoint**: `/test/fall-detection`
* **Method**: `POST`
* **Request Header**:
  * `Content-Type: application/json`
* **Request Body (JSON)**:
  ```json
  {
    "isFallen": true
  }
  ```
  * `isFallen` (Boolean): `true`를 보내면 위험(`DANGER`) 상태로 즉시 변경(경과 시간 0분)하고, `false`를 보내면 안전(`SAFE`) 상태로 복구(경과 시간 2분)합니다.

#### Response (응답)
* **Status Code**: `200 OK`
* **Response Body (JSON)**:
  ```json
  {
    "success": true,
    "message": "안전 상태가 DANGER(으)로 성공적으로 업데이트되었습니다.",
    "data": {
      "status": "DANGER",
      "location": "Living Room",
      "minutesAgo": 0
    }
  }
  ```

---

### 2.3. 오늘 하루 활동 로그 목록 조회 (Get Activity Log)
대상자의 하루 활동 동선(시간별 위치 이동) 목록을 리스트로 조회합니다.

* **Endpoint**: `/dashboard/activity-logs`
* **Method**: `GET`
* **Request Header**: 없음
* **Request Body**: 없음

#### Response (응답)
* **Status Code**: `200 OK`
* **Response Body (JSON)**:
  ```json
  [
    {
      "id": 1,
      "room": "Kitchen",
      "time": "10:30 AM",
      "icon": "🧊"
    },
    {
      "id": 2,
      "room": "Bedroom",
      "time": "09:15 AM",
      "icon": "🛏️"
    }
  ]
  ```
* **필드 설명**:
  * `id` (Number): 활동 로그 고유 식별자 (ID)
  * `room` (String): 활동이 감지된 공간의 영문 이름
  * `time` (String): 감지된 시각 (HH:MM AM/PM 형식)
  * `icon` (String): 공간을 나타내는 이모지 아이콘

---

### 2.4. 기기 목록 및 실시간 상태 조회 (Get Device Status)
가정 내 설치된 WiFi 공유기 및 CSI 파형 센서의 연결 상태 및 전원/배터리 상태를 조회합니다.

* **Endpoint**: `/devices`
* **Method**: `GET`
* **Request Header**: 없음
* **Request Body**: 없음

#### Response (응답)
* **Status Code**: `200 OK`
* **Response Body (JSON)**:
  ```json
  [
    {
      "id": 1,
      "type": "Router",
      "name": "거실 메인 WiFi 공유기",
      "status": "Connected",
      "power": "AC Power",
      "icon": "wifi"
    },
    {
      "id": 2,
      "type": "Sensor",
      "name": "주방 CSI 파형 센서",
      "status": "Connected",
      "battery": 85,
      "icon": "radio"
    },
    {
      "id": 3,
      "type": "Sensor",
      "name": "침실 CSI 파형 센서",
      "status": "Disconnected",
      "battery": 15,
      "icon": "radio"
    }
  ]
  ```
* **필드 설명**:
  * `id` (Number): 기기 고유 ID
  * `type` (String): 기기 종류 (`Router`: 공유기, `Sensor`: CSI 파형 감지 센서)
  * `name` (String): 사용자에게 노출할 기기 명칭
  * `status` (String): 기기의 연결 상태 (`Connected`: 연결됨, `Disconnected`: 연결 끊김)
  * `power` (String, Optional): 전원 공급 방식 (`AC Power` 등). 배터리가 아닌 상시 전원일 때 표시
  * `battery` (Number, Optional): 배터리 잔량 백분율 (1~100). 배터리 작동 방식인 센서 기기만 반환
  * `icon` (String): 기기 유형에 알맞은 아이콘 식별자 (예: `wifi`, `radio`)

---

### 2.5. 주간 활동 리포트 조회 (Get Weekly Report) - [2차 고도화 예정]
기능명세서 `3.1. 주간 활동 리포트`에 부합하는 일주일간의 활동 패턴 요약 정보입니다. (MVP 개발 이후 고도화 예정)

* **Endpoint**: `/reports/weekly`
* **Method**: `GET`
* **Query Parameters**:
  * `targetDate` (String): 리포트를 조회할 주의 기준 날짜 (예: `2026-07-13`, YYYY-MM-DD 포맷)
* **Request Body**: 없음

#### Response (응답)
* **Status Code**: `200 OK`
* **Response Body (JSON)**:
  ```json
  {
    "startDate": "2026-07-06",
    "endDate": "2026-07-12",
    "sleepAnalysis": {
      "averageSleepMinutes": 480,
      "evaluation": "안정적인 수면 패턴을 유지하고 계십니다."
    },
    "toiletUsage": {
      "averageDailyFrequency": 5,
      "evaluation": "정상 범위 내의 화장실 이용 빈도입니다."
    },
    "activityLevelStatus": "NORMAL",
    "recommendationText": "하루 중 앉아 계시는 시간이 다소 깁니다. 거실 내에서 가벼운 스트레칭과 제자리 걷기를 10분 정도 진행할 것을 제안합니다.",
    "activityGraphUrl": "https://drive.google.com/uc?id=graph_file_id",
    "activitySummary": "일주일간의 움직임이 전주 대비 약 5% 증가하여 활발한 상태를 보이고 있습니다."
  }
  ```
* **필드 설명**:
  * `startDate` (String): 주간 보고서 시작 일자
  * `endDate` (String): 주간 보고서 종료 일자
  * `sleepAnalysis.averageSleepMinutes` (Number): 일 평균 수면 시간 (분 단위)
  * `sleepAnalysis.evaluation` (String): 수면 분석에 대한 텍스트 피드백
  * `toiletUsage.averageDailyFrequency` (Number): 일 평균 화장실 이용 빈도 (회 단위)
  * `toiletUsage.evaluation` (String): 화장실 이용에 대한 텍스트 피드백
  * `activityLevelStatus` (String): 활동성 요약 등급 필터링 (`HIGH` / `NORMAL` / `LOW`)
  * `recommendationText` (String): 분석 기반 맞춤 라이프 케어 처방 제안 텍스트
  * `activityGraphUrl` (String): 주간 활동성 통계 그래프 이미지 경로 (URL)
  * `activitySummary` (String): 종합적인 주간 안전/활동 평가 요약 텍스트

---

### 2.6. 센서 데이터 감지 수신 API (Post Sensor Event)
CSI/UWB 하드웨어 기기가 공간 전파를 측정해 낙상 등의 특이 상태를 감지했을 때, 이 감지 정보를 백엔드 서버에 전달(게시)합니다.

* **Endpoint**: `/sensors/event`
* **Method**: `POST`
* **Request Header**:
  * `Content-Type: application/json`
* **Request Body (JSON)**:
  ```json
  {
    "sensorId": "SN-CSI-1002",
    "detectedStatus": "DANGER",
    "location": "Living Room"
  }
  ```
  * `sensorId` (String): 센서 고유 식별 일련번호
  * `detectedStatus` (String): 감지된 센서 상태 (`SAFE` / `DANGER`)
  * `location` (String): 감지된 특정 장소 구역명 (예: `Living Room`, `Kitchen`, `Bathroom` 등)

#### Response (응답)
* **Status Code**: `201 Created`
* **Response Body (JSON)**:
  ```json
  {
    "success": true,
    "message": "센서 감지 이벤트가 성공적으로 기록되었습니다.",
    "data": {
      "eventId": 98512,
      "timestamp": "2026-07-13T14:42:00Z"
    }
  }
  ```

---

### 2.7. 보호자 긴급 SMS 발송 API (Post Emergency SMS Alert)
앱 또는 서버 단에서 위험 상황(DANGER)을 최종 확인하고, 지정된 보호자 번호로 긴급 상황 SMS 알림을 실제로 전송합니다.

* **Endpoint**: `/notifications/sms`
* **Method**: `POST`
* **Request Header**:
  * `Content-Type: application/json`
* **Request Body (JSON)**:
  ```json
  {
    "receiver": "010-2704-0202",
    "message": "[Mother's Safety Monitor] 🚨 긴급 상황 발생! 부모님의 공간(Living Room)에서 낙상이 감지되었습니다. 즉시 확인 부탁드립니다. (구조 좌표: https://maps.google.com/?q=37.5665,126.9780)"
  }
  ```
  * `receiver` (String): 문자를 수신할 보호자의 전화번호 (하이픈 포함 가능)
  * `message` (String): 전송할 문자 내용 본문 (E.164 좌표 구글 맵 단축 링크 포함)

#### Response (응답)
* **Status Code**: `200 OK`
* **Response Body (JSON)**:
  ```json
  {
    "success": true,
    "message": "보호자(010-2704-0202)에게 긴급 SMS 전송을 성공했습니다.",
    "smsServiceId": "SMS-SEND-908123"
  }
  ```

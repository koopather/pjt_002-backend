-- 1. monitored_subjects (보호 대상자 테이블)
-- 부모님의 기본 인적 사항 및 보호자 비상 연락처 등을 보관합니다.
CREATE TABLE monitored_subjects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    guardian_phone VARCHAR(20) NOT NULL,
    profile_image_url VARCHAR(500),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    address VARCHAR(200),
    medical_conditions VARCHAR(200),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 2. safety_statuses (실시간 안전 상태 테이블)
-- 대상자의 최신 안전 등급(SAFE/DANGER), 최종 위치 및 최종 감지 시간을 기록합니다. (1:1 관계)
CREATE TABLE safety_statuses (
    id SERIAL PRIMARY KEY,
    subject_id INT REFERENCES monitored_subjects(id) ON DELETE CASCADE UNIQUE,
    status VARCHAR(10) NOT NULL DEFAULT 'SAFE',
    last_active_location VARCHAR(50),
    last_detected_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 3. activity_logs (활동 로그 테이블)
-- 부모님이 집안 내부에서 움직인 장소별 시간 발자취를 누적 보관합니다.
CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    subject_id INT REFERENCES monitored_subjects(id) ON DELETE CASCADE,
    room VARCHAR(50) NOT NULL,
    icon VARCHAR(20),
    detected_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 4. devices (기기 정보 테이블)
-- 자택에 설치된 WiFi AP(공유기) 및 CSI/UWB 무선 파형 감지 센서 목록을 관리합니다.
CREATE TABLE devices (
    id SERIAL PRIMARY KEY,
    subject_id INT REFERENCES monitored_subjects(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- Router 또는 Sensor
    name VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL, -- Connected 또는 Disconnected
    power_source VARCHAR(20), -- AC Power 또는 Battery
    battery_level INT, -- 배터리 수명 잔량 백분율 (1-100)
    icon VARCHAR(20)
);

-- 5. sensor_events (센서 원시 감지 데이터 테이블)
-- 센서가 공간을 스캔하여 위험 상황을 일차 감지했을 때 실시간으로 기록되는 이벤트 내역입니다.
CREATE TABLE sensor_events (
    id SERIAL PRIMARY KEY,
    device_id INT REFERENCES devices(id) ON DELETE CASCADE,
    detected_status VARCHAR(10) NOT NULL, -- SAFE 또는 DANGER
    location VARCHAR(50) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 6. emergency_notifications (긴급 알림 전송 내역 테이블)
-- 보호자에게 전송된 문자(SMS)나 통화 등의 기록을 백업합니다.
CREATE TABLE emergency_notifications (
    id SERIAL PRIMARY KEY,
    subject_id INT REFERENCES monitored_subjects(id) ON DELETE CASCADE,
    receiver_number VARCHAR(20) NOT NULL,
    notification_type VARCHAR(10) NOT NULL, -- SMS 또는 VOICE
    message_body TEXT NOT NULL,
    status VARCHAR(20) NOT NULL, -- SUCCESS 또는 FAILED
    service_id VARCHAR(100), -- 외부 솔루션(예: Twilio) 발송 트래킹 Key
    sent_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 7. weekly_reports (주간 분석 리포트 테이블)
-- AI가 한 주간의 수면, 화장실 이용, 활동성 지수를 분석해 기록하는 리포트 테이블입니다.
CREATE TABLE weekly_reports (
    id SERIAL PRIMARY KEY,
    subject_id INT REFERENCES monitored_subjects(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    average_sleep_minutes INT NOT NULL,
    sleep_evaluation TEXT,
    average_toilet_frequency INT NOT NULL,
    toilet_evaluation TEXT,
    activity_level_status VARCHAR(20) NOT NULL, -- HIGH, NORMAL, LOW
    recommendation_text TEXT,
    activity_graph_url VARCHAR(500),
    activity_summary TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- [시각적 흔적 - PWA 알림 구독을 위한 기기 토큰 테이블 추가 📡]
-- 8. push_subscriptions (PWA 푸시 알림 구독 정보 테이블)
-- 보호자가 모바일/브라우저 홈 화면 외부 백그라운드에서도 긴급 위험 경보를 수신할 수 있도록 발급받은 디바이스 토큰(Push Subscription) 정보를 보관합니다. (한국어 주석)
CREATE TABLE push_subscriptions (
    id SERIAL PRIMARY KEY,
    subject_id INT REFERENCES monitored_subjects(id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL UNIQUE, -- 기기별 고유 통신 엔드포인트 URL
    p256dh VARCHAR(250) NOT NULL,  -- 기기 암호화 공개 자물쇠 키
    auth VARCHAR(100) NOT NULL,   -- 브라우저 푸시 인증 비밀키
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 초기 목업(Mock) 데이터 인서트
-- ==========================================

-- 1. monitored_subjects (김오목 어머님 & 송용호 아버님 계정 등록)
INSERT INTO monitored_subjects (id, name, guardian_phone, profile_image_url, latitude, longitude, address, medical_conditions)
VALUES 
(
    1, 
    '김오목', 
    '010-2704-0202', 
    'http://localhost:8000/static/kim_omok.png', 
    37.5147, 
    127.0811, 
    '잠실엘스아파트 162동 (서울 송파구 올림픽로 99)', 
    '당뇨 조절 및 약한 골다공증'
),
(
    2, 
    '송용호', 
    '010-2704-0202', 
    'http://localhost:8000/static/song_yongho.png', 
    37.5180, 
    127.0830, 
    '잠실엘스아파트 165동 (서울 송파구 올림픽로 99)', 
    '고혈압 및 기관지 천식'
);

-- SERIAL ID 동기화를 위해 현재 카운트 보정
SELECT setval('monitored_subjects_id_seq', (SELECT MAX(id) FROM monitored_subjects));

-- 2. safety_statuses (실시간 안전 등급 등록)
INSERT INTO safety_statuses (subject_id, status, last_active_location, last_detected_at)
VALUES 
(1, 'SAFE', 'Living Room', NOW() - INTERVAL '2 minutes'),
(2, 'SAFE', 'Bedroom', NOW() - INTERVAL '5 minutes');

-- 3. activity_logs (오늘 하루 활동 동선)
INSERT INTO activity_logs (subject_id, room, icon, detected_at)
VALUES 
(1, 'Living Room', '🛋️', NOW() - INTERVAL '2 minutes'),
(1, 'Kitchen', '🧊', NOW() - INTERVAL '1 hour 15 minutes'),
(1, 'Bathroom', '🚽', NOW() - INTERVAL '2 hours 30 minutes'),
(2, 'Bedroom', '🛏️', NOW() - INTERVAL '5 minutes'),
(2, 'Living Room', '🛋️', NOW() - INTERVAL '1 hour'),
(2, 'Bathroom', '🚽', NOW() - INTERVAL '3 hours');

-- 4. devices (연동 기기 6종 세트 - 각 3대씩 분배)
INSERT INTO devices (id, subject_id, type, name, status, power_source, battery_level, icon)
VALUES 
(1, 1, 'Router', '거실 메인 WiFi 공유기', 'Connected', 'AC Power', NULL, 'wifi'),
(2, 1, 'Sensor', '주방 CSI 파형 센서', 'Connected', 'Battery', 85, 'radio'),
(3, 1, 'Sensor', '침실 CSI 파형 센서', 'Disconnected', 'Battery', 15, 'radio'),
(4, 2, 'Router', '안방 WiFi 공유기', 'Connected', 'AC Power', NULL, 'wifi'),
(5, 2, 'Sensor', '거실 CSI 센서', 'Connected', 'Battery', 92, 'radio'),
(6, 2, 'Sensor', '욕실 CSI 센서', 'Connected', 'Battery', 64, 'radio');

SELECT setval('devices_id_seq', (SELECT MAX(id) FROM devices));

-- 5. weekly_reports (주간 보고서 등록)
INSERT INTO weekly_reports (subject_id, start_date, end_date, average_sleep_minutes, sleep_evaluation, average_toilet_frequency, toilet_evaluation, activity_level_status, recommendation_text, activity_graph_url, activity_summary)
VALUES 
(
    1,
    '2026-07-06',
    '2026-07-12',
    480,
    '안정적인 수면 패턴을 유지하고 계십니다.',
    5,
    '정상 범위 내의 화장실 이용 빈도입니다.',
    'NORMAL',
    '하루 중 앉아 계시는 시간이 다소 깁니다. 거실 내에서 가벼운 스트레칭과 제자리 걷기를 10분 정도 진행할 것을 제안합니다.',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=400',
    '일주일간의 움직임이 전주 대비 약 5% 증가하여 활발한 상태를 보이고 있습니다.'
),
(
    2,
    '2026-07-06',
    '2026-07-12',
    450,
    '수면 중 뒤척임 주파수가 관찰되나 전반적으로 무난합니다.',
    6,
    '화장실 이용 횟수가 약간 증가했습니다. 지속 관찰 요망합니다.',
    'NORMAL',
    '기관지 건강을 위해 방안 습도를 50% 수준으로 맞추고 가벼운 실내 환기를 권장합니다.',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=400',
    '식사 및 수면 리듬이 안정적으로 24시간 공간 변화량에 부합합니다.'
);

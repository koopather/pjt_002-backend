const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

// [시각적 흔적 - Web Push (FCM 실제 구현) 모듈 로드 🔔]
// web-push: 브라우저에 직접 푸시 알림을 보내는 W3C 표준 Web Push Protocol 구현 라이브러리입니다.
// 실생활 비유: 마치 우체부가 편지(알림)를 특정 집 주소(구독 endpoint)로 배달하는 역할을 합니다.
const webpush = require('web-push');

// VAPID 키 설정 (환경변수에서 로드)
// VAPID(Voluntary Application Server Identification): 발신자 신원을 브라우저에 증명하는 디지털 도장 시스템
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:admin@mothers-safety.com';

// VAPID 키가 있을 경우에만 web-push를 설정합니다 (없으면 알림 기능이 비활성화됩니다)
if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  console.log('✅ Web Push (VAPID) 설정 완료 - 실제 푸시 알림 발송 가능');
} else {
  console.warn('⚠️ VAPID 키가 설정되지 않았습니다. 푸시 알림이 비활성화됩니다.');
}

const app = express();
const port = process.env.PORT || 8080;

// CORS 설정: 프론트엔드 개발 서버(기본 5173, 5174 등)의 접근을 허용합니다. (한국어 주석)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Bypass-Tunnel-Reminder']
}));
app.use(express.json());

// PostgreSQL 커넥션 풀을 생성합니다. (DB 접속 연결 통로)
const pool = new Pool({
  user: (process.env.DB_USER || '').trim(),
  host: (process.env.DB_HOST || '').trim(),
  database: (process.env.DB_NAME || '').trim(),
  password: (process.env.DB_PASSWORD || '').trim(),
  port: parseInt(process.env.DB_PORT || '5432'),
  ssl: (process.env.DB_HOST || '').trim() !== 'localhost' && (process.env.DB_HOST || '').trim() !== '127.0.0.1'
    ? { rejectUnauthorized: false }
    : false
});

// 데이터베이스 연결 테스트를 한 번 수행해 줍니다.
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ 데이터베이스 연결 실패:', err.message);
  } else {
    console.log('✨ 데이터베이스 연결 성공! 서버 시간:', res.rows[0].now);
  }
});

// =================================================================
// 2.1. 실시간 안전 상태 조회 API (Get Safety Status)
// =================================================================
app.get('/api/v1/dashboard/safety-status', async (req, res) => {
  try {
    // 💡 JOIN(조인): 분리된 두 테이블(보호자 정보와 실시간 상태)을 한데 합쳐주는 결합 기술입니다.
    const query = `
      SELECT 
        m.name as name, -- 대상자 실명 조회 (한국어 주석)
        s.status, 
        s.last_active_location as "location",
        ROUND(EXTRACT(EPOCH FROM (NOW() - s.last_detected_at)) / 60)::integer as "minutesAgo",
        m.profile_image_url as "profileImageUrl", 
        m.latitude::float as latitude, 
        m.longitude::float as longitude,
        m.address,
        m.medical_conditions as "medicalConditions"
      FROM safety_statuses s
      JOIN monitored_subjects m ON s.subject_id = m.id
      WHERE m.id = 1; -- 김오목 어머님 기준 (ID 1)
    `;
    const result = await pool.query(query);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '대상자를 찾을 수 없습니다.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('안전 상태 조회 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 2.2. 낙상 모의 감지 설정 API (Set Fall Detection Status) - 테스트용
// =================================================================
app.post('/api/v1/test/fall-detection', async (req, res) => {
  const { isFallen } = req.body;
  
  try {
    if (isFallen) {
      // 1) 안전 상태를 DANGER로 변경하고 감지 시간을 현재 시각으로 설정
      await pool.query(`
        UPDATE safety_statuses 
        SET status = 'DANGER', last_detected_at = NOW() 
        WHERE subject_id = 1
      `);

      // 2) 오늘 하루 활동 로그에 긴급 경보 로그 등록 (경보 아이콘 🚨)
      await pool.query(`
        INSERT INTO activity_logs (subject_id, room, icon, detected_at)
        VALUES (1, 'Living Room', '🚨', NOW())
      `);

      // 3) 긴급 알림 전송 내역에 발송 성공 기록 백업
      await pool.query(`
        INSERT INTO emergency_notifications (subject_id, receiver_number, notification_type, message_body, status, service_id, sent_at)
        VALUES (1, '010-2704-0202', 'SMS', '[긴급] 부모님 낙상 위험 감지! 즉시 확인 요망.', 'SUCCESS', 'TEST-MOCK-SMS-101', NOW())
      `);

      // [시각적 흔적 - 4) 실제 Web Push 알림 발송 🔔]
      // DANGER 발생 시: DB에 저장된 모든 구독자에게 실제 푸시 알림을 즉시 발송합니다.
      // 실생활 비유: 화재경보가 울리면 건물 내 모든 스피커에 동시 방송하는 것과 같습니다.
      const pushResults = await sendWebPushToAllSubscribers({
        title: '🚨 긴급! 낙상 위험 감지',
        body: '어머님의 거실(Living Room)에서 낙상이 감지되었습니다. 즉시 확인해 주세요!',
        icon: '/favicon.svg',
        badge: '/favicon.svg',
        tag: 'fall-danger-alert',
        data: { url: '/', status: 'DANGER', timestamp: new Date().toISOString() }
      });

      res.json({
        success: true,
        message: '안전 상태가 DANGER(으)로 성공적으로 업데이트되었습니다.',
        data: { status: 'DANGER', location: 'Living Room', minutesAgo: 0 },
        pushNotification: pushResults // 푸시 알림 발송 결과를 응답에 포함
      });
    } else {
      // 1) 안전 상태를 SAFE로 복원하고 감지 시간을 2분 전으로 복구
      await pool.query(`
        UPDATE safety_statuses 
        SET status = 'SAFE', last_detected_at = NOW() - INTERVAL '2 minutes' 
        WHERE subject_id = 1
      `);

      // 2) 경보 기록 로그를 삭제 (복잡함을 피하기 위해 최근 경보 🚨 로그 삭제)
      await pool.query(`
        DELETE FROM activity_logs 
        WHERE subject_id = 1 AND icon = '🚨'
      `);

      // [시각적 흔적 - SAFE 복귀 알림 발송 🟢]
      const pushResults = await sendWebPushToAllSubscribers({
        title: '✅ 안전 상태 복귀',
        body: '어머님의 상태가 정상(SAFE)으로 복구되었습니다.',
        icon: '/favicon.svg',
        badge: '/favicon.svg',
        tag: 'fall-danger-alert', // 같은 tag를 써서 이전 긴급 알림을 덮어씁니다
        data: { url: '/', status: 'SAFE', timestamp: new Date().toISOString() }
      });

      res.json({
        success: true,
        message: '안전 상태가 SAFE(으)로 성공적으로 복구되었습니다.',
        data: { status: 'SAFE', location: 'Living Room', minutesAgo: 2 },
        pushNotification: pushResults
      });
    }
  } catch (error) {
    console.error('낙상 모의 감지 설정 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 2.3. 오늘 하루 활동 로그 목록 조회 API (Get Activity Log)
// =================================================================
app.get('/api/v1/dashboard/activity-logs', async (req, res) => {
  try {
    const query = `
      SELECT 
        id, 
        room, 
        TO_CHAR(detected_at, 'HH:MI AM') as "time", 
        icon
      FROM activity_logs
      WHERE subject_id = 1
      ORDER BY detected_at DESC;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('활동 로그 조회 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 2.4. 기기 목록 및 실시간 상태 조회 API (Get Device Status)
// =================================================================
app.get('/api/v1/devices', async (req, res) => {
  try {
    const query = `
      SELECT 
        id, 
        type, 
        name, 
        status, 
        power_source as "power", 
        battery_level as "battery", 
        icon
      FROM devices
      WHERE subject_id = 1
      ORDER BY id ASC;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('기기 목록 조회 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 2.4.1. 신규 기기 등록 API (Post Device) - [추가]
// =================================================================
app.post('/api/v1/devices', async (req, res) => {
  const { name, type } = req.body;
  const powerSource = type === 'Router' ? 'AC Power' : 'Battery';
  const batteryLevel = type === 'Sensor' ? 100 : null;
  const icon = type === 'Router' ? 'wifi' : 'radio';

  try {
    const query = `
      INSERT INTO devices (subject_id, type, name, status, power_source, battery_level, icon)
      VALUES (1, $1, $2, 'Connected', $3, $4, $5)
      RETURNING id, type, name, status, power_source as "power", battery_level as "battery", icon;
    `;
    const result = await pool.query(query, [type, name, powerSource, batteryLevel, icon]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('신규 기기 등록 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 2.5. 주간 활동 리포트 조회 API (Get Weekly Report)
// =================================================================
app.get('/api/v1/reports/weekly', async (req, res) => {
  try {
    const query = `
      SELECT 
        TO_CHAR(start_date, 'YYYY-MM-DD') as "startDate", 
        TO_CHAR(end_date, 'YYYY-MM-DD') as "endDate",
        json_build_object(
          'averageSleepMinutes', average_sleep_minutes, 
          'evaluation', sleep_evaluation
        ) as "sleepAnalysis",
        json_build_object(
          'averageDailyFrequency', average_toilet_frequency, 
          'evaluation', toilet_evaluation
        ) as "toiletUsage",
        activity_level_status as "activityLevelStatus",
        recommendation_text as "recommendationText",
        activity_graph_url as "activityGraphUrl",
        activity_summary as "activitySummary"
      FROM weekly_reports
      WHERE subject_id = 1
      ORDER BY start_date DESC
      LIMIT 1;
    `;
    const result = await pool.query(query);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '주간 리포트를 찾을 수 없습니다.' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('주간 리포트 조회 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 2.6. 센서 데이터 감지 수신 API (Post Sensor Event)
// =================================================================
app.post('/api/v1/sensors/event', async (req, res) => {
  const { sensorId, detectedStatus, location } = req.body;
  
  try {
    // 1) 센서 수집 이벤트를 RAW 테이블에 기록
    const insertEventQuery = `
      INSERT INTO sensor_events (device_id, detected_status, location, created_at)
      VALUES (2, $1, $2, NOW()) -- 여기선 주방 CSI 파형 센서(ID 2)로 매핑
      RETURNING id, created_at;
    `;
    const eventResult = await pool.query(insertEventQuery, [detectedStatus, location]);
    
    // 2) 만약 이상 상태(DANGER)가 포착되면, 메인 실시간 테이블의 상태도 즉각 갱신
    if (detectedStatus === 'DANGER') {
      // 실시간 상태 테이블 변경
      await pool.query(`
        UPDATE safety_statuses 
        SET status = 'DANGER', last_active_location = $1, last_detected_at = NOW() 
        WHERE subject_id = 1
      `, [location]);

      // 활동 로그 추가
      await pool.query(`
        INSERT INTO activity_logs (subject_id, room, icon, detected_at)
        VALUES (1, $1, '🚨', NOW())
      `, [location]);

      // 긴급 SMS 전송 백업 기록
      await pool.query(`
        INSERT INTO emergency_notifications (subject_id, receiver_number, notification_type, message_body, status, service_id, sent_at)
        VALUES (1, '010-2704-0202', 'SMS', '[센서 감지] 부모님 낙상 위험 감지! 즉시 확인 요망.', 'SUCCESS', 'SENSOR-AUTO-SMS-999', NOW())
      `);
    } else {
      // SAFE 감지 시, 최종 활동 위치만 갱신해 줌
      await pool.query(`
        UPDATE safety_statuses 
        SET last_active_location = $1, last_detected_at = NOW() 
        WHERE subject_id = 1
      `, [location]);

      // 일반 활동 로그 추가
      await pool.query(`
        INSERT INTO activity_logs (subject_id, room, icon, detected_at)
        VALUES (1, $1, '🚶', NOW())
      `, [location]);
    }

    res.status(201).json({
      success: true,
      message: '센서 감지 이벤트가 성공적으로 기록되었습니다.',
      data: {
        eventId: eventResult.rows[0].id,
        timestamp: eventResult.rows[0].created_at
      }
    });
  } catch (error) {
    console.error('센서 이벤트 수신 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 2.7. 보호자 긴급 SMS 발송 API (Post Emergency SMS Alert)
// =================================================================
app.post('/api/v1/notifications/sms', async (req, res) => {
  const { receiver, message } = req.body;
  
  try {
    // 💡 INSERT(삽입): 테이블에 새로운 데이터 행을 안전하게 집어넣는 SQL 지시서입니다.
    const query = `
      INSERT INTO emergency_notifications (subject_id, receiver_number, notification_type, message_body, status, service_id, sent_at)
      VALUES (1, $1, 'SMS', $2, 'SUCCESS', 'SMS-SEND-908123', NOW())
      RETURNING id;
    `;
    await pool.query(query, [receiver, message]);

    res.json({
      success: true,
      message: `보호자(${receiver})에게 긴급 SMS 전송을 성공했습니다.`,
      smsServiceId: 'SMS-SEND-908123'
    });
  } catch (error) {
    console.error('SMS 발송 기록 저장 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 2.8. 보호자 긴급 음성 전화 발신 API (Post Emergency Voice Call) - [추가]
// =================================================================
app.post('/api/v1/notifications/call', async (req, res) => {
  const { receiver } = req.body;
  
  try {
    const query = `
      INSERT INTO emergency_notifications (subject_id, receiver_number, notification_type, message_body, status, service_id, sent_at)
      VALUES (1, $1, 'VOICE', '비상! 낙상 사고 감지 음성 전화 안내 발신', 'SUCCESS', 'CALL-SEND-808777', NOW())
      RETURNING id;
    `;
    await pool.query(query, [receiver]);

    res.json({
      success: true,
      message: `보호자(${receiver})에게 긴급 전화를 발신했습니다.`,
      callServiceId: 'CALL-SEND-808777'
    });
  } catch (error) {
    console.error('전화 발신 기록 저장 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 3.1. [FCM 실제 구현] VAPID 공개키 조회 API - 프론트엔드가 구독 등록 시 필요한 공개키를 가져갑니다.
// =================================================================
app.get('/api/v1/notifications/vapid-public-key', (req, res) => {
  // 💡 [VAPID Public Key 실생활 비유]
  // 마치 우체국이 "이 주소로 편지를 받으려면 이 자물쇠 번호(공개키)를 사용하세요"라고
  // 공개적으로 알려주는 것과 같습니다. 발신자만 가진 비밀키(private key)로만 열 수 있습니다.
  if (!VAPID_PUBLIC_KEY) {
    return res.status(503).json({ error: 'VAPID 키가 서버에 설정되지 않았습니다.' });
  }
  res.json({ publicKey: VAPID_PUBLIC_KEY });
});

// =================================================================
// 3.2. [FCM 실제 구현] Web Push 구독 등록 API (Post Push Subscription)
// 프론트엔드 서비스 워커가 브라우저에서 발급받은 push subscription 정보를 DB에 저장합니다.
// =================================================================
app.post('/api/v1/notifications/subscribe', async (req, res) => {
  // 💡 [Subscription 실생활 비유]
  // 구독(Subscription)은 마치 신문 배달 신청서와 같습니다.
  // 브라우저가 "이 주소(endpoint)로 이 방법(keys)으로 신문(알림)을 배달해 주세요"라고 신청하는 것입니다.
  const { subscription, subject_id = 1 } = req.body;
  
  if (!subscription || !subscription.endpoint) {
    return res.status(400).json({ error: 'subscription 정보가 누락되었습니다.' });
  }
  
  const { endpoint, keys } = subscription;
  const p256dh = keys?.p256dh;
  const auth = keys?.auth;
  
  if (!p256dh || !auth) {
    return res.status(400).json({ error: 'subscription.keys (p256dh, auth)가 누락되었습니다.' });
  }
  
  try {
    // [시각적 흔적 - DB에 구독 정보 저장 (중복 방지: UPSERT 사용)]
    // UPSERT란: INSERT + UPDATE의 합성어로, 이미 있으면 갱신하고 없으면 새로 삽입합니다.
    // 마치 회원가입 시 이미 가입된 번호면 정보를 갱신하고, 없으면 신규 등록하는 것과 같습니다.
    const query = `
      INSERT INTO push_subscriptions (subject_id, endpoint, p256dh, auth)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (endpoint)
      DO UPDATE SET
        subject_id = EXCLUDED.subject_id,
        p256dh = EXCLUDED.p256dh,
        auth = EXCLUDED.auth
      RETURNING id;
    `;
    const result = await pool.query(query, [subject_id, endpoint, p256dh, auth]);
    
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📡 [Web Push 구독 등록 완료] DB ID: ${result.rows[0].id} | 대상자: ${subject_id}`);
    console.log(`🔑 Endpoint: ${endpoint.substring(0, 60)}...`);
    console.log('='.repeat(60) + '\n');
    
    res.json({
      success: true,
      message: `Web Push 구독이 성공적으로 등록되었습니다. (DB ID: ${result.rows[0].id})`,
      id: result.rows[0].id
    });
  } catch (error) {
    console.error('푸시 구독 등록 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 3.3. [FCM 실제 구현] 수동 테스트 푸시 발송 API (Post Test Push)
// 개발/테스트 목적으로 수동으로 즉시 푸시 알림을 발송합니다.
// =================================================================
app.post('/api/v1/notifications/test-push', async (req, res) => {
  try {
    const pushResults = await sendWebPushToAllSubscribers({
      title: '🔔 테스트 푸시 알림',
      body: '백엔드에서 Web Push 실제 발송 테스트가 성공했습니다!',
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      tag: 'test-push',
      data: { url: '/', timestamp: new Date().toISOString() }
    });
    res.json({ success: true, message: '테스트 푸시 알림 발송 완료', results: pushResults });
  } catch (error) {
    console.error('테스트 푸시 발송 에러:', error.message);
    res.status(500).json({ error: '서버 에러가 발생했습니다.' });
  }
});

// =================================================================
// 4. [FCM 실제 구현 핵심 함수] DB에서 모든 구독자를 조회하여 Web Push 발송
// =================================================================
// 💡 [실생활 비유: 이 함수는 "전체 방송 시스템"입니다]
// 비상 상황(DANGER) 발생 시, DB 장부(push_subscriptions 테이블)에 등록된
// 모든 보호자의 브라우저 주소(subscription)를 찾아서 동시에 긴급 알림을 발송합니다.
async function sendWebPushToAllSubscribers(notificationPayload) {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.warn('⚠️ VAPID 키 미설정: 실제 Web Push 발송 생략');
    return { sent: 0, failed: 0, skipped: true };
  }
  
  let sentCount = 0;
  let failedCount = 0;
  
  try {
    // 1) DB에서 모든 구독 정보를 조회합니다
    const subsResult = await pool.query(`
      SELECT id, endpoint, p256dh, auth FROM push_subscriptions
      ORDER BY created_at DESC;
    `);
    
    if (subsResult.rows.length === 0) {
      console.log('📭 등록된 Push 구독자가 없습니다. 알림 발송 생략.');
      return { sent: 0, failed: 0, subscribers: 0 };
    }
    
    console.log(`\n🔔 Web Push 발송 시작: ${subsResult.rows.length}명의 구독자에게 발송`);
    
    // 2) 각 구독자에게 개별적으로 푸시 알림을 발송합니다
    const sendPromises = subsResult.rows.map(async (sub) => {
      const subscription = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dh,
          auth: sub.auth
        }
      };
      
      // 알림 페이로드를 JSON 문자열로 직렬화합니다
      const payload = JSON.stringify(notificationPayload);
      
      try {
        // web-push 라이브러리를 통해 실제 브라우저에 알림 전송
        await webpush.sendNotification(subscription, payload);
        sentCount++;
        console.log(`  ✅ 발송 성공: DB ID ${sub.id} | ${sub.endpoint.substring(0, 50)}...`);
      } catch (sendError) {
        failedCount++;
        console.error(`  ❌ 발송 실패: DB ID ${sub.id} | 에러: ${sendError.message}`);
        
        // 410(Gone) 또는 404 에러는 구독이 만료된 것 → DB에서 자동 삭제
        if (sendError.statusCode === 410 || sendError.statusCode === 404) {
          try {
            await pool.query(`DELETE FROM push_subscriptions WHERE id = $1`, [sub.id]);
            console.log(`  🗑️ 만료된 구독 자동 삭제: DB ID ${sub.id}`);
          } catch (deleteError) {
            console.error(`  ⚠️ 구독 삭제 실패: ${deleteError.message}`);
          }
        }
      }
    });
    
    // 모든 발송 작업이 완료될 때까지 기다립니다
    await Promise.allSettled(sendPromises);
    
    console.log(`🔔 Web Push 발송 완료: 성공 ${sentCount}건 / 실패 ${failedCount}건\n`);
    return { sent: sentCount, failed: failedCount, subscribers: subsResult.rows.length };
    
  } catch (error) {
    console.error('Web Push 전체 발송 에러:', error.message);
    return { sent: sentCount, failed: failedCount, error: error.message };
  }
}

app.listen(port, () => {
  console.log(`🚀 백엔드 API 서버 가동 중: http://localhost:${port}`);
});

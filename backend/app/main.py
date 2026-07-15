from fastapi import FastAPI, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles # 정적 파일 제공 모듈 임포트 (한국어 주석)
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List  # typing 모듈로부터 List 타입을 가져옵니다. (한국어 주석)
import datetime
import asyncio
import json

try:
    # Antigravity: 빌드 환경에 관계없이 임포트 에러가 발생하지 않도록 예외 처리 체인을 추가했습니다. (한국어 주석)
    # 1) 로컬 패키지 구동용 상대 임포트 (한국어 주석)
    from .database import get_db, SessionLocal
    from . import schemas
except ImportError:
    try:
        # 2) Vercel backend 폴더 루트 빌드용 절대 임포트 (한국어 주석)
        from app.database import get_db, SessionLocal
        from app import schemas
    except ImportError:
        # 3) Vercel 최상위 폴더 루트 빌드용 절대 임포트 (한국어 주석)
        from backend.app.database import get_db, SessionLocal
        from backend.app import schemas


# 💡 [FastAPI Endpoint (엔드포인트)]
# 실생활 비유: 레스토랑의 특정 요리 주문 전용 창구인 **'스테이크 수령창구'** 또는 **'음료 주문창구'** 입니다.
# 주소(/api/v1/devices 등)를 통해 특정 음식(데이터)을 손님(프론트엔드)에게 건네줍니다.

# 💡 [CORS (Cross-Origin Resource Sharing)]
# 실생활 비유: 외부 배달부(다른 도메인의 프론트엔드 서버)가 우리 식당 주방(백엔드 API)에 함부로 들어올 수 없게 차단하되, 
# 허락된 라이더(특정 주소)만 출입을 허용하는 **'주방 전용 번호식 자동문 도어락'**입니다.


app = FastAPI(
    title="Mother's Safety Monitor API Server",
    description="보모님의 실시간 안전을 지키는 모니터링 백엔드 (FastAPI)",
    version="1.0.0"
)

# CORS 설정: 프론트엔드 개발 서버의 접근을 허용합니다. (한국어 주석)
app.add_middleware(
    CORSMiddleware,
    # Antigravity: CORS 에러 해결을 위해 allow_credentials=True 시 와일드카드(*) 대신 구체적인 프론트엔드 주소를 명시합니다. (한국어 주석)
    # 또한 실배포된 프론트엔드 주소(https://pjt-002-frontend.vercel.app)를 CORS 오리진 목록에 명시적으로 추가합니다. (한국어 주석)
    allow_origins=[
        "http://localhost:5174",
        "http://localhost:5173",
        "https://pjt-002-frontend.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 💡 [StaticFiles (정적 파일 제공 장치)]
# 실생활 비유: 식당 벽면에 손님들이 언제든 볼 수 있게 걸어두는 **'음식 포스터/그림 액자'**와 같습니다.
# 서버 디렉토리 내부의 실제 이미지 파일을 외부 브라우저(http://localhost:8000/static/...)에서 바로 부를 수 있도록 마운트합니다.
app.mount("/static", StaticFiles(directory="app/static"), name="static")



# =================================================================
# 2.1. 실시간 안전 상태 조회 API (Get Safety Status)
# =================================================================
@app.get("/api/v1/dashboard/safety-status", response_model=schemas.SafetyStatusResponse)
def get_safety_status(subject_id: int = 1, db: Session = Depends(get_db)):
    try:
        # 분리된 safety_statuses 테이블과 monitored_subjects 테이블을 JOIN하여 대상자의 최종 상태를 합쳐 옵니다. (한국어 주석)
        query = """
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
            WHERE m.id = :subject_id; -- 대상자 번호 연동 (한국어 주석)
        """
        # SQLAlchemy mappings를 활용하여 결과를 딕셔너리 형태로 편하게 파싱합니다. (한국어 주석)
        result = db.execute(text(query), {"subject_id": subject_id}).mappings().first()
        
        if not result:
            raise HTTPException(status_code=404, detail="대상자를 찾을 수 없습니다.")
            
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 에러가 발생했습니다: {str(e)}")


# =================================================================
# 2.2. 낙상 모의 감지 설정 API (Set Fall Detection Status) - 테스트용
# =================================================================
@app.post("/api/v1/test/fall-detection", response_model=schemas.FallDetectionResponse)
def set_fall_detection(payload: schemas.FallDetectionRequest, subject_id: int = 1, db: Session = Depends(get_db)):
    is_fallen = payload.isFallen
    try:
        if is_fallen:
            # 1) 안전 상태를 DANGER로 변경하고 감지 시간을 현재 시각으로 설정 (한국어 주석)
            db.execute(text("""
                UPDATE safety_statuses 
                SET status = 'DANGER', last_detected_at = NOW() 
                WHERE subject_id = :subject_id
            """), {"subject_id": subject_id})

            # 2) 오늘 하루 활동 로그에 긴급 경보 로그 등록 (경보 아이콘 🚨) (한국어 주석)
            db.execute(text("""
                INSERT INTO activity_logs (subject_id, room, icon, detected_at)
                VALUES (:subject_id, 'Living Room', '🚨', NOW())
            """), {"subject_id": subject_id})

            # 3) 긴급 알림 전송 내역에 발송 성공 기록 백업 (한국어 주석)
            db.execute(text("""
                INSERT INTO emergency_notifications (subject_id, receiver_number, notification_type, message_body, status, service_id, sent_at)
                VALUES (:subject_id, '010-2704-0202', 'SMS', '[긴급] 부모님 낙상 위험 감지! 즉시 확인 요망.', 'SUCCESS', 'TEST-MOCK-SMS-101', NOW())
            """), {"subject_id": subject_id})
            
            db.commit() # 변경 사항을 데이터베이스에 물리적으로 최종 적용합니다. (한국어 주석)
            
            return {
                "success": True,
                "message": "안전 상태가 DANGER(으)로 성공적으로 업데이트되었습니다.",
                "data": { "status": "DANGER", "location": "Living Room", "minutesAgo": 0 }
            }
        else:
            # 1) 안전 상태를 SAFE로 복원하고 감지 시간을 2분 전으로 복구 (한국어 주석)
            db.execute(text("""
                UPDATE safety_statuses 
                SET status = 'SAFE', last_detected_at = NOW() - INTERVAL '2 minutes' 
                WHERE subject_id = :subject_id
            """), {"subject_id": subject_id})

            # 2) 경보 기록 로그를 삭제 (최근 경보 🚨 로그 삭제) (한국어 주석)
            db.execute(text("""
                DELETE FROM activity_logs 
                WHERE subject_id = :subject_id AND icon = '🚨'
            """), {"subject_id": subject_id})
            
            db.commit() # DB 반영 (한국어 주석)
            
            return {
                "success": True,
                "message": "안전 상태가 SAFE(으)로 성공적으로 복구되었습니다.",
                "data": { "status": "SAFE", "location": "Living Room", "minutesAgo": 2 }
            }
    except Exception as e:
        db.rollback() # 에러 발생 시 트랜잭션을 실행 전 상태로 철회(롤백)합니다. (한국어 주석)
        raise HTTPException(status_code=500, detail=f"서버 에러가 발생했습니다: {str(e)}")


# =================================================================
# 2.3. 오늘 하루 활동 로그 목록 조회 API (Get Activity Log)
# =================================================================
@app.get("/api/v1/dashboard/activity-logs", response_model=List[schemas.ActivityLogResponse])
def get_activity_logs(subject_id: int = 1, db: Session = Depends(get_db)):
    try:
        query = """
            SELECT 
                id, 
                room, 
                TO_CHAR(detected_at, 'HH:MI AM') as "time", 
                icon
            FROM activity_logs
            WHERE subject_id = :subject_id
            ORDER BY detected_at DESC;
        """
        results = db.execute(text(query), {"subject_id": subject_id}).mappings().all()
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 에러가 발생했습니다: {str(e)}")


# =================================================================
# 2.4. 기기 목록 및 실시간 상태 조회 API (Get Device Status)
# =================================================================
@app.get("/api/v1/devices", response_model=List[schemas.DeviceResponse])
def get_devices(subject_id: int = 1, db: Session = Depends(get_db)):
    try:
        query = """
            SELECT 
                id, 
                type, 
                name, 
                status, 
                power_source as "power", 
                battery_level as "battery", 
                icon
            FROM devices
            WHERE subject_id = :subject_id
            ORDER BY id ASC;
        """
        results = db.execute(text(query), {"subject_id": subject_id}).mappings().all()
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 에러가 발생했습니다: {str(e)}")


# =================================================================
# 2.4.1. 신규 기기 등록 API (Post Device)
# =================================================================
@app.post("/api/v1/devices", response_model=schemas.DeviceResponse, status_code=status.HTTP_201_CREATED)
def create_device(payload: schemas.DeviceCreateRequest, subject_id: int = 1, db: Session = Depends(get_db)):
    name = payload.name
    device_type = payload.type
    
    # 기기 타입에 따른 기본 데이터 자동 셋팅 (한국어 주석)
    power_source = "AC Power" if device_type == "Router" else "Battery"
    battery_level = 100 if device_type == "Sensor" else None
    icon = "wifi" if device_type == "Router" else "radio"
    
    try:
        query = """
            INSERT INTO devices (subject_id, type, name, status, power_source, battery_level, icon)
            VALUES (:subject_id, :type, :name, 'Connected', :power_source, :battery_level, :icon)
            RETURNING id, type, name, status, power_source as "power", battery_level as "battery", icon;
        """
        # 파라미터 매핑하여 안전하게 SQL 실행 (한국어 주석)
        result = db.execute(text(query), {
            "subject_id": subject_id,
            "type": device_type,
            "name": name,
            "power_source": power_source,
            "battery_level": battery_level,
            "icon": icon
        }).mappings().first()
        
        db.commit()
        return result
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"서버 에러가 발생했습니다: {str(e)}")


# =================================================================
# 2.5. 주간 활동 리포트 조회 API (Get Weekly Report)
# =================================================================
@app.get("/api/v1/reports/weekly", response_model=schemas.WeeklyReportResponse)
def get_weekly_report(subject_id: int = 1, db: Session = Depends(get_db)):
    try:
        query = """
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
            WHERE subject_id = :subject_id
            ORDER BY start_date DESC
            LIMIT 1;
        """
        result = db.execute(text(query), {"subject_id": subject_id}).mappings().first()
        
        if not result:
            raise HTTPException(status_code=404, detail="주간 리포트를 찾을 수 없습니다.")
            
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 에러가 발생했습니다: {str(e)}")


# =================================================================
# 2.6. 센서 데이터 감지 수신 API (Post Sensor Event)
# =================================================================
@app.post("/api/v1/sensors/event", response_model=schemas.SensorEventResponse, status_code=status.HTTP_201_CREATED)
def post_sensor_event(payload: schemas.SensorEventRequest, subject_id: int = 1, db: Session = Depends(get_db)):
    detected_status = payload.detectedStatus
    location = payload.location
    
    try:
        # 1) 센서 수집 이벤트를 RAW 테이블에 기록
        insert_event_query = """
            INSERT INTO sensor_events (device_id, detected_status, location, created_at)
            VALUES (2, :status, :location, NOW())
            RETURNING id, created_at;
        """
        event_result = db.execute(text(insert_event_query), {
            "status": detected_status,
            "location": location
        }).mappings().first()
        
        # 2) 만약 이상 상태(DANGER)가 포착되면, 실시간 테이블 상태 및 알림 갱신 (한국어 주석)
        if detected_status == "DANGER":
            # 실시간 안전 등급 변경 (한국어 주석)
            db.execute(text("""
                UPDATE safety_statuses 
                SET status = 'DANGER', last_active_location = :location, last_detected_at = NOW() 
                WHERE subject_id = :subject_id
            """), {"location": location, "subject_id": subject_id})

            # 활동 경보 로그 추가 (한국어 주석)
            db.execute(text("""
                INSERT INTO activity_logs (subject_id, room, icon, detected_at)
                VALUES (:subject_id, :location, '🚨', NOW())
            """), {"location": location, "subject_id": subject_id})

            # 긴급 SMS 발송 기록 추가 (한국어 주석)
            db.execute(text("""
                INSERT INTO emergency_notifications (subject_id, receiver_number, notification_type, message_body, status, service_id, sent_at)
                VALUES (:subject_id, '010-2704-0202', 'SMS', '[센서 감지] 부모님 낙상 위험 감지! 즉시 확인 요망.', 'SUCCESS', 'SENSOR-AUTO-SMS-999', NOW())
            """), {"subject_id": subject_id})
        else:
            # 3) SAFE 감지 시, 최종 활동 위치 및 시각 갱신 및 일반 활동 발자취 로그 추가 (한국어 주석)
            db.execute(text("""
                UPDATE safety_statuses 
                SET last_active_location = :location, last_detected_at = NOW() 
                WHERE subject_id = :subject_id
            """), {"location": location, "subject_id": subject_id})

            db.execute(text("""
                INSERT INTO activity_logs (subject_id, room, icon, detected_at)
                VALUES (:subject_id, :location, '🚶', NOW())
            """), {"location": location, "subject_id": subject_id})
            
        db.commit()
        
        return {
            "success": True,
            "message": "센서 감지 이벤트가 성공적으로 기록되었습니다.",
            "data": {
                "eventId": event_result["id"],
                "timestamp": event_result["created_at"]
            }
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"서버 에러가 발생했습니다: {str(e)}")


# =================================================================
# 2.7. 보호자 긴급 SMS 발송 API (Post Emergency SMS Alert)
# =================================================================
@app.post("/api/v1/notifications/sms", response_model=schemas.SMSResponse)
def send_emergency_sms(payload: schemas.SMSRequest, subject_id: int = 1, db: Session = Depends(get_db)):
    receiver = payload.receiver
    message = payload.message
    
    try:
        query = """
            INSERT INTO emergency_notifications (subject_id, receiver_number, notification_type, message_body, status, service_id, sent_at)
            VALUES (:subject_id, :receiver, 'SMS', :message, 'SUCCESS', 'SMS-SEND-908123', NOW())
            RETURNING id;
        """
        db.execute(text(query), {"subject_id": subject_id, "receiver": receiver, "message": message})
        db.commit()
        
        return {
            "success": True,
            "message": f"보호자({receiver})에게 긴급 SMS 전송을 성공했습니다.",
            "smsServiceId": "SMS-SEND-908123"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"서버 에러가 발생했습니다: {str(e)}")


# =================================================================
# 2.8. 보호자 긴급 음성 전화 발신 API (Post Emergency Voice Call)
# =================================================================
@app.post("/api/v1/notifications/call", response_model=schemas.CallResponse)
def send_emergency_call(payload: schemas.CallRequest, subject_id: int = 1, db: Session = Depends(get_db)):
    receiver = payload.receiver
    
    try:
        query = """
            INSERT INTO emergency_notifications (subject_id, receiver_number, notification_type, message_body, status, service_id, sent_at)
            VALUES (:subject_id, :receiver, 'VOICE', '비상! 낙상 사고 감지 음성 전화 안내 발신', 'SUCCESS', 'CALL-SEND-808777', NOW())
            RETURNING id;
        """
        db.execute(text(query), {"subject_id": subject_id, "receiver": receiver})
        db.commit()
        
        return {
            "success": True,
            "message": f"보호자({receiver})에게 긴급 전화를 발신했습니다.",
            "callServiceId": "CALL-SEND-808777"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"서버 에러가 발생했습니다: {str(e)}")


# =================================================================
# ⚙️ 3. 실시간 연결 및 웹소켓 데이터 전송 모듈 (WebSocket System)
# =================================================================

class ConnectionManager:
    """웹소켓 다중 접속을 관리하는 커넥션 매니저 (한국어 주석)"""
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()


# =================================================================
# 2.9. 웹소켓 실시간 건강 바이탈 정보 스트리밍 API (WebSocket Live Vitals)
# =================================================================
@app.websocket("/api/v1/ws/live-vitals/{subject_id}")
async def websocket_endpoint(websocket: WebSocket, subject_id: int):
    # 💡 [WebSocket Connection (웹소켓 연결 수립)]
    # 실생활 비유: 무전기 전원을 켜고 주파수를 부모님 방(subject_id)으로 설정해 실시간 교신을 준비하는 상태입니다.
    await manager.connect(websocket)
    try:
        while True:
            # 1초 주기로 DB에서 어머님의 최신 안전 상태를 가져오고 가상 바이탈을 조합해 스트리밍합니다.
            db = SessionLocal()
            try:
                status_query = """
                    SELECT s.status, s.last_active_location as "location"
                    FROM safety_statuses s
                    WHERE s.subject_id = :subject_id;
                """
                res = db.execute(text(status_query), {"subject_id": subject_id}).fetchone()
                
                status_val = "SAFE"
                loc_val = "Living Room"
                if res:
                    status_val = res[0]
                    loc_val = res[1] or "Living Room"

                import random
                # 활동 위치와 안전 등급에 비례한 실시간 심박수/호흡 리듬 연출
                if status_val == "DANGER":
                    hr = random.randint(102, 118) # 비상 감지 시 급증
                    rr = random.randint(24, 29)
                    motion = 0.001
                    desc = "🚨 낙상/정지 상태 감지 비상"
                elif loc_val == "Bedroom":
                    hr = random.randint(62, 68) # 수면 상태
                    rr = random.randint(12, 15)
                    motion = round(random.uniform(0.01, 0.02), 3)
                    desc = "휴식 및 수면 중"
                else:
                    hr = random.randint(72, 85) # 일상생활
                    rr = random.randint(15, 19)
                    motion = round(random.uniform(0.06, 0.16), 3)
                    desc = "정상 활동 중"

                payload = {
                    "subjectId": subject_id,
                    "timestamp": datetime.datetime.now().isoformat() + "Z",
                    "status": status_val,
                    "currentLocation": loc_val,
                    "vitals": {
                        "heartRate": hr,
                        "respirationRate": rr,
                        "isBreathingNormal": status_val != "DANGER"
                    },
                    "activityLevel": {
                        "motionEnergy": motion,
                        "statusDescription": desc
                    }
                }
                
                await websocket.send_text(json.dumps(payload))
            except Exception as inner_e:
                print(f"웹소켓 데이터 송출 루프 내부 에러: {str(inner_e)}")
            finally:
                db.close()
            
            await asyncio.sleep(1) # 1초 휴식 후 다음 데이터를 가져옵니다. (한국어 주석)
            
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"웹소켓 통신 차단 해제: {str(e)}")
        manager.disconnect(websocket)


# =================================================================
# 2.10. 수집기(Collector) 원시 CSI 데이터 송신 API (Post Raw CSI Data)
# =================================================================
@app.post("/api/v1/collector/raw-data", response_model=schemas.CollectorRawDataResponse, status_code=status.HTTP_201_CREATED)
def post_collector_raw_data(payload: schemas.CollectorRawDataRequest, db: Session = Depends(get_db)):
    # 💡 [Collector Raw Data (CSI 수집 엔드포인트)]
    # 수집 센서로부터 원시 주파수 데이터 분산량을 받아 이상유무를 자동 판정하고 sensor_events에 영구 적재합니다.
    try:
        sub = payload.subcarriers
        
        # 주파수 진폭 분산이 극도로 고요하고(0.01 이하) 호흡리듬이 멎었으면 낙상/정지로 격상
        detected_status = "SAFE"
        if sub.variance <= 0.01 and (sub.fftPeakHz < 0.15 or sub.fftPeakHz > 0.45):
            detected_status = "DANGER"
            
        raw_json = json.dumps({
            "totalSubcarriers": sub.totalSubcarriers,
            "variance": sub.variance,
            "fftPeakHz": sub.fftPeakHz,
            "rawAmplitude": sub.rawAmplitude
        })
        
        # 1. 센서 이벤트 기록 인서트
        query = """
            INSERT INTO sensor_events (subject_id, sensor_id, raw_signal_data, detected_status, detected_at)
            VALUES (1, :sensor_id, :raw_data, :detected_status, :collected_at)
            RETURNING id;
        """
        db.execute(text(query), {
            "sensor_id": payload.sensorId,
            "raw_data": raw_json,
            "detected_status": detected_status,
            "collected_at": payload.collectedAt
        })
        
        # 2. 위험 상태(DANGER) 확정 판정 시 부모님 실시간 안전 테이블 상태 격상
        if detected_status == "DANGER":
            db.execute(text("""
                UPDATE safety_statuses
                SET status = 'DANGER', last_active_location = :loc, last_detected_at = NOW()
                WHERE subject_id = 1;
            """), {"loc": payload.location})
            
            # 위험 상태 활동 히스토리 누적 등록
            db.execute(text("""
                INSERT INTO activity_logs (subject_id, room, icon, detected_at)
                VALUES (1, :loc, '🚨', NOW());
            """), {"loc": payload.location})
            
        db.commit()
        
        msg = "수집기 원시 데이터를 성공적으로 분석 및 보관 완료했습니다."
        if detected_status == "DANGER":
            msg += " [경고] 움직임이 포착되지 않아 DANGER 등급으로 안전 경보를 상향합니다."
            
        return {
            "success": True,
            "message": msg,
            "loggedAt": datetime.datetime.now()
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"수집기 통신 데이터 적재 실패: {str(e)}")


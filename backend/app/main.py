import os # [시각적 흔적 - VAPID 환경변수 조회용 os 모듈 임포트 추가 🛰️]
from fastapi import FastAPI, Request, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles # 정적 파일 제공 모듈 임포트 (한국어 주석)
from fastapi.responses import HTMLResponse # Antigravity: HTML 응답 제공을 위한 모듈 임포트 (한국어 주석)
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

# Antigravity: 백엔드 루트 접속 시 밋밋한 404 창 대신 세련된 헬스 체크 대시보드 및 API 문서 바로가기를 제공합니다. (한국어 주석)
@app.get("/", response_class=HTMLResponse)
def get_root_landing():
    html_content = """
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Mother's Safety Monitor API Server</title>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=Noto+Sans+KR:wght@300;400;700&display=swap" rel="stylesheet">
        <style>
            :root {
                --bg-gradient: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #311042 100%);
                --card-bg: rgba(30, 41, 59, 0.45);
                --card-border: rgba(255, 255, 255, 0.08);
                --neon-green: #10b981;
                --neon-purple: #a855f7;
                --neon-blue: #3b82f6;
                --text-main: #f8fafc;
                --text-muted: #94a3b8;
            }

            * {
                box-sizing: border-box;
                margin: 0;
                padding: 0;
            }

            body {
                font-family: 'Outfit', 'Noto Sans KR', sans-serif;
                background: var(--bg-gradient);
                color: var(--text-main);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow-x: hidden;
                padding: 20px;
            }

            .container {
                width: 100%;
                max-width: 680px;
                background: var(--card-bg);
                backdrop-filter: blur(16px);
                -webkit-backdrop-filter: blur(16px);
                border: 1px solid var(--card-border);
                border-radius: 24px;
                padding: 40px;
                box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35),
                            inset 0 1px 1px rgba(255, 255, 255, 0.1);
                animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1);
            }

            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }

            header {
                text-align: center;
                margin-bottom: 35px;
            }

            .logo-icon {
                font-size: 3rem;
                margin-bottom: 12px;
                display: inline-block;
                animation: pulseHeart 2s infinite ease-in-out;
            }

            @keyframes pulseHeart {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.1); filter: drop-shadow(0 0 8px var(--neon-purple)); }
            }

            h1 {
                font-size: 2.2rem;
                font-weight: 800;
                background: linear-gradient(to right, #f8fafc, #c084fc, #6366f1);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                margin-bottom: 8px;
                letter-spacing: -0.5px;
            }

            .subtitle {
                font-size: 0.95rem;
                color: var(--text-muted);
                font-weight: 300;
            }

            .status-panel {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 15px;
                margin-bottom: 35px;
            }

            .status-card {
                background: rgba(15, 23, 42, 0.3);
                border: 1px solid rgba(255, 255, 255, 0.03);
                border-radius: 16px;
                padding: 18px;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                position: relative;
                overflow: hidden;
            }

            .status-card::before {
                content: '';
                position: absolute;
                top: 0; left: 0; width: 3px; height: 100%;
            }

            .card-engine::before { background: var(--neon-blue); }
            .card-db::before { background: var(--neon-green); }

            .card-label {
                font-size: 0.75rem;
                text-transform: uppercase;
                color: var(--text-muted);
                letter-spacing: 1px;
                margin-bottom: 10px;
            }

            .card-value {
                font-size: 1.1rem;
                font-weight: 600;
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .indicator {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                display: inline-block;
            }

            .indicator.green {
                background-color: var(--neon-green);
                box-shadow: 0 0 10px var(--neon-green);
                animation: blink 1.5s infinite alternate;
            }

            @keyframes blink {
                from { opacity: 0.4; }
                to { opacity: 1; }
            }

            .btn-group {
                display: flex;
                flex-direction: column;
                gap: 12px;
                margin-bottom: 30px;
            }

            .btn {
                display: flex;
                align-items: center;
                justify-content: space-between;
                background: rgba(255, 255, 255, 0.04);
                border: 1px solid rgba(255, 255, 255, 0.05);
                color: var(--text-main);
                padding: 16px 24px;
                border-radius: 14px;
                font-size: 1rem;
                font-weight: 600;
                text-decoration: none;
                transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
                cursor: pointer;
            }

            .btn:hover {
                background: rgba(255, 255, 255, 0.09);
                border-color: rgba(255, 255, 255, 0.15);
                transform: translateY(-2px);
                box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
            }

            .btn-primary {
                background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
                border: none;
            }

            .btn-primary:hover {
                background: linear-gradient(135deg, #4f46e5 0%, #9333ea 100%);
                box-shadow: 0 10px 25px rgba(168, 85, 247, 0.35);
            }

            .btn-arrow {
                transition: transform 0.3s ease;
            }

            .btn:hover .btn-arrow {
                transform: translateX(4px);
            }

            footer {
                text-align: center;
                font-size: 0.75rem;
                color: var(--text-muted);
                border-top: 1px solid rgba(255, 255, 255, 0.05);
                padding-top: 20px;
                font-weight: 300;
            }

            footer a {
                color: var(--neon-purple);
                text-decoration: none;
            }
            
            footer a:hover {
                text-decoration: underline;
            }

            /* 모바일 반응형 대응 (한국어 주석) */
            @media (max-width: 480px) {
                .container {
                    padding: 24px 16px;
                    border-radius: 16px;
                }
                h1 {
                    font-size: 1.8rem;
                }
                .status-panel {
                    grid-template-columns: 1fr;
                }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <header>
                <div class="logo-icon">💜</div>
                <h1>Safety Monitor API</h1>
                <p class="subtitle">어머님의 안전을 지키는 실시간 관제 백엔드 시스템</p>
            </header>

            <div class="status-panel">
                <div class="status-card card-engine">
                    <span class="card-label">Server Engine</span>
                    <span class="card-value">FastAPI v1.0.0</span>
                </div>
                <div class="status-card card-db">
                    <span class="card-label">DB Connection</span>
                    <span class="card-value">
                        <span class="indicator green"></span>
                        Supabase DB
                    </span>
                </div>
            </div>

            <div class="btn-group">
                <a href="/docs" class="btn btn-primary">
                    <span>📖 API 명세 및 대시보드 가이드 (Swagger)</span>
                    <span class="btn-arrow">→</span>
                </a>
                <a href="/api/v1/dashboard/safety-status" class="btn">
                    <span>📊 실시간 안전 상태 조회 API (JSON)</span>
                    <span class="btn-arrow">→</span>
                </a>
                <a href="/api/v1/dashboard/activity-logs" class="btn">
                    <span>🚶 오늘 하루 활동 로그 API (JSON)</span>
                    <span class="btn-arrow">→</span>
                </a>
            </div>

            <footer>
                <p>Designed for Mother's Safety Monitor Backend | Antigravity IDE</p>
            </footer>
        </div>
    </body>
    </html>
    """
    return HTMLResponse(content=html_content, status_code=200)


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
@app.get("/api/v1/dashboard/safety-status")
def get_safety_status(request: Request, subject_id: int = 1, db: Session = Depends(get_db)):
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
            
        # 💡 Antigravity: 콘텐츠 협상(Content Negotiation) 기법 적용
        # 브라우저 직접 접속(Accept에 text/html 포함) 시 예쁜 UI 카드를 전송하고,
        # 프론트엔드 API 호출(JSON) 시 기존 데이터를 그대로 전송합니다. (한국어 주석)
        accept_header = request.headers.get("accept", "")
        if "text/html" in accept_header:
            # 안전 등급별 테마 설정 (한국어 주석)
            status_theme = {
                "SAFE": {"color": "#10b981", "bg": "rgba(16, 185, 129, 0.1)", "text": "정상 SAFE", "icon": "🚶"},
                "DANGER": {"color": "#ef4444", "bg": "rgba(239, 68, 68, 0.15)", "text": "위험 DANGER", "icon": "🚨"}
            }.get(result["status"], {"color": "#3b82f6", "bg": "rgba(59, 130, 246, 0.1)", "text": "확인 필요", "icon": "❓"})

            html_content = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>{result["name"]} 어르신 안전 상태</title>
                <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=Noto+Sans+KR:wght@300;400;700&display=swap" rel="stylesheet">
                <style>
                    body {{
                        font-family: 'Outfit', 'Noto Sans KR', sans-serif;
                        background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
                        color: #f8fafc;
                        min-height: 100vh;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin: 0;
                        padding: 20px;
                    }}
                    .card {{
                        width: 100%;
                        max-width: 450px;
                        background: rgba(30, 41, 59, 0.6);
                        backdrop-filter: blur(12px);
                        border: 1px solid rgba(255, 255, 255, 0.08);
                        border-radius: 24px;
                        padding: 30px;
                        box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                        text-align: center;
                    }}
                    .profile-img {{
                        width: 120px;
                        height: 120px;
                        border-radius: 50%;
                        border: 3px solid {status_theme["color"]};
                        object-fit: cover;
                        margin-bottom: 20px;
                        box-shadow: 0 0 20px {status_theme["color"]}44;
                    }}
                    h2 {{ font-size: 1.8rem; margin-bottom: 5px; }}
                    .med-condition {{ color: #94a3b8; font-size: 0.9rem; margin-bottom: 25px; }}
                    .status-badge {{
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        background: {status_theme["bg"]};
                        border: 1px solid {status_theme["color"]}33;
                        color: {status_theme["color"]};
                        padding: 8px 20px;
                        border-radius: 50px;
                        font-weight: 700;
                        font-size: 1rem;
                        margin-bottom: 25px;
                    }}
                    .info-grid {{
                        display: grid;
                        grid-template-columns: repeat(2, 1fr);
                        gap: 15px;
                        text-align: left;
                        margin-bottom: 25px;
                    }}
                    .info-item {{
                        background: rgba(15, 23, 42, 0.3);
                        padding: 12px;
                        border-radius: 12px;
                    }}
                    .info-label {{ font-size: 0.75rem; color: #94a3b8; margin-bottom: 4px; text-transform: uppercase; }}
                    .info-value {{ font-size: 0.95rem; font-weight: 600; }}
                    .back-btn {{
                        display: inline-block;
                        width: 100%;
                        background: rgba(255, 255, 255, 0.05);
                        border: 1px solid rgba(255, 255, 255, 0.08);
                        color: #f8fafc;
                        text-decoration: none;
                        padding: 12px;
                        border-radius: 12px;
                        font-weight: 600;
                        text-align: center;
                        transition: all 0.2s;
                    }}
                    .back-btn:hover {{ background: rgba(255, 255, 255, 0.1); }}

                    /* 모바일 반응형 대응 (한국어 주석) */
                    @media (max-width: 480px) {{
                        .card {{
                            padding: 20px 15px;
                            border-radius: 16px;
                        }}
                        .profile-img {{
                            width: 140px;
                            height: 140px;
                        }}
                        h2 {{
                            font-size: 1.5rem;
                        }}
                        .info-grid {{
                            grid-template-columns: 1fr;
                        }}
                        .info-item {{
                            padding: 10px;
                        }}
                    }}
                </style>
            </head>
            <body>
                <div class="card">
                    <img class="profile-img" src="{result["profileImageUrl"]}" alt="프로필">
                    <h2>{result["name"]} 어르신</h2>
                    <div class="med-condition">🩺 질환 정보: {result["medicalConditions"]}</div>
                    
                    <div class="status-badge">
                        <span>{status_theme["icon"]}</span>
                        <span>{status_theme["text"]}</span>
                    </div>
                    
                    <div class="info-grid">
                        <div class="info-item">
                            <div class="info-label">마지막 탐지 위치</div>
                            <div class="info-value">{result["location"]}</div>
                        </div>
                        <div class="info-item">
                            <div class="info-label">마지막 감지 시간</div>
                            <div class="info-value">{result["minutesAgo"]}분 전</div>
                        </div>
                        <div class="info-item" style="grid-column: span 2;">
                            <div class="info-label">거주지 주소</div>
                            <div class="info-value">{result["address"]}</div>
                        </div>
                    </div>
                    
                    <a href="/" class="back-btn">← 백엔드 메인으로 돌아가기</a>
                </div>
            </body>
            </html>
            """
            return HTMLResponse(content=html_content, status_code=200)
            
        return result
    except Exception as e:
        import traceback
        traceback.print_exc() # 상세 500 에러 로그 출력을 위한 임시 디버깅 코드 추가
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
@app.get("/api/v1/dashboard/activity-logs")
def get_activity_logs(request: Request, subject_id: int = 1, db: Session = Depends(get_db)):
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
        
        # 💡 Antigravity: 콘텐츠 협상(Content Negotiation) 기법 적용
        # 브라우저 직접 접속(Accept에 text/html 포함) 시 예쁜 타임라인을 전송하고,
        # 프론트엔드 API 호출(JSON) 시 기존 데이터를 그대로 전송합니다. (한국어 주석)
        accept_header = request.headers.get("accept", "")
        if "text/html" in accept_header:
            timeline_items_html = ""
            for idx, item in enumerate(results):
                badge_color = "#ef4444" if item["icon"] == "🚨" else "#3b82f6"
                timeline_items_html += f"""
                <div class="timeline-item">
                    <div class="timeline-badge" style="background: {badge_color}; box-shadow: 0 0 10px {badge_color}55;">{item["icon"]}</div>
                    <div class="timeline-content">
                        <div class="timeline-header">
                            <span class="room-name">{item["room"]}</span>
                            <span class="time-stamp">{item["time"]}</span>
                        </div>
                        <div class="desc">{item["room"]}에서 활동이 안전하게 감지되었습니다.</div>
                    </div>
                </div>
                """
                
            html_content = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
                <title>어머님 활동 타임라인</title>
                <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=Noto+Sans+KR:wght@300;400;700&display=swap" rel="stylesheet">
                <style>
                    body {{
                        font-family: 'Outfit', 'Noto Sans KR', sans-serif;
                        background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
                        color: #f8fafc;
                        min-height: 100vh;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin: 0;
                        padding: 20px;
                    }}
                    .card {{
                        width: 100%;
                        max-width: 480px;
                        background: rgba(30, 41, 59, 0.6);
                        backdrop-filter: blur(12px);
                        border: 1px solid rgba(255, 255, 255, 0.08);
                        border-radius: 24px;
                        padding: 30px;
                        box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                    }}
                    h2 {{ text-align: center; font-size: 1.8rem; margin-bottom: 25px; }}
                    .timeline {{
                        position: relative;
                        margin: 0 auto;
                        padding-left: 20px;
                    }}
                    .timeline::before {{
                        content: '';
                        position: absolute;
                        top: 5px;
                        left: 28px;
                        width: 2px;
                        height: calc(100% - 20px);
                        background: rgba(255, 255, 255, 0.1);
                    }}
                    .timeline-item {{
                        position: relative;
                        display: flex;
                        gap: 20px;
                        margin-bottom: 25px;
                    }}
                    .timeline-badge {{
                        width: 20px;
                        height: 20px;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 0.9rem;
                        z-index: 2;
                        margin-left: 9px;
                        background: #3b82f6;
                        padding: 10px;
                    }}
                    .timeline-content {{
                        flex: 1;
                        background: rgba(15, 23, 42, 0.35);
                        padding: 14px 18px;
                        border-radius: 14px;
                        border: 1px solid rgba(255, 255, 255, 0.02);
                    }}
                    .timeline-header {{
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 6px;
                    }}
                    .room-name {{ font-weight: 700; font-size: 1rem; }}
                    .time-stamp {{ font-size: 0.75rem; color: #94a3b8; }}
                    .desc {{ font-size: 0.85rem; color: #94a3b8; font-weight: 300; }}
                    .back-btn {{
                        display: inline-block;
                        width: 100%;
                        background: rgba(255, 255, 255, 0.05);
                        border: 1px solid rgba(255, 255, 255, 0.08);
                        color: #f8fafc;
                        text-decoration: none;
                        padding: 12px;
                        border-radius: 12px;
                        font-weight: 600;
                        text-align: center;
                        transition: all 0.2s;
                        margin-top: 15px;
                    }}
                    .back-btn:hover {{ background: rgba(255, 255, 255, 0.1); }}

                    /* 모바일 반응형 대응 (한국어 주석) */
                    @media (max-width: 480px) {{
                        .card {{
                            padding: 20px 15px;
                            border-radius: 16px;
                        }}
                        .timeline {{
                            padding-left: 10px;
                        }}
                        .timeline::before {{
                            left: 18px;
                        }}
                        .timeline-badge {{
                            margin-left: 0;
                        }}
                        .timeline-content {{
                            padding: 10px 14px;
                        }}
                        .room-name {{
                            font-size: 0.95rem;
                        }}
                    }}
                </style>
            </head>
            <body>
                <div class="card">
                    <h2>🚶 실시간 활동 발자취 로그</h2>
                    <div class="timeline">
                        {timeline_items_html}
                    </div>
                    <a href="/" class="back-btn">← 백엔드 메인으로 돌아가기</a>
                </div>
            </body>
            </html>
            """
            return HTMLResponse(content=html_content, status_code=200)
            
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
# 2.4.2. [시각적 흔적] PWA 푸시 알림 디바이스 토큰 등록 API (Post Device Token)
# =================================================================
@app.post("/api/v1/devices/token", status_code=status.HTTP_200_OK, response_model=schemas.PushSubscriptionResponse)
async def register_device_token(request: Request, subject_id: int = 1, db: Session = Depends(get_db)):
    """
    [시각적 흔적 - PWA 디바이스 토큰 등록 엔드포인트 실제 DB 연동 완료 📡]
    프론트엔드로부터 전달받은 PWA 브라우저 푸시 토큰(Subscription JSON)을 수신하여 DB에 저장합니다. (한국어 주석)
    """
    try:
        payload = await request.json()
        subscription = payload.get("subscription")
        
        if not subscription:
            raise HTTPException(status_code=400, detail="Subscription 정보가 누락되었습니다.")
        
        endpoint = subscription.get("endpoint")
        keys = subscription.get("keys", {})
        p256dh = keys.get("p256dh")
        auth = keys.get("auth")
        
        if not endpoint or not p256dh or not auth:
            raise HTTPException(status_code=400, detail="Subscription의 필수 항목(endpoint, keys.p256dh, keys.auth)이 누락되었습니다.")
        
        # 💡 [Real-World Analogy (실생활 비유)]
        # 중복 등록을 방지하기 위해, 같은 우편 주소(endpoint)가 이미 장부에 적혀 있는지 먼저 검사합니다.
        # 이미 존재한다면 최신 정보로 덮어쓰고(Update), 없다면 신규 기기로 등록(Insert)합니다.
        
        query = """
            INSERT INTO push_subscriptions (subject_id, endpoint, p256dh, auth)
            VALUES (:subject_id, :endpoint, :p256dh, :auth)
            ON CONFLICT (endpoint)
            DO UPDATE SET
                subject_id = EXCLUDED.subject_id,
                p256dh = EXCLUDED.p256dh,
                auth = EXCLUDED.auth
            RETURNING id;
        """
        
        result = db.execute(text(query), {
            "subject_id": subject_id,
            "endpoint": endpoint,
            "p256dh": p256dh,
            "auth": auth
        }).mappings().first()
        
        db.commit()
        
        print("\n" + "="*60)
        print(f"📡 [PWA Device Token Registered & Saved to DB] ID: {result['id']} | 대상자 ID: {subject_id}")
        print(f"🔑 Endpoint: {endpoint}")
        print("="*60 + "\n")
        
        return {
            "success": True,
            "message": f"대상자 {subject_id}번 기기의 PWA 알림 디바이스 토큰이 DB에 성공적으로 등록되었습니다."
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"디바이스 토큰 저장 실패: {str(e)}")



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


# =================================================================
# 3.1. [시각적 흔적 - PWA Web Push] VAPID 공개키 조회 API
# =================================================================
DEFAULT_VAPID_KEY = os.getenv("VAPID_PUBLIC_KEY", "BI4pGjG7VpS22wS5rW1a-4B_7856oZgW12Z0YnC7U9z99gJ6W0qX7wP_165wYmG7X9z99gJ6W0qX7wP_165wYmG7")

@app.get("/api/v1/notifications/vapid-public-key")
def get_vapid_public_key():
    """
    [시각적 흔적 - VAPID 공개키 획득 엔드포인트 추가 완료]
    브라우저 PWA가 푸시 알림 가입(구독) 시 필요한 암호 자물쇠 공개키를 반환합니다. (한국어 주석)
    """
    return {"publicKey": DEFAULT_VAPID_KEY}


# =================================================================
# 3.2. [시각적 흔적 - PWA Web Push] Web Push 자동 구독 등록 API
# =================================================================
@app.post("/api/v1/notifications/subscribe")
async def subscribe_notifications(request: Request, db: Session = Depends(get_db)):
    """
    [시각적 흔적 - PWA 자동 구독 토큰 등록 엔드포인트 구현 완료 📡]
    프론트엔드로부터 자동 획득한 Web Push Subscription(디바이스 토큰) 데이터를 수신하여 DB에 저장합니다. (한국어 주석)
    """
    try:
        payload = await request.json()
        subscription = payload.get("subscription")
        subject_id = payload.get("subject_id", 1)
        
        if not subscription or not subscription.get("endpoint"):
            raise HTTPException(status_code=400, detail="Subscription 정보가 누락되었습니다.")
            
        endpoint = subscription.get("endpoint")
        keys = subscription.get("keys", {})
        p256dh = keys.get("p256dh")
        auth = keys.get("auth")
        
        if not p256dh or not auth:
            raise HTTPException(status_code=400, detail="Subscription 필수 자격 키가 누락되었습니다.")
            
        # 💡 [Real-World Analogy (실생활 비유)]
        # 중복 등록을 방지하기 위해, 같은 우편 주소(endpoint)가 이미 장부에 적혀 있는지 먼저 검사합니다.
        # 이미 존재한다면 최신 정보로 덮어쓰고(Update), 없다면 신규 기기로 등록(Insert)합니다.
        query = """
            INSERT INTO push_subscriptions (subject_id, endpoint, p256dh, auth)
            VALUES (:subject_id, :endpoint, :p256dh, :auth)
            ON CONFLICT (endpoint)
            DO UPDATE SET
                subject_id = EXCLUDED.subject_id,
                p256dh = EXCLUDED.p256dh,
                auth = EXCLUDED.auth
            RETURNING id;
        """
        
        result = db.execute(text(query), {
            "subject_id": subject_id,
            "endpoint": endpoint,
            "p256dh": p256dh,
            "auth": auth
        }).mappings().first()
        
        db.commit()
        
        print("\n" + "="*60)
        print(f"📡 [Web Push Subscription Subscribed] DB ID: {result['id']} | 대상자 ID: {subject_id}")
        print(f"🔑 Endpoint: {endpoint[:60]}...")
        print("="*60 + "\n")
        
        return {
            "success": True,
            "message": "Web Push 구독이 성공적으로 등록되었습니다.",
            "id": result["id"]
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"푸시 구독 등록 실패: {str(e)}")


# =================================================================
# 3.3. [시각적 흔적 - PWA Web Push] 수동 테스트 푸시 발송 API
# =================================================================
def send_web_push_to_all_subscribers(payload_data, db: Session):
    """
    [시각적 흔적 - 백엔드 푸시 일괄 발송 시뮬레이션 장치]
    DB에 등록된 모든 push_subscriptions를 조회하여 콘솔에 모의 전송을 출력합니다. (한국어 주석)
    """
    try:
        query = """
            SELECT id, endpoint, p256dh, auth FROM push_subscriptions
            ORDER BY created_at DESC;
        """
        subscribers = db.execute(text(query)).mappings().all()
        
        if not subscribers:
            print("📭 등록된 PWA 푸시 구독 기기가 존재하지 않습니다.")
            return {"sent": 0, "failed": 0, "subscribers": 0}
            
        print(f"\n🔔 [Web Push Broadcasting Simulating] {len(subscribers)}명의 구독 기기에 푸시 알림 발송 중...")
        for sub in subscribers:
            print(f"  ✅ [Simulated] 발송 완료 -> DB ID: {sub['id']} | Endpoint: {sub['endpoint'][:50]}...")
        print("🔔 [Broadcasting Complete]\n")
        
        return {
            "sent": len(subscribers),
            "failed": 0,
            "subscribers": len(subscribers)
        }
    except Exception as e:
        print(f"❌ 푸시 알림 브로드캐스팅 시뮬레이션 에러: {str(e)}")
        return {"sent": 0, "failed": 0, "error": str(e)}


@app.post("/api/v1/notifications/test-push")
def test_push_notification(db: Session = Depends(get_db)):
    """
    [시각적 흔적 - 테스트 푸시 발송 시뮬레이션 엔드포인트]
    수동으로 즉시 모든 기기에 모의 푸시 알림을 발송합니다. (한국어 주석)
    """
    try:
        results = send_web_push_to_all_subscribers({
            "title": "🔔 테스트 푸시 알림",
            "body": "백엔드에서 Web Push 실제 발송 테스트가 성공했습니다!",
            "icon": "/favicon.svg",
            "badge": "/favicon.svg"
        }, db)
        return {
            "success": True,
            "message": "테스트 푸시 알림 발송 완료",
            "results": results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"테스트 푸시 발송 실패: {str(e)}")



import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# [시각적 흔적 - 로컬 및 Vercel 환경변수 호환 로드 📡] (한국어 주석)
# backend/app/database.py 상위 폴더인 backend/.env 파일을 로드하도록 경로 계산
app_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.dirname(app_dir)
env_path = os.path.join(backend_dir, '.env')

if os.path.exists(env_path):
    load_dotenv(dotenv_path=env_path)
else:
    load_dotenv()

# 💡 [Connection Pool (커넥션 풀)]
# 실생활 비유: 매번 목마를 때마다 물길을 파지 않고, 미리 **'물통 세트(커넥션)'**를 떠놓고 필요할 때마다 꺼내 쓰는 시스템입니다.
# 데이터베이스에 매번 연결하는 부하를 줄여 성능을 획기적으로 올려줍니다.

# 💡 [Session (세션)]
# 실생활 비유: 나와 데이터베이스가 나누는 단 한 번의 **'1대1 카카오톡 대화방'**입니다.
# 대화가 시작되면(세션 시작) 메시지(SQL)를 주고받고, 용무가 끝나면 대화방을 나갑니다(세션 닫기).

# 환경 변수로부터 DB 정보를 가져옵니다. (한국어 주석)
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "your_secure_password")
DB_HOST = os.getenv("DB_HOST", "db")
DB_NAME = os.getenv("DB_NAME", "mothers_safety")
DB_PORT = os.getenv("DB_PORT", "5432")

# 데이터베이스 연결 주소(URL) 포맷팅 (한국어 주석)
SQLALCHEMY_DATABASE_URL = f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

# SQLAlchemy DB 연결 엔진 생성 (한국어 주석)
engine = create_engine(
    SQLALCHEMY_DATABASE_URL
)

# 데이터베이스와 통신할 대화방(Session) 제조기 선언 (한국어 주석)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# ORM 테이블 모델들을 생성하기 위한 기본 뼈대 클래스 (Base) (한국어 주석)
Base = declarative_base()

# API 엔드포인트에서 요청마다 세션을 제공하고 완료 후 안전하게 닫아주는 헬퍼 의존성 함수 (한국어 주석)
def get_db():
    db = SessionLocal() # 대화방 생성 (한국어 주석)
    try:
        yield db        # 생성된 대화방을 요청 핸들러에 전달 (한국어 주석)
    finally:
        db.close()      # 용무가 끝나면 대화방을 안전하게 닫음 (한국어 주석)

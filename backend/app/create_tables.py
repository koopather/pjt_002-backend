import sys

# [시각적 흔적 - 원격 DB 테이블 자동 생성을 위한 임시 스크립트 📡]
try:
    # database.py 임포트 시 내부적으로 load_dotenv 가 구동됩니다. (한국어 주석)
    from database import engine, Base
    import models
except ImportError:
    try:
        from app.database import engine, Base
        import app.models as models
    except ImportError:
        from backend.app.database import engine, Base
        import backend.app.models as models

print("Creating tables in Database...")
try:
    Base.metadata.create_all(bind=engine)
    print("Successfully created push_subscriptions table (if not exists)!")
except Exception as e:
    print(f"Error occurred while creating tables: {e}")
    sys.exit(1)

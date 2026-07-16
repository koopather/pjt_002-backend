from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Date, ForeignKey, func
from sqlalchemy.orm import relationship
from .database import Base

# 💡 [ORM Model (모델)]
# 실생활 비유: 데이터베이스라는 밀가루 반죽에서 빵을 찍어내는 **'모양 틀'**입니다. 
# 파이썬에서 이 클래스로 객체를 만들면, 데이터베이스 테이블에 딱 맞는 레코드(줄)가 자동으로 구워져 나옵니다.

# 💡 [Foreign Key (외래키/외래쇠고리)]
# 실생활 비유: 옆 아파트와 우리 아파트를 통과할 수 있게 끈으로 연결해둔 **'통행증 연결 고리'**입니다.
# 어떤 로그 데이터가 '어떤 특정 부모님'의 것인지 매핑하는 구조를 형성해 줍니다.


class MonitoredSubject(Base):
    """보호 대상자 (부모님) 테이블 모델 (한국어 주석)"""
    __tablename__ = "monitored_subjects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), nullable=False)
    guardian_phone = Column(String(20), nullable=False)
    profile_image_url = Column(String(500), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    address = Column(String(200), nullable=True)
    medical_conditions = Column(String(200), nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())

    # 1:1 및 1:N 릴레이션 정의 (한국어 주석)
    safety_status = relationship("SafetyStatus", back_populates="subject", uselist=False)
    activity_logs = relationship("ActivityLog", back_populates="subject")
    devices = relationship("Device", back_populates="subject")
    notifications = relationship("EmergencyNotification", back_populates="subject")
    weekly_reports = relationship("WeeklyReport", back_populates="subject")
    # [시각적 흔적 - PWA 알림 수신 토큰 관계 설정 📡] (한국어 주석)
    push_subscriptions = relationship("PushSubscriptionModel", back_populates="subject")


class SafetyStatus(Base):
    """실시간 안전 상태 테이블 모델 (한국어 주석)"""
    __tablename__ = "safety_statuses"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("monitored_subjects.id", ondelete="CASCADE"), unique=True)
    status = Column(String(10), nullable=False, default="SAFE")
    last_active_location = Column(String(50), nullable=True)
    last_detected_at = Column(DateTime, nullable=False, server_default=func.now())

    subject = relationship("MonitoredSubject", back_populates="safety_status")


class ActivityLog(Base):
    """오늘 하루 활동 로그 테이블 모델 (한국어 주석)"""
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("monitored_subjects.id", ondelete="CASCADE"))
    room = Column(String(50), nullable=False)
    icon = Column(String(20), nullable=True)
    detected_at = Column(DateTime, nullable=False, server_default=func.now())

    subject = relationship("MonitoredSubject", back_populates="activity_logs")


class Device(Base):
    """WiFi 공유기 및 CSI 센서 장비 목록 테이블 모델 (한국어 주석)"""
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("monitored_subjects.id", ondelete="CASCADE"))
    type = Column(String(20), nullable=False)
    name = Column(String(100), nullable=False)
    status = Column(String(20), nullable=False)
    power_source = Column(String(20), nullable=True)
    battery_level = Column(Integer, nullable=True)
    icon = Column(String(20), nullable=True)

    subject = relationship("MonitoredSubject", back_populates="devices")
    sensor_events = relationship("SensorEvent", back_populates="device")


class SensorEvent(Base):
    """센서 원시 감지 데이터 테이블 모델 (한국어 주석)"""
    __tablename__ = "sensor_events"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(Integer, ForeignKey("devices.id", ondelete="CASCADE"))
    detected_status = Column(String(10), nullable=False)
    location = Column(String(50), nullable=False)
    created_at = Column(DateTime, nullable=False, server_default=func.now())

    device = relationship("Device", back_populates="sensor_events")


class EmergencyNotification(Base):
    """긴급 알림 전송 내역 테이블 모델 (한국어 주석)"""
    __tablename__ = "emergency_notifications"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("monitored_subjects.id", ondelete="CASCADE"))
    receiver_number = Column(String(20), nullable=False)
    notification_type = Column(String(10), nullable=False)
    message_body = Column(Text, nullable=False)
    status = Column(String(20), nullable=False)
    service_id = Column(String(100), nullable=True)
    sent_at = Column(DateTime, nullable=False, server_default=func.now())

    subject = relationship("MonitoredSubject", back_populates="notifications")


class WeeklyReport(Base):
    """주간 분석 리포트 테이블 모델 (한국어 주석)"""
    __tablename__ = "weekly_reports"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("monitored_subjects.id", ondelete="CASCADE"))
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    average_sleep_minutes = Column(Integer, nullable=False)
    sleep_evaluation = Column(Text, nullable=True)
    average_toilet_frequency = Column(Integer, nullable=False)
    toilet_evaluation = Column(Text, nullable=True)
    activity_level_status = Column(String(20), nullable=False)
    recommendation_text = Column(Text, nullable=True)
    activity_graph_url = Column(String(500), nullable=True)
    activity_summary = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())

    subject = relationship("MonitoredSubject", back_populates="weekly_reports")


# [시각적 흔적 - PWA 알림 구독을 위한 테이블 ORM 모델 📡]
class PushSubscriptionModel(Base):
    """PWA 푸시 알림 구독 정보 테이블 ORM 모델 (한국어 주석)"""
    __tablename__ = "push_subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("monitored_subjects.id", ondelete="CASCADE"))
    endpoint = Column(Text, nullable=False, unique=True) # 중복 방지를 위한 유니크 제약 (한국어 주석)
    p256dh = Column(String(250), nullable=False)
    auth = Column(String(100), nullable=False)
    created_at = Column(DateTime, nullable=False, server_default=func.now())

    # [시각적 흔적 - 대상자 매핑 역방향 릴레이션 정의 📡] (한국어 주석)
    subject = relationship("MonitoredSubject", back_populates="push_subscriptions")

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date

# 💡 [Pydantic Schema (스키마)]
# 실생활 비유: 물건을 보낼 때 사용하는 **'택배 박스 규격서'**와 같습니다.
# 이 박스에는 가로 몇 cm(데이터 타입), 세로 몇 cm(필드명)인 물건만 담아 보낼 수 있다고 미리 규격화해 둠으로써 배송 사고(데이터 유실이나 타입 에러)를 철저히 예방합니다.


class SafetyStatusResponse(BaseModel):
    """실시간 안전 상태 조회 응답 스키마 (한국어 주석)"""
    name: str # 대상 부모님 이름 (한국어 주석)
    status: str
    location: Optional[str] = None
    minutesAgo: int
    profileImageUrl: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    medicalConditions: Optional[str] = None

    class Config:
        from_attributes = True


class FallDetectionRequest(BaseModel):
    """낙상 모의 감지 설정 요청 스키마 (한국어 주석)"""
    isFallen: bool


class FallDetectionData(BaseModel):
    status: str
    location: str
    minutesAgo: int


class FallDetectionResponse(BaseModel):
    """낙상 모의 감지 설정 응답 스키마 (한국어 주석)"""
    success: bool
    message: str
    data: FallDetectionData


class ActivityLogResponse(BaseModel):
    """오늘 하루 활동 로그 응답 스키마 (한국어 주석)"""
    id: int
    room: str
    time: str # HH:MM AM/PM 형식으로 포맷팅해 반환할 예정
    icon: Optional[str] = None

    class Config:
        from_attributes = True


class DeviceResponse(BaseModel):
    """기기 정보 응답 스키마 (한국어 주석)"""
    id: int
    type: str
    name: str
    status: str
    power: Optional[str] = None # power_source 매핑
    battery: Optional[int] = None # battery_level 매핑
    icon: Optional[str] = None

    class Config:
        from_attributes = True


class DeviceCreateRequest(BaseModel):
    """신규 기기 등록 요청 스키마 (한국어 주석)"""
    name: str
    type: str # Router 또는 Sensor


# 주간 리포트 서브 스키마 (한국어 주석)
class SleepAnalysis(BaseModel):
    averageSleepMinutes: int
    evaluation: Optional[str] = None


class ToiletUsage(BaseModel):
    averageDailyFrequency: int
    evaluation: Optional[str] = None


class WeeklyReportResponse(BaseModel):
    """주간 활동 리포트 응답 스키마 (한국어 주석)"""
    startDate: str
    endDate: str
    sleepAnalysis: SleepAnalysis
    toiletUsage: ToiletUsage
    activityLevelStatus: str
    recommendationText: Optional[str] = None
    activityGraphUrl: Optional[str] = None
    activitySummary: Optional[str] = None

    class Config:
        from_attributes = True


class SensorEventRequest(BaseModel):
    """센서 데이터 감지 수신 요청 스키마 (한국어 주석)"""
    sensorId: str
    detectedStatus: str # SAFE 또는 DANGER
    location: str


class SensorEventData(BaseModel):
    eventId: int
    timestamp: datetime


class SensorEventResponse(BaseModel):
    """센서 데이터 감지 수신 응답 스키마 (한국어 주석)"""
    success: bool
    message: str
    data: SensorEventData


class SMSRequest(BaseModel):
    """보호자 긴급 SMS 발송 요청 스키마 (한국어 주석)"""
    receiver: str
    message: str


class SMSResponse(BaseModel):
    """보호자 긴급 SMS 발송 응답 스키마 (한국어 주석)"""
    success: bool
    message: str
    smsServiceId: str


class CallRequest(BaseModel):
    """보호자 긴급 음성 전화 발신 요청 스키마 (한국어 주석)"""
    receiver: str


class CallResponse(BaseModel):
    """보호자 긴급 음성 전화 발신 응답 스키마 (한국어 주석)"""
    success: bool
    message: str
    callServiceId: str


# ==========================================
# [추가] 수집기(Collector) 연동 스키마 (한국어 주석)
# ==========================================

class SubcarrierStats(BaseModel):
    """CSI 서브캐리어 전파 주파수 및 통계량 검증 (한국어 주석)"""
    totalSubcarriers: int
    variance: float
    fftPeakHz: float
    rawAmplitude: List[float]


class CollectorRawDataRequest(BaseModel):
    """수집기 원시 전파 데이터 수신 요청 스키마 (한국어 주석)"""
    sensorId: str
    location: str
    collectedAt: datetime
    scanIntervalMs: int
    subcarriers: SubcarrierStats


class CollectorRawDataResponse(BaseModel):
    """수집기 원시 전파 데이터 수신 응답 스키마 (한국어 주석)"""
    success: bool
    message: str
    loggedAt: datetime


# ==========================================
# [시각적 흔적 - PWA 푸시 알림 디바이스 토큰 관련 스키마 추가 📡] (한국어 주석)
# ==========================================

class PushSubscriptionKeys(BaseModel):
    """Web Push 암호화 키 정보 규격 (p256dh, auth) (한국어 주석)"""
    p256dh: str
    auth: str


class PushSubscriptionInfo(BaseModel):
    """Web Push Subscription 정보 규격 (endpoint, keys) (한국어 주석)"""
    endpoint: str
    keys: PushSubscriptionKeys


class PushSubscriptionRequest(BaseModel):
    """디바이스 토큰 등록 요청 바디 스키마 (한국어 주석)"""
    subscription: PushSubscriptionInfo


class PushSubscriptionResponse(BaseModel):
    """디바이스 토큰 등록 결과 응답 스키마 (한국어 주석)"""
    success: bool
    message: str



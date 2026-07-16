import React, { useState } from 'react';
import { Wifi, Radio, Cpu, Plus } from 'lucide-react';

// [시각적 흔적 - 기기 아이콘 동적 매핑 🗺️]
// 데이터베이스(JSON)의 icon 이름에 따라 Lucide React 컴포넌트를 짝지어줍니다.
const iconMap = {
  wifi: Wifi,
  radio: Radio,
  cpu: Cpu
};

// [시각적 흔적 - IoT 디바이스 관리 카드 리스트 컴포넌트 💻]
// Props: 부모(ProfileScreen)로부터 기기 목록 'devices'와 등록 콜백 함수 'onAddDevice'를 받습니다.
export default function DeviceList({ devices, onAddDevice }) {
  const [showModal, setShowModal] = useState(false); // 기기 등록 모달 제어용 상태
  const [newDeviceName, setNewDeviceName] = useState(''); // 신규 기기 이름
  const [newDeviceType, setNewDeviceType] = useState('Sensor'); // 신규 기기 타입 (기본 센서)

  // 기기 등록 제출 처리 핸들러
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newDeviceName.trim()) {
      alert("⚠️ 기기 이름을 입력해 주세요.");
      return;
    }
    
    // 부모 컴포넌트에 데이터 전송
    onAddDevice({
      name: newDeviceName,
      type: newDeviceType
    });

    // 폼 초기화 및 모달 닫기
    setNewDeviceName('');
    setNewDeviceType('Sensor');
    setShowModal(false);
  };

  return (
    <section className="relative">
      {/* 장비 목록 헤더 */}
      <h3 className="text-ink text-[16px] font-semibold mb-3 px-1 flex items-center gap-2">
        <Cpu className="w-4 h-4" />
        Device Management
      </h3>

      {/* 디바이스 리스트 감싸는 쉘 */}
      <div className="bg-surface rounded-md shadow-sm overflow-hidden border border-gray-100">
        <ul className="flex flex-col">
          {devices.map((device) => {
            const isConnected = device.status === "Connected";
            const statusColor = isConnected ? "text-safe" : "text-alert";
            const statusBg = isConnected ? "bg-safe/10" : "bg-red-100";
            
            // 배터리 전원 정보 형식 분기
            const powerInfo = device.battery !== undefined 
              ? `배터리 잔량: ${device.battery}%` 
              : `전원: ${device.power}`;

            // 배터리가 20% 이하로 남으면 경고 스타일 적용
            const batteryAlert = (device.battery !== undefined && device.battery <= 20) 
              ? "text-alert font-bold" 
              : "text-mute";

            // 동적 아이콘 매칭 (없을 경우 기본 Cpu 아이콘으로 폴백)
            const DeviceIcon = iconMap[device.icon] || Cpu;

            return (
              <li 
                key={device.id} 
                className="flex items-center justify-between p-4 border-b border-canvas last:border-0"
              >
                <div className="flex items-center gap-4">
                  {/* 기기별 고유 아이콘 뱃지 */}
                  <div className={`w-10 h-10 ${statusBg} rounded-full flex items-center justify-center shrink-0`}>
                    <DeviceIcon className={`w-5 h-5 ${statusColor}`} />
                  </div>
                  
                  {/* 디바이스 상세 텍스트 */}
                  <div>
                    <p className="text-ink text-[16px] font-medium mb-0.5">{device.name}</p>
                    <p className={`text-[12px] ${batteryAlert}`}>{powerInfo}</p>
                  </div>
                </div>

                {/* 연결 상태 정보 */}
                <div className="text-right">
                  <span className={`text-[12px] font-bold tracking-wide ${statusColor}`}>
                    {device.status}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* [시각적 흔적 - 새 기기 연동 버튼 🔌] */}
      <button 
        onClick={() => setShowModal(true)}
        className="w-full mt-4 h-[48px] border-2 border-dashed border-gray-300 rounded-md text-mute font-semibold flex items-center justify-center gap-2 hover:border-primary hover:text-primary active:scale-95 transition-all bg-surface/50 hover:bg-surface"
      >
        <Plus className="w-4 h-4" />
        새로운 안심 기기 연동하기
      </button>

      {/* [시각적 흔적 - 기기 연동 등록 모달 다이얼로그 🖼️] */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-surface rounded-md p-6 max-w-[340px] w-full shadow-2xl relative border border-gray-100 animate-fade-in">
            <h4 className="text-ink text-[18px] font-bold mb-4">새 스마트 기기 연동</h4>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 기기 종류 선택 라디오 그룹 */}
              <div>
                <label className="text-ink text-[12px] font-semibold block mb-1.5">기기 종류</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 text-sm text-ink cursor-pointer">
                    <input 
                      type="radio" 
                      name="deviceType" 
                      value="Sensor"
                      checked={newDeviceType === 'Sensor'}
                      onChange={() => setNewDeviceType('Sensor')}
                      className="accent-primary"
                    />
                    CSI 센서
                  </label>
                  <label className="flex items-center gap-1.5 text-sm text-ink cursor-pointer">
                    <input 
                      type="radio" 
                      name="deviceType" 
                      value="Router"
                      checked={newDeviceType === 'Router'}
                      onChange={() => setNewDeviceType('Router')}
                      className="accent-primary"
                    />
                    WiFi 공유기
                  </label>
                </div>
              </div>

              {/* 기기 명칭 입력 텍스트 인풋 */}
              <div>
                <label className="text-ink text-[12px] font-semibold block mb-1">기기 이름</label>
                <input 
                  type="text" 
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  placeholder="예: 안방 CSI 파형 센서"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-ink focus:outline-none focus:border-primary"
                />
              </div>

              {/* 모달 제어 하단 액션 버튼 그룹 */}
              <div className="flex gap-2.5 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 h-[40px] border border-mute rounded-full text-mute text-sm font-medium hover:bg-gray-100 transition-colors"
                >
                  취소
                </button>
                <button 
                  type="submit"
                  className="flex-1 h-[40px] bg-primary text-white rounded-full text-sm font-bold hover:opacity-90 active:scale-95 transition-transform"
                >
                  연동하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}


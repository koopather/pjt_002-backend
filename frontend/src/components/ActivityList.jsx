import React from 'react';
import { ChevronRight } from 'lucide-react';

// [시각적 흔적 - 활동 내역 목록 리조각 컴포넌트 📜]
// Props: 부모(StatusCard)로부터 일일 활동 로그가 담긴 배열 'logs'를 건네받아 맵(map) 함수를 통해 순회합니다.
export default function ActivityList({ logs }) {
  return (
    <div>
      <h3 className="text-ink text-[16px] font-semibold mb-3">Today's Activity</h3>
      <ul className="flex flex-col">
        {logs.map((log) => (
          // [개념 비유 설명 📝]
          // key: 리액트가 리스트 내의 각 항목을 구별할 수 있게 붙이는 '이름표'입니다.
          // 이름표가 있어야 데이터가 바뀔 때 어떤 항목이 변했는지 빠르고 정확하게 찾아내어 화면을 바꿀 수 있습니다.
          <li key={log.id} className="flex items-center gap-4 py-3 border-b border-canvas last:border-0">
            {/* 활동 위치 아이콘 박스 */}
            <div className="w-10 h-10 bg-canvas rounded-full flex items-center justify-center text-[18px] shrink-0">
              {log.icon}
            </div>
            
            {/* 위치 및 시간 정보 */}
            <div className="flex-1">
              <p className="text-ink text-[16px] font-medium">{log.room}</p>
              <p className="text-mute text-[12px]">{log.time}</p>
            </div>
            
            {/* 상세이동 화살표 아이콘 */}
            <ChevronRight className="text-mute w-4 h-4" />
          </li>
        ))}
      </ul>
    </div>
  );
}

# TECHSTACK (기술 스택 정의서)

## 1. 프론트엔드 (Frontend)
* **기술:** React [cite: 4]


## 3. AI 데이터 처리 (AI Data Processing)
* **기술:** Python (FastAPI) + PyTorch[cite: 4]
* **선정 이유:** 수집된 WiFi CSI 시계열 데이터를 실시간으로 AI 추론하여 낙상 여부를 판별하고, 그 결과를 즉시 백엔드로 쏘아주기에 가장 가볍고 적합한 구성입니다[cite: 4].

## 4. 인프라 및 배포 (Infrastructure & Deployment)
* **기술:** AWS / Vercel[cite: 4]
* **선정 이유:** AI 모델 서빙(AWS) 및 프론트엔드/백엔드 관리를 분리하여, 클릭 몇 번으로 서비스를 배포하고 안정적으로 운영하기 위함입니다[cite: 4].
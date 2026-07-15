# 1. 파이썬 3.10 버전의 경량화된(slim) 공식 이미지를 기반으로 설정합니다. (한국어 주석)
FROM python:3.10-slim

# 2. 컨테이너 내부의 기본 작업 디렉토리를 /workspace로 선언합니다. (한국어 주석)
WORKDIR /workspace

# 3. 호스트의 requirements.txt 파일을 컨테이너 내부로 복사합니다. (한국어 주석)
COPY requirements.txt .

# 4. pip 명령을 이용하여 정의된 파이썬 라이브러리들을 설치합니다. (한국어 주석)
RUN pip install --no-cache-dir -r requirements.txt

# 5. 현재 디렉토리의 모든 백엔드 서버 소스 코드를 복사해 넣습니다. (한국어 주석)
COPY . .

# 6. 외부 컨테이너 연결용으로 8000 포트를 개방합니다. (한국어 주석)
EXPOSE 8000

# 7. Uvicorn 웹 서버 엔진을 기동하여 app/main.py 안의 app 인스턴스를 실행시킵니다. (한국어 주석)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

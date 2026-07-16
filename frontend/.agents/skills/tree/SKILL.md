---
name: tree
description: 현재 프로젝트의 폴더 및 파일 구조를 트리(Tree) 형태로 출력합니다. "tree 스킬써서 보고해줘" 또는 "프로젝트 구조 보여줘" 같은 요청에 사용합니다.
---

# Tree Directory Skill

## 목적
프로젝트의 전체 폴더/파일 구조를 시각적으로 트리 형태로 출력하여
현재 상태를 빠르게 파악할 수 있게 합니다.

## 사용법
아래 스크립트를 실행하면 프로젝트 루트부터 트리가 출력됩니다.

```powershell
# scripts/tree.ps1 실행
.\scripts\tree.ps1 -Path "." -Depth 4
```

## 출력 예시
```
pjt_001/
├── .agents/
│   ├── memory/
│   │   ├── core.md
│   │   └── STRUCTURE.md
│   ├── rules/
│   ├── skills/
│   │   └── tree/
│   └── workflows/
├── docs/
├── src/
└── package.json
```

## 보고 형식
트리 출력 후 다음 형식으로 요약합니다:
1. 주요 폴더 역할 한 줄 설명
2. 최근 변경사항 언급
3. 다음 단계 제안

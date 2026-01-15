# 할일 관리 앱 (Todo App)

Firebase Realtime Database를 사용한 할일 관리 웹 애플리케이션입니다.

## 기능

- ✅ 할일 추가
- ✏️ 할일 수정
- 🗑️ 할일 삭제
- ☑️ 완료 상태 토글
- 🔍 필터링 (전체/진행중/완료)
- 📊 통계 표시
- 🔄 실시간 동기화

## 기술 스택

- HTML5
- CSS3
- JavaScript (ES6+)
- Firebase Realtime Database

## 사용 방법

1. Firebase 콘솔에서 Realtime Database를 생성하고 보안 규칙을 설정하세요.
2. `index.html` 파일을 브라우저에서 열어 사용하세요.

## Firebase 설정

Firebase Realtime Database 보안 규칙 (테스트용):

```json
{
  "rules": {
    "todos": {
      ".read": true,
      ".write": true
    }
  }
}
```

## 파일 구조

```
todo/
├── index.html      # 메인 HTML 파일
├── style.css      # 스타일시트
├── script.js      # JavaScript 로직
└── README.md      # 프로젝트 설명서
```

## 라이선스

MIT License

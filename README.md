# Next Pay

근무일을 캘린더에서 선택하면 예상 페이를 계산해 주는 Expo(React Native) 앱입니다.

## 실행

```bash
npm install
npm start
```

Android 실기기(USB 디버깅, `adb devices`에 표시):

```bash
npm run android:device
```

Android 네이티브 폴더만 생성:

```bash
npm run prebuild:android
```

## Expo Updates (EAS)

1. [Expo](https://expo.dev)에서 프로젝트 생성 후 `eas init`
2. `app.json`의 `extra.eas.projectId`와 `updates.url`에 프로젝트 ID 반영
3. 빌드: `eas build --platform android --profile production`
4. OTA 업데이트: `eas update --branch production --message "설명"`

## 구조

- `src/` — 화면, 컴포넌트, 설정/근무일 상태
- `assets/` — 앱 아이콘, 스플래시
- `android/` — `expo prebuild` 후 생성 (수동 placeholder 포함)
- `dist/` — 빌드 산출물용

## 기능

- **날짜별 / 범위** 선택 (토·일 기본 비근무, 설정에서 변경 가능)
- **시급** 및 **일일 기본 근무 시간** (날짜별 시간 개별 수정 가능)
- 선택 데이터는 기기에 로컬 저장
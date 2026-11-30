# LOVE PORTAL

> Private Relationship Management System
> 개발자 박세은이 노무사 전진을 위해 만든 단 한 명의 회원 전용 연애 관리 포탈입니다.

사내 포탈, SaaS 관리 콘솔, HR 시스템을 패러디한 정적 웹사이트입니다. 겉보기에는 진지한 업무 시스템이지만, 내용을 읽어 보면 장난스러운 문구로 채워져 있습니다.
빌드 도구, 백엔드, 데이터베이스, 유료 API가 필요 없고 GitHub Pages에 그대로 올리면 됩니다.

---

## 주요 기능

| 메뉴 | 내용 |
|---|---|
| **로그인** | 지정 남자친구 전용 간편 로그인과 사용자 인증·애정도 검증 애니메이션. 비밀번호를 받지 않는 연출용 화면입니다. |
| **대시보드** | 서비스 상태, 애정도, 등록 회원 1/1 등 KPI 8종, 애정도 상승 추이 차트(7일/30일/전체), 30일 가동률, 시스템 공지사항, 최근 활동 로그 |
| **연애 협약서** | 제1조~제7조 협약서, 터치 서명 패드, 체결 애니메이션, 체결 완료 증명서(인쇄/PDF 저장) |
| **복리후생 센터** | 쿠폰 7종(이용 조건·잔여 수량), 사용 확인 모달, 발급번호와 바코드가 있는 사용 완료 화면, 사용 내역 |
| **SR · 고객지원** | 요청 유형 5종과 우선순위 3단계, SR 번호 자동 생성, 담당자(박세은) 자동 배정, 유형별 예상 처리 시간 문구, 상태 추적 |
| **릴리즈 노트** | v1.0.0 Initial Release, Known Issues(Won't fix), 커밋 목록, 로드맵 |

### 이스터에그

- **로고 5번 연속 터치** → 개발자 모드 활성화. 숨겨진 시스템 로그(`boyfriend.isCute() → true`)와 명령어 콘솔이 열립니다. 콘솔에 `help`를 입력해 보세요.
- **애정도 카드 반복 터치** → `ERR_AFFECTION_OVERFLOW` 같은 측정 한도 초과 메시지
- **복지 쿠폰을 60초 안에 4번 이상 사용하려고 하면** → "담당자 협의가 필요합니다" 안내와 협의 요청 SR 자동 작성
- **'보고 싶어요' SR 철회 시도** → 철회 불가
- **애정 알림 끄기** → 끌 수 없음 (협약서 제4조)
- 개발자 모드에서는 SR을 **담당자 권한으로 처리 완료**할 수 있습니다.

---

## 실행 방법

### 1. 바로 열기

`index.html`을 더블클릭해서 브라우저로 열면 됩니다. ES 모듈을 쓰지 않아서 `file://` 경로에서도 동작합니다.

### 2. 로컬 서버로 열기 (권장)

아이폰 등 다른 기기에서 테스트하려면 로컬 서버를 쓰는 것이 편합니다.

```bash
# Node.js가 있다면
npx serve .

# 또는 Python이 있다면
python -m http.server 8000
```

그다음 `http://localhost:8000`(또는 표시된 주소)으로 접속합니다.

---

## GitHub Pages 배포

1. GitHub에서 새 저장소를 만듭니다. (예: `love-portal`)
   - 남자친구만 볼 페이지라면 **Private 저장소 + Pages**는 유료 플랜이 필요합니다. 무료 플랜에서는 저장소가 Public이어야 Pages를 쓸 수 있으니, 저장소 이름을 눈에 띄지 않게 정하는 것을 추천합니다.
2. 이 폴더의 파일을 저장소 루트에 올립니다.

   ```bash
   git init
   git add .
   git commit -m "LOVE PORTAL v1.0.0"
   git branch -M main
   git remote add origin https://github.com/<계정>/<저장소>.git
   git push -u origin main
   ```

3. 저장소에서 **Settings → Pages**로 이동합니다.
4. **Build and deployment → Source**를 `Deploy from a branch`로 선택하고, Branch를 `main` / `/ (root)`로 지정한 뒤 **Save**를 누릅니다.
5. 1~2분 뒤 `https://<계정>.github.io/<저장소>/`에서 확인할 수 있습니다.

> `.nojekyll` 파일이 들어 있어서 Jekyll 처리 없이 그대로 배포됩니다.
> 페이지에 `noindex` 메타 태그가 있어 검색엔진 노출을 최소화합니다.

### 아이폰에서 앱처럼 쓰기

Safari에서 사이트를 연 뒤 **공유 → 홈 화면에 추가**를 누르면 앱 아이콘처럼 사용할 수 있습니다.

---

## 문구 수정하기

화면에 보이는 거의 모든 문구는 **`assets/js/content.js`** 한 파일에 모여 있습니다.

| 바꾸고 싶은 것 | 위치 |
|---|---|
| 이름, 직업 | `people` |
| 로그인 화면 문구, 인증 단계 | `login` |
| KPI 카드, 공지사항, 활동 로그, 차트 메모 | `dashboard` |
| 협약서 조항 | `agreement.articles` |
| 쿠폰 종류, 수량, 이용 조건 | `benefits.coupons` |
| 과다 사용 감지 기준 (60초 / 3회) | `benefits.overuse` |
| SR 유형, 예상 처리 시간, 담당자 회신 | `support` |
| 릴리즈 노트, 커밋, 로드맵 | `releases`, `roadmap` |
| 개발자 모드 로그 | `devLogs` |

따옴표 안의 글자만 바꾸면 됩니다. 줄바꿈은 `\n`으로 씁니다. 수정한 뒤 브라우저를 새로고침하면 바로 반영됩니다.

---

## 데이터 저장과 초기화

- 서명 이미지, 쿠폰 사용 내역, SR 내역, 활동 로그, 로그인 상태는 브라우저 **localStorage**(`loveportal.v1` 키)에 저장됩니다.
- 새로고침해도 상태가 유지되며, 서버로는 아무것도 전송하지 않습니다.
- 개인정보를 입력받지 않으며, 데이터는 그 기기의 브라우저에만 남습니다.

**초기화 방법 (테스트용)**

1. 우측 상단 아바타 → **데이터 초기화**
2. 개발자 모드(로고 5번 터치) → **테스트 도구**에서 항목별 또는 전체 초기화
3. 주소 뒤에 `?reset`을 붙여 접속: `https://<계정>.github.io/<저장소>/?reset`

> 💡 남자친구에게 보여주기 전에 `?reset`으로 한 번 접속해서 깨끗한 상태로 만들어 두세요.

---

## 폴더 구조

```
love-portal/
├── index.html              # 진입점
├── .nojekyll               # GitHub Pages용
├── README.md
└── assets/
    ├── favicon.svg
    ├── css/
    │   └── style.css       # 디자인 시스템 (색상 토큰, 컴포넌트, 반응형)
    └── js/
        ├── content.js      # ★ 모든 문구 / 데이터
        ├── icons.js        # 아이콘 세트 (Lucide 스타일 SVG)
        ├── core.js         # 상태 저장소, 모달, 토스트, 유틸
        ├── app.js          # 레이아웃, 라우터, 계정/알림, 이스터에그
        └── pages/
            ├── login.js
            ├── dashboard.js
            ├── agreement.js
            ├── benefits.js
            ├── support.js
            ├── releases.js
            └── developer.js
```

## 기술 메모

- 순수 HTML / CSS / JavaScript를 쓰고 프레임워크와 빌드 과정은 없습니다.
- 해시 라우팅(`#/dashboard`)을 써서 GitHub Pages에서 새로고침해도 404가 나지 않습니다.
- 폰트는 Pretendard(jsDelivr CDN)이며, 불러오지 못하면 시스템 한글 폰트로 대체됩니다.
- 데스크톱에서는 사이드바, 860px 이하에서는 하단 탭 바를 쓰고, 모달은 모바일에서 바텀시트로 바뀝니다.
- iOS Safari 대응: safe-area 여백, `100dvh`, 입력창 16px(자동 확대 방지), 서명 패드 스크롤 방지를 적용했습니다.
- `prefers-reduced-motion` 설정을 존중합니다.

---

※ 본 서비스와 협약서, 증명서는 재미를 위해 만든 것으로 법적 효력이 없습니다.
© 2026 LOVE PORTAL · Built by 박세은 for 전진

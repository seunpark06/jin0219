/* =========================================================================
 * LOVE PORTAL — 콘텐츠 / 문구 설정 파일
 * -------------------------------------------------------------------------
 * 화면에 보이는 거의 모든 문구는 이 파일에서 수정할 수 있습니다.
 * 코드를 몰라도 따옴표 안의 글자만 바꾸면 됩니다.
 * (HTML 태그는 쓰지 마세요. 줄바꿈은 \n 을 사용합니다.)
 * ========================================================================= */
window.LP_CONTENT = {
  /* ---------------------------------------------------------------- 기본 */
  people: {
    boyfriend: '전진',          // 회원 (지정 남자친구)
    boyfriendTitle: '지정 남자친구',
    boyfriendJob: '노무사',
    girlfriend: '박세은',       // 운영자 / 담당자
    girlfriendTitle: '서비스 운영자 · 담당자',
    girlfriendJob: '개발자',
  },

  service: {
    name: 'LOVE PORTAL',
    subtitle: 'Private Relationship Management System',
    version: 'v1.0.0',
    memberNo: '0001',
    tier: 'VVIP',
    tierDesc: 'Very Very Important Person',
  },

  /* -------------------------------------------------------------- 로그인 */
  login: {
    heroTitle: '단 한 명의 회원을 위한\n관계 관리 시스템',
    heroDesc: '애정도 모니터링, 협약 관리, 복리후생, 서비스 요청까지.\n하나의 포탈에서 안전하게 관리하세요.',
    heroStats: [
      { label: '서비스 가용성', value: '99.99%' },
      { label: '등록 회원', value: '1 / 1' },
      { label: '평균 애정도', value: '100%' },
    ],
    memberTypeLabel: '회원 유형',
    memberType: '지정 남자친구',
    memberTypeHint: '선택 가능한 회원 유형이 1개뿐입니다.',
    memberLabel: '회원',
    loginButton: '남자친구 전용 간편 로그인',
    links: {
      otherAccount: { label: '다른 계정으로 로그인', toast: '등록된 다른 계정이 없습니다. (1/1)' },
      signup: { label: '회원가입', toast: '신규 회원 모집이 영구 마감되었습니다.' },
      findPw: { label: '비밀번호 찾기', toast: '비밀번호가 없는 서비스입니다. 얼굴이 곧 인증서입니다.' },
    },
    steps: [
      { label: '회원 유형 확인', result: '지정 남자친구' },
      { label: '회원 식별', result: '전진 님 · 회원번호 0001' },
      { label: '애정도 검증', result: '100% · 기준치 충족', gauge: true },
      { label: '중복 회원 검사', result: '0건 · 단일 회원 확인' },
    ],
    successTitle: '인증 완료',
    successMessage: '유일한 등록 회원임을 확인했습니다.',
    successSub: '포탈로 이동합니다…',
    disclaimer: '재미를 위한 연출 화면입니다. 실제 인증 정보를 수집하거나 서버로 전송하지 않습니다.',
  },

  /* ---------------------------------------------------------- 대시보드 */
  dashboard: {
    greetingSub: '오늘도 모든 서비스가 정상 운영 중입니다.',
    statusBanner: { title: '정상 운영 중', desc: 'All systems operational · 마지막 점검 방금 전' },
    kpis: [
      { id: 'status', label: '서비스 상태', value: '정상 운영 중', sub: '모든 기능 정상', icon: 'activity', tone: 'good', tap: '전 구간 정상. 운영자 컨디션도 좋음.' },
      { id: 'affection', label: '애정도', value: '100%', sub: '측정 상한 도달', icon: 'heart', tone: 'accent' },
      { id: 'members', label: '등록 회원', value: '1 / 1', sub: '정원 충족', icon: 'user', tap: '정원 1명, 현원 1명. 증원 계획 없음.' },
      { id: 'recruit', label: '신규 회원 모집', value: '영구 마감', sub: '재오픈 계획 없음', icon: 'lock', tap: '모집 공고는 영구 비공개 처리되었습니다.' },
      { id: 'contract', label: '계약 상태', value: '정상 유지', sub: '', icon: 'fileText', tone: 'good' },
      { id: 'uptime', label: '서비스 가용성', value: '99.99%', sub: '0.01%는 잠든 시간', icon: 'server', tap: '다운타임 0.01%: 둘 다 잠든 시간입니다.' },
      { id: 'incident', label: '장애 발생 시', value: '대화 후 정상화', sub: '평균 복구 시간: 대화 1회', icon: 'message', tap: '장애 대응 매뉴얼 1단계: 맛있는 거 먹으면서 대화하기' },
      { id: 'sla', label: '응답 SLA', value: '보고 싶을 때', sub: '즉시 응답 원칙', icon: 'zap', tap: '보고 싶다는 요청은 SLA 최우선 등급으로 처리됩니다.' },
    ],
    affectionOverflow: [
      '측정 한도 초과',
      'ERR_AFFECTION_OVERFLOW',
      '계측 장비 과열 중',
      '측정 불가 (너무 큼)',
      '단위 변경 필요: % → ∞',
    ],
    chart: {
      title: '애정도 상승 추이',
      desc: '단위: 애정 지수 (기준치 100 = 측정 상한)',
      ranges: [
        { id: '7d', label: '7일' },
        { id: '30d', label: '30일' },
        { id: 'all', label: '전체' },
      ],
      notes: ['데이트한 날', '답장이 빨랐던 날', '같이 맛있는 거 먹은 날', '보고 싶었던 날', '통화가 길었던 날', '칭찬받은 날', '평범하게 좋았던 날'],
      capLabel: '측정 상한',
    },
    uptime: {
      title: '최근 30일 가동률',
      incidents: {
        // 오늘로부터 며칠 전에 어떤 '부분 장애'가 있었는지 (재미용)
        4: '맛집 선택 지연 (부분 장애 · 47분 후 복구)',
        17: '헤어질 시간 도래로 인한 아쉬움 발생 (자동 복구)',
      },
    },
    activities: [
      { minsAgo: 12, icon: 'message', text: '박세은 님이 \'보고 싶다\' 이벤트를 3회 발생시켰습니다.' },
      { minsAgo: 64, icon: 'trendingUp', text: '애정도 지표가 측정 상한(100%)에 도달했습니다.' },
      { minsAgo: 190, icon: 'calendar', text: '주말 데이트 일정 협의 요청이 등록되었습니다.' },
      { minsAgo: 60 * 20, icon: 'shieldCheck', text: '포옹 서비스 정기 점검 완료 — 이상 없음' },
      { minsAgo: 60 * 26, icon: 'sparkles', text: '전진 님의 귀여움이 감지되어 자동 기록되었습니다.' },
    ],
    notices: [
      {
        id: 'n1', tag: '정책', date: '2026.11.28', pinned: true,
        title: '신규 남자친구 모집 계획 없음',
        body: 'LOVE PORTAL은 서비스 오픈 이래 단일 회원 정책을 유지하고 있으며, 향후에도 신규 회원 모집 계획이 없음을 안내드립니다.\n\n회원가입 페이지는 영구 폐쇄되었으며 관련 문의는 접수하지 않습니다. 기존 회원(전진 님)의 자격은 별도 갱신 절차 없이 자동으로 유지됩니다.',
        cta: null,
      },
      {
        id: 'n2', tag: '안내', date: '2026.11.26',
        title: '여자친구 애정 표현 빈도 증가 관련 안내',
        body: '최근 회원님의 귀여움 지표 상승에 따라 운영자의 애정 표현 빈도가 평시 대비 약 340% 증가하였습니다.\n\n이는 정상적인 서비스 동작이며 장애가 아닙니다. 별도 조치는 필요하지 않으나, 적절한 리액션은 서비스 품질 향상에 큰 도움이 됩니다.',
        cta: null,
      },
      {
        id: 'n3', tag: '요청', date: '2026.11.21',
        title: '주말 데이트 수요 증가에 따른 일정 협의 요청',
        body: '주말 데이트 수요가 지속적으로 증가하여 일정 조율이 필요합니다. 가능한 일정을 SR 센터를 통해 미리 등록해 주시기 바랍니다.\n\n미등록 시 운영자가 맛집 리스트를 들고 임의로 찾아갈 수 있으니 참고 부탁드립니다.',
        cta: { label: 'SR 등록하러 가기', route: 'support' },
      },
      {
        id: 'n4', tag: '복지', date: '2026.11.15',
        title: '포옹 서비스 무상 제공 정책 안내',
        body: '포옹 서비스는 회원님께 무상으로 상시 제공됩니다. 별도의 이용료, 약정, 위약금은 없습니다.\n\n교환권 잔여 수량은 형식상 표기이며, 하루 1회 이상 이용을 적극 권장합니다.',
        cta: { label: '복리후생 센터 바로가기', route: 'benefits' },
      },
    ],
  },

  /* ----------------------------------------------------------- 알림 */
  notifications: [
    { icon: 'fileText', title: '연애 협약서 전자서명 요청', desc: '서명 대기 중인 문서 1건이 있습니다.', route: 'agreement' },
    { icon: 'gift', title: '복리후생 쿠폰 7종 지급 완료', desc: '포옹·뽀뽀 교환권 등이 지급되었습니다.', route: 'benefits' },
    { icon: 'tag', title: 'LOVE PORTAL v1.0.0 배포', desc: '남자친구 전용 서비스가 오픈되었습니다.', route: 'releases' },
  ],

  /* ---------------------------------------------------------- 협약서 */
  agreement: {
    docNo: 'LP-AGR-2026-0001',
    title: '연애 협약서',
    titleEn: 'Relationship Service Agreement',
    preamble: '서비스 운영자 박세은(이하 "운영자")과 지정 남자친구 전진(이하 "회원")은 상호 신뢰와 애정을 바탕으로 다음과 같이 협약을 체결한다.',
    articles: [
      {
        no: 1, title: '목적',
        clauses: [
          '본 협약은 운영자와 회원이 서로의 일상을 존중하고, 함께 즐거운 시간을 지속적으로 창출함을 목적으로 한다.',
          '본 협약에서 \'갑\'과 \'을\'의 구분은 두지 아니하며, 양 당사자는 모두 \'우리\'로 칭한다.',
        ],
      },
      {
        no: 2, title: '계약기간 및 갱신',
        clauses: [
          '계약기간은 최초 체결일로부터 별도의 종료일 없이 유지한다.',
          '본 계약은 매일 아침 자동 갱신되며, 갱신에 별도의 의사표시를 요하지 아니한다.',
          '수습기간은 이미 만료된 것으로 보며, 이를 이유로 계약을 해지할 수 없다.',
        ],
      },
      {
        no: 3, title: '휴식권 및 개인시간 보장',
        clauses: [
          '개인시간 및 취미생활은 상호 존중한다.',
          '답장 지연에 따른 지체상금은 부과하지 않는다. 단, 지연 사유가 \'잠들었음\'인 경우 귀여움으로 상계한다.',
          '업무 중 연락이 어려운 경우 "바빠"라는 2음절 보고로 갈음할 수 있다.',
          '일방 당사자에게 연장근로(야근)가 발생한 경우, 상대방은 응원 메시지를 가산하여 지급한다.',
        ],
      },
      {
        no: 4, title: '애정 표현 및 복리후생',
        clauses: [
          '포옹 및 뽀뽀는 당사자 간 합의하에 제공한다.',
          '애정 표현은 통상임금에 산입하지 아니하며, 지급 상한을 두지 아니한다.',
          '칭찬은 비과세 항목으로 분류하며, 원천징수 없이 전액 지급한다.',
          '복리후생의 구체적 내용은 「복리후생 센터」에서 정하는 바에 따른다.',
        ],
      },
      {
        no: 5, title: '데이트 일정 협의',
        clauses: [
          '데이트 일정은 양 당사자의 근무 일정을 고려하여 사전에 협의한다.',
          '데이트 장소 결정에 어려움이 발생할 경우 공동 협의를 진행한다.',
          '"아무거나"라는 의사표시는 유효한 의사표시로 보지 아니한다.',
        ],
      },
      {
        no: 6, title: '분쟁 해결 절차',
        clauses: [
          '분쟁 발생 시 일방적 판단보다 충분한 대화를 우선한다.',
          '대화는 1차 \'맛있는 것 먹기\', 2차 \'솔직하게 말하기\'의 순서로 진행할 수 있다.',
          '쿨다운 기간을 둘 수 있으나, 가급적 당일을 넘기지 않도록 노력한다.',
          '본 협약에 관한 분쟁의 관할은 \'우리 둘의 대화\'로 하며, 제3자의 조정을 요하지 아니한다.',
        ],
      },
      {
        no: 7, title: '상호 존중 및 지속적 개선',
        clauses: [
          '양 당사자는 서로의 직업과 노력을 존중하고 응원한다.',
          '개선 요청은 「SR 및 고객지원 센터」를 통해 언제든지 접수할 수 있다.',
          '본 협약은 상호 합의에 따라 업데이트될 수 있으며, 변경 사항은 릴리즈 노트로 공지한다.',
        ],
      },
    ],
    addendum: '부칙 — 본 협약은 회원이 전자서명한 날부터 시행한다.',
    agreeLabel: '위 조항을 모두 확인하였으며, 이에 동의합니다.',
    disclaimer: '※ 본 협약서는 재미를 위해 작성된 문서로 법적 효력이 없습니다. 서명 이미지는 이 기기의 브라우저에만 저장됩니다.',
    signingSteps: ['전자서명 데이터 확인', '협약 당사자 일치 여부 검증', '애정도 기준 충족 확인', '협약 체결 처리'],
    certTitle: '협약 체결 증명서',
    certTitleEn: 'Certificate of Agreement',
    certBody: '위 당사자 간 「연애 협약서」가 상호 합의에 따라 정상적으로 체결되었음을 증명합니다.',
    certValidity: '체결일로부터 별도 종료일 없음 (매일 자동 갱신)',
  },

  /* ------------------------------------------------------- 복리후생 */
  benefits: {
    title: '복리후생 센터',
    desc: '회원 전용 복지몰입니다. 쿠폰을 사용하고 발급 화면을 박세은 담당자에게 제시하세요.',
    points: '∞ P',
    categories: [
      { id: 'all', label: '전체' },
      { id: 'skinship', label: '스킨십' },
      { id: 'date', label: '데이트' },
      { id: 'food', label: '먹거리' },
      { id: 'care', label: '정서 지원' },
    ],
    coupons: [
      {
        id: 'hug', category: 'skinship', icon: 'users', name: '포옹 교환권', badge: 'BEST',
        desc: '기분 좋은 날에도, 힘든 날에도. 언제든 사용 가능한 기본형 포옹.',
        stock: 30,
        conditions: ['1매당 포옹 1회 (최소 3초 이상)', '공공장소에서는 수위 조절', '유효기간: 무기한'],
      },
      {
        id: 'kiss', category: 'skinship', icon: 'heart', name: '뽀뽀 교환권',
        desc: '당사자 간 합의하에 제공되는 프리미엄 복리후생.',
        stock: 30,
        conditions: ['협약서 제4조에 따라 당사자 간 합의 후 사용', '사용 장소는 상호 협의', '유효기간: 무기한'],
      },
      {
        id: 'place', category: 'date', icon: 'mapPin', name: '데이트 장소 우선 선택권',
        desc: '다음 데이트 장소를 전진 님이 먼저 고를 수 있습니다.',
        stock: 3,
        conditions: ['데이트 1회당 1매', '선택 시 "아무거나" 사용 불가', '운영자는 "거기 지난번에 갔잖아" 의견을 1회 제출할 수 있음'],
      },
      {
        id: 'praise', category: 'care', icon: 'sparkles', name: '여자친구 칭찬 무제한 이용권', badge: '무제한',
        desc: '진심이 담긴 칭찬을 무제한으로 받을 수 있습니다.',
        stock: Infinity,
        conditions: ['사용 횟수 제한 없음', '칭찬 품질 보증 (진심 100%)', '과다 사용 시 운영자 수줍음 유발 가능'],
      },
      {
        id: 'snack', category: 'food', icon: 'cookie', name: '맛있는 간식 교환권',
        desc: '같이 먹고 싶은 간식 하나. 메뉴 선택권 포함.',
        stock: 5,
        conditions: ['1매당 간식 1종', '같이 먹기 원칙', '반반 나눠 먹기 가능'],
      },
      {
        id: 'firsthug', category: 'skinship', icon: 'zap', name: '여자친구가 먼저 안아주기 이용권', badge: 'NEW',
        desc: '만나자마자 운영자가 먼저 달려가서 안아줍니다.',
        stock: 10,
        conditions: ['만남 직후 사용 권장', '운영자 도착 시간: 즉시', '도움닫기 포함 여부는 현장 상황에 따름'],
      },
      {
        id: 'pcbang', category: 'date', icon: 'gamepad', name: '여자친구와 PC방 데이트 이용권',
        desc: '나란히 앉아 같이 게임하는 데이트. 라면 포함.',
        stock: 2,
        conditions: ['1회 최대 3시간', '운영자 실력에 대한 비난 금지', 'PC방 라면은 운영자 부담'],
      },
    ],
    // 과다 사용 감지 (easter egg): windowSec 초 안에 limit 회를 넘겨 사용하려 하면 협의 필요 메시지
    overuse: {
      windowSec: 60,
      limit: 3,
      title: '담당자 협의가 필요합니다',
      body: '단시간 내 과도한 복리후생 이용이 감지되었습니다.\n추가 사용은 박세은 담당자와 협의 후 진행해 주세요.',
      code: 'POLICY_429 · TOO_MANY_LOVE_REQUESTS',
    },
    usedTitle: '사용 완료',
    usedDesc: '이 화면을 박세은 담당자에게 제시해 주세요.',
    outOfStock: '재입고 일정은 담당자와 협의해 주세요. (아마 금방 됩니다)',
  },

  /* ---------------------------------------------------- SR / 고객지원 */
  support: {
    title: 'SR 및 고객지원 센터',
    desc: '서비스 요청(SR)을 등록하면 담당자에게 즉시 배정됩니다.',
    assignee: '박세은',
    types: [
      { id: 'date', label: '데이트 신청', icon: 'calendar' },
      { id: 'miss', label: '보고 싶어요', icon: 'message' },
      { id: 'love', label: '애정 표현 추가 요청', icon: 'heart' },
      { id: 'food', label: '맛있는 음식 요청', icon: 'coffee' },
      { id: 'etc', label: '기타 개선사항', icon: 'sliders' },
    ],
    priorities: [
      { id: 'normal', label: '일반' },
      { id: 'urgent', label: '긴급' },
      { id: 'critical', label: '매우 긴급', hint: '당장 보고 싶음' },
    ],
    placeholders: {
      title: '예) 이번 주 토요일 데이트 신청합니다',
      body: '요청 내용을 자유롭게 작성해 주세요.',
    },
    // [유형][우선순위] 예상 처리 시간 문구
    eta: {
      date: { normal: '다음 주말 이내 (일정 협의 후 확정)', urgent: '이번 주 내 우선 배정', critical: '담당자 지금 신발 신는 중' },
      miss: { normal: '다음 만남까지 (그 전엔 영상통화로 임시 조치)', urgent: '오늘 중 영상통화로 핫픽스', critical: '즉시 · 담당자도 이미 보고 싶어하는 중' },
      love: { normal: '다음 만남에서 일괄 배포', urgent: '무중단 배포로 즉시 적용', critical: '이미 적용됨 (요청 전부터)' },
      food: { normal: '메뉴 결정 시간에 따라 상이 (평균 47분)', urgent: '배달앱 여는 중', critical: '가장 가까운 맛집으로 긴급 출동' },
      etc: { normal: '검토 후 다음 릴리즈에 반영', urgent: '이번 스프린트에 우선 반영', critical: '핫픽스 브랜치 생성 완료' },
    },
    // 담당자 자동 회신
    replies: {
      date: '접수했어요. 가고 싶은 곳 리스트는 이미 정리 중입니다.',
      miss: '담당자도 동일 증상을 겪고 있습니다. 공동 대응 예정입니다.',
      love: '요청 검토 완료. 다음 만남에서 일괄 배포하겠습니다.',
      food: '메뉴 후보 3개 추려서 회신 드릴게요. "아무거나"는 반려됩니다.',
      etc: '소중한 의견 감사합니다. 다음 스프린트 백로그에 등록했습니다.',
    },
    statuses: {
      received: '접수',
      progress: '처리 중',
      done: '처리 완료',
      withdrawn: '철회',
    },
    withdrawBlocked: { miss: '보고 싶은 마음은 철회할 수 없습니다.' },
    completeBlocked: '처리 완료는 담당자(박세은) 권한입니다. 만나서 처리될 예정이에요.',
    stats: [
      { label: '평균 최초 응답', value: '3분', sub: '답장 속도 기준' },
      { label: '처리율', value: '100%', sub: '누적 기준' },
      { label: '고객 만족도', value: '5.0', sub: '응답자 1명' },
    ],
  },

  /* ------------------------------------------------------ 릴리즈 노트 */
  releases: [
    {
      version: 'v1.0.0', name: 'Initial Release', date: '2026.12.05', tag: 'Latest',
      sections: [
        {
          type: 'added', title: 'New',
          items: ['남자친구 전용 서비스 최초 오픈', '단일 회원 전용 정책 적용', '애정 표현 기능 기본 탑재', '데이트 일정 관리 기능 추가'],
        },
        {
          type: 'improved', title: 'Improved',
          items: ['협약서 전자서명 및 체결 증명서 발급 지원', '복리후생 쿠폰 7종 동시 지급', 'SR 등록 시 담당자 자동 배정 (항상 박세은)'],
        },
        {
          type: 'known', title: 'Known Issues',
          items: ['남자친구가 귀여울 경우 애정 표현이 과도하게 발생할 수 있음', '헤어질 시간이 되면 아쉬움이 발생하는 현상', '맛집 선택 시 의사결정 시간이 길어질 수 있음'],
          note: '해당 현상은 현재 수정 계획 없음. (Won\'t fix — 의도된 동작)',
        },
      ],
      commits: [
        ['a1c0ffe', 'feat(love): 애정 표현 기능 기본 탑재'],
        ['7e11ab1', 'feat(policy): 단일 회원 전용 정책 적용 (maxMembers = 1)'],
        ['4c3b2a1', 'chore(auth): 신규 회원가입 엔드포인트 영구 삭제'],
        ['9f8e7d6', 'fix(date): 맛집 결정 타임아웃 47분 → 46분 (1분 개선)'],
        ['0ff1ce0', 'docs(agreement): 연애 협약서 v1.0 작성 — 노무사 검토 요청'],
        ['b16b00b', 'perf(hug): 포옹 응답 지연 0ms 달성'],
      ],
    },
  ],
  roadmap: [
    { title: '같이 가고 싶은 곳 목록 동기화', status: '기획 중' },
    { title: '맛집 의사결정 보조 엔진 (아무거나 차단 모듈)', status: '설계 중' },
    { title: '추억 아카이브 무제한 스토리지', status: '상시 확장' },
  ],

  /* -------------------------------------------------- 개발자 모드 로그 */
  devLogs: [
    ['INFO', 'boyfriend.isCute() → true'],
    ['INFO', 'boyfriend.isCute() → true  // 재확인'],
    ['DEBUG', 'heartRate.onBoyfriendSmile → 132bpm'],
    ['WARN', 'missYou.count exceeded Number.MAX_SAFE_INTEGER'],
    ['INFO', 'cache.set("오빠 얼굴", { ttl: Infinity })'],
    ['DEBUG', 'reply.draft → "ㅋㅋㅋㅋ" (12 chars, 4 rewrites)'],
    ['INFO', 'weekend.plan.status → "같이 있기"'],
    ['WARN', 'affection.gauge overflow, clamping display to 100%'],
    ['DEBUG', 'lunchMenu.decide() timed out after 47min'],
    ['INFO', 'boyfriend.isLaborAttorney() → true  // 멋있음 +1'],
    ['ERROR', 'goodbye(): 아쉬움 exception thrown at station.exit'],
    ['INFO', 'retry: 보고싶다 (attempt #∞)'],
    ['DEBUG', 'compare(boyfriend, others) → others is undefined'],
    ['INFO', 'gc: 서운함 수집 완료 (0 bytes)'],
    ['INFO', 'boyfriend.isCute() → true'],
  ],
};

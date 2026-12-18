/* ==========================================================================
   LG Group Cyberattack 3D Isometric Simulation & Org Redesign Engine
   ========================================================================== */

(() => {
  'use strict';

  const STAGE_W = 1440;
  const STAGE_H = 810;

  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  const deckShell = document.getElementById('deckShell');
  const progressFill = document.getElementById('progressFill');
  const slideCounter = document.getElementById('slideCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const overviewBtn = document.getElementById('overviewBtn');
  const notesBtn = document.getElementById('notesBtn');
  const fsBtn = document.getElementById('fsBtn');
  const notesDrawer = document.getElementById('notesDrawer');
  const notesBody = document.getElementById('notesBody');
  const closeNotesBtn = document.getElementById('closeNotesBtn');
  const overviewModal = document.getElementById('overviewModal');
  const overviewGrid = document.getElementById('overviewGrid');
  const closeOverviewBtn = document.getElementById('closeOverviewBtn');
  const replayDeckBtn = document.getElementById('replayDeckBtn');

  let currentIdx = 0;
  let simStep = 0;
  let simTimer = null;
  let orgMode = 'asis'; // 'asis' | 'tobe'

  /* ------------------------------------------------------------------------
     Responsive 16:9 Stage Auto-Scaling
     ------------------------------------------------------------------------ */
  function updateScale() {
    const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    document.documentElement.style.setProperty('--stage-scale', scale.toFixed(4));
  }
  window.addEventListener('resize', updateScale);
  updateScale();

  /* ------------------------------------------------------------------------
     SLIDE 3 — 7-Stage 3D Isometric Cyberattack Simulation Data
     ------------------------------------------------------------------------ */
  const SIM_STEPS = [
    {
      date: 'STEP 1 · 11월 27일',
      veracity: '확인된 사실 + 전조 추정',
      veracityType: 'hyp',
      title: '전조 사고: LG엔솔 VARS 임직원 정보 유출',
      desc: '외부 공격자가 API 호출 정보를 조작해 LG에너지솔루션 고객계좌관리시스템(VARS)에 침입, 임직원 이름·사번·부서·이메일·내선번호를 탈취했습니다.',
      fact: 'LG엔솔은 12월 3일 피해 임직원에게 통지하고 비밀번호 변경 조치를 시행했습니다. (비즈한국 보도)',
      hyp: '추정 시나리오: 유출된 조직도·이메일·내선번호가 내부 관계 파악 및 스피어피싱·관리자 계정 탈취의 발판이 됐을 가능성이 제기되나, 정부 공식 확인 전입니다.',
      ai: 'AI UEBA·API 이상행위 탐지가 계열사 경계를 넘어 CNS VDI 인증 로그와 실시간 연관 분석됐다면, 12/6 권한 탈취 전 선제 차단 가능.',
      nodes: {
        ext: { state: 'warning', badge: 'API 호출 조작' },
        'cns-mgmt': { state: 'normal', badge: '정상 운영' },
        'cns-gate': { state: 'normal', badge: '개방 (암묵 신뢰)' },
        ensol: { state: 'warning', badge: 'VARS 정보 유출' },
        lge: { state: 'normal', badge: '정상 운영' },
        etc: { state: 'normal', badge: '정상 운영' }
      },
      beams: {
        'ext-ensol': 'is-hyp',
        'ext-cns': '',
        'cns-ensol': '',
        'cns-lge': '',
        'cns-etc': ''
      }
    },
    {
      date: 'STEP 2 · 12월 6일 새벽',
      veracity: '확인된 사실',
      veracityType: 'fact',
      title: 'LG엔솔 랜섬웨어 징후 탐지 & 글로벌 15개 공장 전면 차단',
      desc: 'LG엔솔이 랜섬웨어 의심 공격 징후를 포착한 지 약 2시간 30분 만인 오전 7시경 국내외 네트워크를 전면 차단하고 KISA에 신고했습니다.',
      fact: '오창 1·2 및 미국·캐나다·폴란드·중국·인니 등 6개국 12개 생산법인 15개 공장이 동시 가동 중단(일 추산 피해 약 650억 원, 공시 7.66조는 전년 국내 매출).',
      hyp: 'LG엔솔이 LG CNS보다 먼저 이상을 발견했으나, 발견 순서가 최초 침입 순서와 같다는 보장은 없어 최초 진입점은 합동조사 결과 대기 중.',
      ai: '해외 15개 공장 OT와 중앙 인증 IT망의 강결합 구조가 확인됨 → IT/OT 망 분리 및 로컬 인증 생존성(Resilience) 재설계 필수.',
      nodes: {
        ext: { state: 'breach', badge: '랜섬웨어 공격 개시' },
        'cns-mgmt': { state: 'warning', badge: '침투 의심 구간' },
        'cns-gate': { state: 'warning', badge: '경계 미통제' },
        ensol: { state: 'breach', badge: '15개 공장 중단·망 차단' },
        lge: { state: 'normal', badge: '정상 운영' },
        etc: { state: 'normal', badge: '정상 운영' }
      },
      beams: {
        'ext-ensol': 'is-attack',
        'ext-cns': 'is-hyp',
        'cns-ensol': 'is-hyp',
        'cns-lge': '',
        'cns-etc': ''
      }
    },
    {
      date: 'STEP 3 · 12월 6일 11:42',
      veracity: '확인된 사실',
      veracityType: 'fact',
      title: 'LG CNS 공용 VDI 관리서버·스토리지 관리자 비밀번호 변조 확인',
      desc: 'LG CNS가 계열사 VDI 관리 서버에서 이상 징후를 발견하고 확인한 결과, 클라우드PC 관리 서버와 스토리지의 관리자 비밀번호가 이미 바뀌어 있었습니다.',
      fact: 'LG CNS는 관리 서버 중지·스토리지 전체 격리·계열사 클라우드PC 접속 전면 차단 조치를 단행했습니다. (서플·SBS 보도)',
      hyp: '아주대 곽진 교수 분석: 비밀번호 변경 권한을 가진 최상위 계정이 먼저 탈취됐으며, 해당 권한으로 전체 데이터 암호화·삭제가 가능한 상태였음.',
      ai: '공용 VDI 단일 장애점(SPOF) 붕괴 → 최상위 관리자 계정의 전용 관리 단말(PAW)·JIT 한시 권한·FIDO2 MFA 및 비밀번호 변경 실시간 자동 차단 필요.',
      nodes: {
        ext: { state: 'breach', badge: '관리 권한 장악' },
        'cns-mgmt': { state: 'breach', badge: '관리자 PW 변조' },
        'cns-gate': { state: 'isolated', badge: '전면 접속 차단' },
        ensol: { state: 'isolated', badge: '망 격리 유지' },
        lge: { state: 'normal', badge: 'VDI 접속 차단' },
        etc: { state: 'isolated', badge: 'VDI 접속 차단' }
      },
      beams: {
        'ext-ensol': '',
        'ext-cns': 'is-attack',
        'cns-ensol': 'is-blocked',
        'cns-lge': 'is-blocked',
        'cns-etc': 'is-blocked'
      }
    },
    {
      date: 'STEP 4 · 12월 7일 오전',
      veracity: '핵심 조사 쟁점 (33시간 공백)',
      veracityType: 'hyp',
      title: '일부 계열사 VDI 접속 재개 — 봉쇄·재개 판단의 33시간 공백',
      desc: '전면 차단 다음 날 오전 LG CNS가 일부 계열사에 한해 VDI 접속을 재개했습니다. 약 33시간 뒤인 7일 저녁 LG전자 감염이 발생해 핵심 쟁점으로 부상했습니다.',
      fact: '12/6 전면 차단 → 12/7 오전 일부 계열사 접속 재개 → 12/7 20:43 LG전자 사고 발생. LG전자는 당일 오전까지 ‘선제적 보안 점검’으로 설명.',
      hyp: '핵심 분기점: 재개된 계열사 VDI가 전파 통로였는지, 이미 심어져 있던 악성코드의 예약 실행인지에 따라 CNS의 재개 판단 책임이 갈림.',
      ai: '단독 재개 판단 구조의 결함 → 클린 재구축 + AI IoC 전수 스캔 + 각 계열사 CISO 합동 승인 게이트 없이는 재개 불가하도록 업무구조 개편.',
      nodes: {
        ext: { state: 'breach', badge: '지속성·확산 대기' },
        'cns-mgmt': { state: 'warning', badge: '스토리지 격리·점검' },
        'cns-gate': { state: 'warning', badge: '일부 계열사 재개' },
        ensol: { state: 'isolated', badge: '복구 점검 중' },
        lge: { state: 'warning', badge: '신뢰 경계 노출' },
        etc: { state: 'isolated', badge: '로컬 PC 전환' }
      },
      beams: {
        'ext-ensol': '',
        'ext-cns': 'is-hyp',
        'cns-ensol': '',
        'cns-lge': 'is-hyp',
        'cns-etc': 'is-blocked'
      }
    },
    {
      date: 'STEP 5 · 12월 7일 20:43',
      veracity: '확인된 사실 (국회 신고서)',
      veracityType: 'fact',
      title: 'LG전자 사내 서버 · 클라우드PC · 복구용 백업 연쇄 감염',
      desc: '20시 43분 사고 발생, 1시간 11분 만인 21시 54분 인지(12/8 신고). 랜섬웨어가 계열사 클라우드PC를 통해 사내 서버와 복구용 백업까지 감염시켰습니다.',
      fact: 'LG전자 신고서 명시: 전파 경로 ‘계열사 클라우드PC’, 복구 백업 감염, 대응으로 계열사 VDI IP 대역 차단. LGD는 침입 차단(피해 없음), 이노텍은 로컬 PC 전환.',
      hyp: '사고 뒤에야 계열사 VDI IP를 막았다는 것은 사전 신뢰 경계가 열려 있었고, 백업이 운영망·동일 권한 체계와 미분리 상태였음을 시사.',
      ai: '계열사 망도 외부망 취급하는 상시 ZTNA + 운영망·인증 완전 분리 3-2-1-1-0(WORM·에어갭) 백업 + LG전자 자체 EDR·SIEM 이중 가시성 구축 필수.',
      nodes: {
        ext: { state: 'breach', badge: '횡적 확산 성공' },
        'cns-mgmt': { state: 'breach', badge: '전파 발판 지목' },
        'cns-gate': { state: 'breach', badge: '계열사 VDI 경유' },
        ensol: { state: 'isolated', badge: '복구 진행 중' },
        lge: { state: 'breach', badge: '사내서버·백업 감염' },
        etc: { state: 'isolated', badge: 'LGD 차단·이노텍 로컬' }
      },
      beams: {
        'ext-ensol': '',
        'ext-cns': '',
        'cns-ensol': '',
        'cns-lge': 'is-attack',
        'cns-etc': 'is-blocked'
      }
    },
    {
      date: 'STEP 6 · 12월 9일',
      veracity: '확인된 사실',
      veracityType: 'fact',
      title: 'LG CNS 내부 서버 해커 랜섬노트 발견 · LG엔솔 전 공장 재가동',
      desc: 'LG CNS 내부 서버에서 해커가 남긴 메모장 파일이 발견돼 랜섬웨어 공격 정황이 구체화됐고, 사흘간 멈췄던 LG엔솔 글로벌 15개 공장이 모두 재가동됐습니다.',
      fact: '해커 메모 파일로 금전 목적 랜섬웨어 범죄 정황 확인(특정 국가 배후 해킹과 양상 상이). 완성차(테슬라·GM·현대차) 공급망 충격은 3일 내 재가동으로 제한적.',
      hyp: '이중 갈취(암호화 + 탈취 자료 다크웹 공개 협박)로 이어질지 여부가 핵심 리스크로 잔존.',
      ai: 'LG CNS 대외 MSSP·금융권 구축 사이트 신뢰 방어를 위해 퍼플랩 최우선 자사 상시 모의해킹 및 외부 제3자 감사 체계로 즉각 전환 필요.',
      nodes: {
        ext: { state: 'warning', badge: '랜섬노트·갈취 우려' },
        'cns-mgmt': { state: 'breach', badge: '랜섬노트 파일 발견' },
        'cns-gate': { state: 'isolated', badge: '단계적 점검·차단' },
        ensol: { state: 'isolated', badge: '15개 공장 재가동' },
        lge: { state: 'breach', badge: 'VDI 차단·백업 복구 난항' },
        etc: { state: 'isolated', badge: '정상·로컬 업무' }
      },
      beams: {
        'ext-ensol': '',
        'ext-cns': 'is-hyp',
        'cns-ensol': 'is-blocked',
        'cns-lge': 'is-blocked',
        'cns-etc': 'is-blocked'
      }
    },
    {
      date: 'STEP 7 · 12월 11~16일',
      veracity: '확인된 사실',
      veracityType: 'fact',
      title: '민관합동조사단 출범 · 국회 신고서 공개 · 산업계 VDI 경보',
      desc: '12/11 과기정통부·산업부·KISA·민간 전문가 민관합동조사단이 출범했고, 12/15~16 국회 공개 신고서로 LG전자 실제 감염 및 백업 피해가 공식 드러났습니다.',
      fact: '12/8 삼성화재 업무용 VDI 비정상 접근 신고 등 VDI 표적 공격이 산업 전반으로 확산. 2023년 LGU+ 관리자 계정 부실과 동일 유형 약점이 그룹 차원에서 재발.',
      hyp: '향후 발표 핵심: ① 최초 침투 지점 ② 계열사 간 정확한 확산 경로 ③ 배터리 R&D·파트너 NDA 데이터 외부 유출 여부.',
      ai: '단발성 패치가 아닌 ‘그룹 보안 컨트롤타워 신설 + 계열사별 공용 인프라 격리 + 결과 KPI 전환’의 조직·업무 재설계 착수 시점.',
      nodes: {
        ext: { state: 'warning', badge: '이중 갈취 모니터링' },
        'cns-mgmt': { state: 'isolated', badge: '민관합동 포렌식 중' },
        'cns-gate': { state: 'isolated', badge: '계열사 격리 재설계' },
        ensol: { state: 'isolated', badge: '정상 가동·수사 협조' },
        lge: { state: 'warning', badge: 'VDI 차단 지속·복구' },
        etc: { state: 'isolated', badge: '업계 VDI 전면 점검' }
      },
      beams: {
        'ext-ensol': '',
        'ext-cns': '',
        'cns-ensol': 'is-blocked',
        'cns-lge': 'is-blocked',
        'cns-etc': 'is-blocked'
      }
    }
  ];

  const simDateEl = document.getElementById('simDate');
  const simVeracityEl = document.getElementById('simVeracity');
  const simTitleEl = document.getElementById('simTitle');
  const simDescEl = document.getElementById('simDesc');
  const simFactTextEl = document.getElementById('simFactText');
  const simHypTextEl = document.getElementById('simHypText');
  const simAiTextEl = document.getElementById('simAiText');
  const simTabs = Array.from(document.querySelectorAll('#simTimeline .sim-step-tab'));
  const simPlayBtn = document.getElementById('simPlayBtn');
  const simPrevBtn = document.getElementById('simPrevBtn');
  const simView3d = document.getElementById('simView3d');
  const simView2d = document.getElementById('simView2d');
  const isoWorld = document.getElementById('isoWorld');

  function renderSimStep(idx) {
    simStep = Math.max(0, Math.min(SIM_STEPS.length - 1, idx));
    const s = SIM_STEPS[simStep];

    simDateEl.textContent = s.date;
    simVeracityEl.textContent = s.veracity;
    simVeracityEl.className = `pill ${s.veracityType === 'fact' ? 'pill--fact' : 'pill--hyp'}`;
    simTitleEl.textContent = s.title;
    simDescEl.textContent = s.desc;
    simFactTextEl.textContent = s.fact;
    simHypTextEl.textContent = s.hyp;
    simAiTextEl.textContent = s.ai;

    Object.entries(s.nodes).forEach(([key, cfg]) => {
      const node = document.getElementById(`node-${key}`);
      const badge = document.getElementById(`badge-${key}`);
      if (node) node.setAttribute('data-state', cfg.state);
      if (badge) badge.textContent = cfg.badge;
    });

    Object.entries(s.beams).forEach(([key, cls]) => {
      const path = document.getElementById(`beam-${key}`);
      if (!path) return;
      path.className.baseVal = `beam-path ${cls}`.trim();
      if (cls === 'is-attack') path.setAttribute('marker-end', 'url(#arrRed)');
      else if (cls === 'is-hyp') path.setAttribute('marker-end', 'url(#arrAmb)');
      else if (cls === 'is-blocked') path.setAttribute('marker-end', 'url(#arrTeal)');
      else path.removeAttribute('marker-end');
    });

    simTabs.forEach((tab, i) => tab.classList.toggle('is-active', i === simStep));
    updateCounter();
  }

  function stopSimAutoplay() {
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
      simPlayBtn.textContent = '▶ 자동 시뮬레이션';
    }
  }

  simPlayBtn.addEventListener('click', () => {
    if (simTimer) {
      stopSimAutoplay();
      return;
    }
    if (simStep === SIM_STEPS.length - 1) renderSimStep(0);
    simPlayBtn.textContent = '❚❚ 일시정지';
    simTimer = setInterval(() => {
      if (simStep < SIM_STEPS.length - 1) {
        renderSimStep(simStep + 1);
      } else {
        stopSimAutoplay();
      }
    }, 2800);
  });

  simPrevBtn.addEventListener('click', () => {
    stopSimAutoplay();
    renderSimStep(simStep > 0 ? simStep - 1 : SIM_STEPS.length - 1);
  });

  simTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      stopSimAutoplay();
      renderSimStep(parseInt(tab.dataset.sim, 10));
    });
  });

  simView3d.addEventListener('click', () => {
    isoWorld.classList.remove('view-flat');
    simView3d.classList.add('is-active');
    simView2d.classList.remove('is-active');
  });

  simView2d.addEventListener('click', () => {
    isoWorld.classList.add('view-flat');
    simView2d.classList.add('is-active');
    simView3d.classList.remove('is-active');
  });

  // Clicking a 3D node jumps to its most relevant incident step
  const NODE_STEP_MAP = { ext: 0, ensol: 1, 'cns-mgmt': 2, 'cns-gate': 3, lge: 4, etc: 4 };
  document.querySelectorAll('.sim-node').forEach(node => {
    node.addEventListener('click', () => {
      stopSimAutoplay();
      const target = NODE_STEP_MAP[node.dataset.node];
      if (typeof target === 'number') renderSimStep(target);
    });
  });

  renderSimStep(0);

  /* ------------------------------------------------------------------------
     SLIDE 8 — Interactive Org Redesign Simulator (As-Is vs To-Be)
     ------------------------------------------------------------------------ */
  const ORG_CONTENT = {
    asis: {
      status: '현재 상태: 공용 인프라 경계 주인 부재',
      statusCls: 'pill pill--risk',
      groupTag: 'GROUP LEVEL · 공용 인프라 거버넌스 (As-Is)',
      groupTitle: '그룹 보안 컨트롤타워 부재 — 사별 협의체만 존재, 공용 VDI 위험 미차단',
      groupDesc: '여러 계열사가 하나의 VDI 관리 체계를 공유하지만, 회사 경계를 넘는 권한·망 분리·재개 승인을 강제할 그룹 차원의 권한과 공통 최소 기준 없음',
      cnsBadge: '이해충돌 · 외주 편중',
      cnsBadgeCls: 'pill pill--risk',
      cns: [
        ['① 사내 보안 vs 보안사업부(퍼플랩) 분리', '외부 고객 대상 MSSP·퍼플랩에 최정예 레드팀/블루팀 집중. 정작 자사 공용 VDI는 IT 대비 보안 투자 열위·외주 인력 중심 운영'],
        ['② 자체 점검 구조의 이해충돌', '자사가 운영하는 공용 인프라를 자사 보안 조직이 내부 점검하는 구조 → 2024년 스스로 경고한 AD·내부망 위협을 운영에 미적용'],
        ['③ 계열사 통합 관리 · 단독 복구 판단', '관리 서버·스토리지가 통합돼 1개 계정 탈취로 전 계열사 노출 · 12/6 차단 후 12/7 오전 일부 재개 판단 시 계열사 승인 게이트 미비']
      ],
      lgeBadge: 'CRO 경유 · 조직 이원화',
      lgeBadgeCls: 'pill pill--risk',
      lge: [
        ['① CISO 보고 라인 (CISO → CRO → CEO)', 'LG CNS·LGU+와 달리 CRO 경유 보고 체계 — 계열사 간 신뢰 경계 재설계처럼 전사 사업부·IT·법무가 걸린 결정을 밀어붙일 권한 한계'],
        ['② 전사 정보보호 vs CTO 제품보안 단절', 'SW Security개발실·차세대컴퓨팅연구소·해킹대회 인재풀이 CTO 제품 보안에만 갇혀 사내 IT 인프라 방어에 미연계'],
        ['③ 3,475억 원 위탁 인프라 가시성 부족', '계열사 VDI를 암묵적 내부망으로 신뢰(사고 후 IP 차단) · 자체 EDR/로그 가시성과 계약상 보안 감사권·페널티 미흡']
      ]
    },
    tobe: {
      status: '재설계 완료: 경계 주인 명확화 & 결과 KPI 통합',
      statusCls: 'pill pill--fix',
      groupTag: 'GROUP LEVEL · 신설 그룹 보안 컨트롤타워 (To-Be)',
      groupTitle: '계열사 CISO 상위 그룹 컨트롤타워 신설 — 공용 인프라 최소 기준 & 상호 레드팀 강제',
      groupDesc: '공용 인프라 격리 기준 제정, 계열사 간 상호 레드팀 점검 의무화, 공동 침해대응(IR) 플레이북 및 Cross-Entity AI 상관분석 관제 운영',
      cnsBadge: '퍼플랩 최우선 · 제3자 감사',
      cnsBadgeCls: 'pill pill--fix',
      cns: [
        ['① 퍼플랩(레드팀 20여 명) 그룹 인프라 1순위 배치', '외부 고객용 보안 역량을 자사·그룹 공용 인프라 최우선 상시 모의해킹(AI BAS 연계)에 투입해 지식과 운영 실행력 일체화'],
        ['② 이해충돌 해소 — 외부 레드팀 · 제3자 감사 정례화', '자체 인프라 자체 점검 구조를 폐지하고 독립 외부 레드팀·제3자 감사를 정례화해 대외 MSSP·금융권 신뢰 회복'],
        ['③ 계열사별 인프라 격리 & 투명성 SLA 명문화', '관리 서버·스토리지·도메인 계열사 분리, 침해 통지 시한·실시간 로그/IoC 공유·계열사 직접 포렌식 권한 및 CISO 승인 게이트 계약화']
      ],
      lgeBadge: 'CEO 직속 · 내부 레드팀 통합',
      lgeBadgeCls: 'pill pill--fix',
      lge: [
        ['① CISO CEO 직속 격상 & 이사회 정기 보고', 'CRO 경유 단계를 축소해 CEO 직속·이사회 분기 결과 KPI 보고 체계 확립 — 계열사 망 분리·백업 격리 등 전사 의사결정 권한 확보'],
        ['② CTO 보안 역량 ↔ 전사 보안 내부 레드팀 통합', 'SW Security개발실·차세대컴퓨팅연구소 공격·분석 역량과 사내 해킹대회 인재풀을 전사 IT 인프라 상시 내부 레드팀으로 연결'],
        ['③ 3,475억 위탁 감독 고도화 & 자체 방어선 확립', '계열사 망 상시 ZTNA, VDI 내 LG전자 자체 EDR·SIEM 이중 수집, 감사권·위반 페널티 SLA 및 3-2-1-1-0 에어갭 백업·BCP 표준화']
      ]
    }
  };

  const orgStage = document.getElementById('orgStage');
  const orgTabs = Array.from(document.querySelectorAll('#orgSwitch .org-tab'));
  const orgStatusBadge = document.getElementById('orgStatusBadge');

  function setOrgMode(mode) {
    orgMode = mode;
    const d = ORG_CONTENT[mode];
    orgStage.setAttribute('data-mode', mode);
    orgTabs.forEach(t => t.classList.toggle('is-active', t.dataset.mode === mode));
    orgStatusBadge.textContent = d.status;
    orgStatusBadge.className = d.statusCls;

    document.getElementById('orgGroupTag').textContent = d.groupTag;
    document.getElementById('orgGroupTitle').textContent = d.groupTitle;
    document.getElementById('orgGroupDesc').textContent = d.groupDesc;

    const cnsBadge = document.getElementById('orgCnsBadge');
    cnsBadge.textContent = d.cnsBadge;
    cnsBadge.className = d.cnsBadgeCls;
    d.cns.forEach(([h, p], i) => {
      document.getElementById(`cnsBox${i + 1}`).innerHTML = `<strong>${h}</strong>${p}`;
    });

    const lgeBadge = document.getElementById('orgLgeBadge');
    lgeBadge.textContent = d.lgeBadge;
    lgeBadge.className = d.lgeBadgeCls;
    d.lge.forEach(([h, p], i) => {
      document.getElementById(`lgeBox${i + 1}`).innerHTML = `<strong>${h}</strong>${p}`;
    });

    updateCounter();
  }

  orgTabs.forEach(tab => {
    tab.addEventListener('click', () => setOrgMode(tab.dataset.mode));
  });

  /* ------------------------------------------------------------------------
     Presenter Briefing Notes (N Key)
     ------------------------------------------------------------------------ */
  const NOTES = {
    1: '<b>[도입]</b> 2026년 12월 6일 시작된 LG그룹 연쇄 사이버 침해 사태를 12월 17일 보도 기준으로 정리했습니다. 확인된 사실과 추정 시나리오를 명확히 구분하며, AI 원인 분석이 실제 조직 재설계와 업무구조 변경으로 실행될 수 있는 근거를 제시합니다.',
    2: '<b>[피해 개요]</b> LG엔솔 7.66조 원은 직접 손실액이 아니라 중단 사업의 전년 국내 매출액 공시이며, 일일 추산 피해액은 약 650억 원입니다. LG전자는 초기 선제 점검 설명과 달리 국회 공개 KISA 신고서를 통해 사내 서버·클라우드PC·복구용 백업까지 랜섬웨어에 감염된 사실이 확인됐습니다.',
    3: '<b>[3D 시뮬레이션]</b> 하단 7단계 타임라인 또는 자동 시뮬레이션 버튼으로 11/27 VARS 전조 → 12/6 엔솔 차단 → 12/6 11:42 CNS 관리자 PW 변조 → 12/7 오전 일부 재개(33시간 공백) → 12/7 20:43 전자·백업 감염 → 12/9 랜섬노트·재가동 → 12/11~16 민관합동조사·국회 공개 과정을 입체적으로 시연합니다. 3D/2D 뷰 전환도 가능합니다.',
    4: '<b>[AI 3단계 원인]</b> 직접 원인은 관리자 권한 탈취이지만, 구조적 원인은 공용 VDI 단일 장애점·계열사 간 신뢰 경계 부재·미분리 백업·엔솔 IT↔OT 결합입니다. 조직적으로는 인프라는 하나인데 책임이 회사별로 나뉘어 경계 공백과 33시간 재개 공백이 발생했습니다.',
    5: '<b>[8.5점의 역설]</b> LG CNS(302억·256명)와 LG전자(448억·277.1명) 모두 블로터 CISO 권력지수 공동 2위(8.5점)였습니다. 그러나 매출 대비 0.05%, IT 비중 하락(8.92%→6.31%), 엔솔 투자 -24.1%, 퍼플랩/CTO 역량의 사업·제품 편중, 2024년 AD 경고 미실행으로 투입 지표가 방어력으로 이어지지 못했습니다.',
    6: '<b>[R&R & 책임 매트릭스]</b> 법적 책임은 민관합동조사단과 3,475억 위탁 계약 조건에 따릅니다. 구조적 잠정 평가상 CNS는 관리 권한 탈취·33시간 재개 판단에 1차 책임이 크고, LG전자는 계열사 IP 사후 차단과 백업 감염에 2차 자기 방어 책임이 큽니다. CTO 제품 보안 조직은 업무 인프라 비담당입니다.',
    7: '<b>[AI → 조직·업무 실행 근거]</b> AI 분석이 단순 보고서에 그치지 않고 실제 조직·업무 개편으로 실행 가능한 4가지 근거: ① Cross-Entity AI 상관분석(그룹 컨트롤타워 근거) ② AI 자율 레드팀 BAS(퍼플랩·CTO 재배치 근거) ③ AI 권한 이상탐지·정책 자동화(PAW·JIT·ZTNA·재개 게이트 강제) ④ AI 피해 반경 계량화(3,475억 위탁 SLA·결과 KPI 집행 근거).',
    8: '<b>[조직 재설계 시뮬레이터]</b> 상단 As-Is / To-Be 버튼(또는 Space 키)을 눌러 그룹 보안 컨트롤타워 신설, LG CNS 퍼플랩 최우선 배치·외부 제3자 감사, LG전자 CISO CEO 직속 격상·CTO 내부 레드팀 통합 전후를 비교 시연합니다.',
    9: '<b>[업무구조 변경 4대 영역]</b> ① 계정: PAW+JIT+FIDO2 ② 망 경계: 계열사별 VDI 격리+상시 ZTNA ③ 백업·재개: 3-2-1-1-0 WORM/에어갭+CISO 합동 승인 게이트 ④ 위탁·파트너: 자체 EDR/SIEM 이중 수집+SLA 감사권·페널티+법무 NDA 통지 체크리스트.',
    10: '<b>[30·90·180일 로드맵 & KPI]</b> 투입 지표(투자액·인력·인증·8.5점)에서 결과 지표(Blast Radius, PAW/JIT 적용률 100%, 에어갭 분기 실복구 100%, AI 레드팀 차단율)로 평가 기준을 전환해 이사회가 직접 방어력을 검증합니다.',
    11: '<b>[마무리]</b> 이번 사태는 보안 조직의 위상이나 투자 총액보다 ‘계열사 간 신뢰 경계 설계’와 ‘지키는 쪽으로의 역량 배치’가 승부를 가른다는 점을 보여줍니다. 민관합동조사단 결과와 이중 갈취 여부를 지속 추적하며 즉시 Phase 1에 착수해야 합니다.'
  };

  /* ------------------------------------------------------------------------
     Overview Modal Builder
     ------------------------------------------------------------------------ */
  function buildOverview() {
    overviewGrid.innerHTML = slides.map((s, i) => `
      <button class="ov-card" data-go="${i}" type="button">
        <div class="ov-num">SLIDE ${String(i + 1).padStart(2, '0')}</div>
        <div class="ov-title">${s.dataset.title || `슬라이드 ${i + 1}`}</div>
      </button>
    `).join('');
    overviewGrid.querySelectorAll('.ov-card').forEach(btn => {
      btn.addEventListener('click', () => {
        goToSlide(parseInt(btn.dataset.go, 10));
        toggleOverview(false);
      });
    });
  }
  buildOverview();

  /* ------------------------------------------------------------------------
     Core Navigation Engine
     ------------------------------------------------------------------------ */
  function updateCounter() {
    const n = currentIdx + 1;
    let extra = '';
    if (n === 3) extra = ` · ${simStep + 1}/${SIM_STEPS.length}`;
    if (n === 8) extra = ` · ${orgMode === 'asis' ? 'As-Is' : 'To-Be'}`;
    slideCounter.textContent = `${String(n).padStart(2, '0')} / ${totalSlides}${extra}`;
  }

  function goToSlide(idx, { resetInteractive = true } = {}) {
    stopSimAutoplay();
    currentIdx = Math.max(0, Math.min(totalSlides - 1, idx));

    slides.forEach((s, i) => {
      s.classList.remove('is-active', 'is-prev');
      if (i < currentIdx) s.classList.add('is-prev');
      if (i === currentIdx) s.classList.add('is-active');
    });

    const active = slides[currentIdx];
    deckShell.classList.toggle('theme-dark', active.dataset.theme === 'dark');
    const n = currentIdx + 1;
    progressFill.style.width = `${(n / totalSlides) * 100}%`;

    notesBody.innerHTML = NOTES[n] || '';
    overviewGrid.querySelectorAll('.ov-card').forEach((c, i) => {
      c.classList.toggle('is-current', i === currentIdx);
    });

    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#slide-${n}`);
    }

    if (n === 3 && resetInteractive) renderSimStep(0);
    if (n === 8 && resetInteractive) setOrgMode('asis');
    updateCounter();
  }

  function nextAction(skipSub = false) {
    const n = currentIdx + 1;
    if (!skipSub) {
      if (n === 3 && simStep < SIM_STEPS.length - 1) {
        stopSimAutoplay();
        renderSimStep(simStep + 1);
        return;
      }
      if (n === 8 && orgMode === 'asis') {
        setOrgMode('tobe');
        return;
      }
    }
    if (currentIdx < totalSlides - 1) goToSlide(currentIdx + 1);
  }

  function prevAction(skipSub = false) {
    const n = currentIdx + 1;
    if (!skipSub) {
      if (n === 3 && simStep > 0) {
        stopSimAutoplay();
        renderSimStep(simStep - 1);
        return;
      }
      if (n === 8 && orgMode === 'tobe') {
        setOrgMode('asis');
        return;
      }
    }
    if (currentIdx > 0) goToSlide(currentIdx - 1);
  }

  function toggleNotes(force) {
    const open = typeof force === 'boolean' ? force : !notesDrawer.classList.contains('is-open');
    notesDrawer.classList.toggle('is-open', open);
    notesBtn.classList.toggle('is-active', open);
  }

  function toggleOverview(force) {
    const open = typeof force === 'boolean' ? force : !overviewModal.classList.contains('is-open');
    overviewModal.classList.toggle('is-open', open);
    overviewBtn.classList.toggle('is-active', open);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  }

  prevBtn.addEventListener('click', () => prevAction(false));
  nextBtn.addEventListener('click', () => nextAction(false));
  notesBtn.addEventListener('click', () => toggleNotes());
  closeNotesBtn.addEventListener('click', () => toggleNotes(false));
  overviewBtn.addEventListener('click', () => toggleOverview());
  closeOverviewBtn.addEventListener('click', () => toggleOverview(false));
  fsBtn.addEventListener('click', toggleFullscreen);
  replayDeckBtn?.addEventListener('click', () => goToSlide(0));

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (overviewModal.classList.contains('is-open')) {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'g') toggleOverview(false);
      return;
    }
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case 'PageDown':
      case ' ':
      case 'Enter':
        e.preventDefault();
        nextAction(e.shiftKey);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
      case 'Backspace':
        e.preventDefault();
        prevAction(e.shiftKey);
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        goToSlide(totalSlides - 1);
        break;
      case 'n':
      case 'N':
        toggleNotes();
        break;
      case 'g':
      case 'G':
        toggleOverview();
        break;
      case 'f':
      case 'F':
        toggleFullscreen();
        break;
      case 'Escape':
        toggleNotes(false);
        break;
    }
  });

  // Hash navigation support
  window.addEventListener('hashchange', () => {
    const hm = window.location.hash.match(/^#slide-(\d+)$/);
    if (hm) {
      const idx = parseInt(hm[1], 10) - 1;
      if (idx !== currentIdx) goToSlide(idx);
    }
  });

  // Init from hash
  const m = window.location.hash.match(/^#slide-(\d+)$/);
  goToSlide(m ? parseInt(m[1], 10) - 1 : 0);
})();

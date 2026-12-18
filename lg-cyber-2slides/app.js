/* ==========================================================================
   LG그룹 사이버 침해 2장 동적 프레젠테이션 Engine (IBE 디자인 계승)
   ========================================================================== */

(() => {
  'use strict';

  const STAGE_W = 1440;
  const STAGE_H = 810;

  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  const progressFill = document.getElementById('progressFill');
  const slideCounter = document.getElementById('slideCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const notesBtn = document.getElementById('notesBtn');
  const closeNotesBtn = document.getElementById('closeNotesBtn');
  const fsBtn = document.getElementById('fsBtn');
  const notesDrawer = document.getElementById('notesDrawer');
  const notesBody = document.getElementById('notesBody');

  let currentIdx = 0;
  let simStep = 0;
  let playTimer = null;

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
     Slide 1: 6-Stage Cyberattack Progression Data (11/27 ~ 12/16)
     ------------------------------------------------------------------------ */
  const STEPS = [
    {
      date: 'STEP 1 · 11월 27일',
      tag: '확인 사실 + 전조 추정',
      tagCls: 'pill--warn',
      title: '전조 사고: LG엔솔 VARS 임직원 정보 유출',
      fact: '<b>확인 사실:</b> 외부 공격자가 API 호출을 조작해 LG엔솔 VARS에서 임직원 이름·사번·부서·이메일·내선번호 유출 → 12/3 통지 및 비밀번호 변경 조치.',
      hyp: '<b>추정 시나리오:</b> 유출 정보가 내부 관계도 파악·스피어피싱·관리자 계정 탈취로 연결됐을 가능성 제기(합동조사 확인 필요).',
      nodes: {
        ext: { s: 'warn', b: 'API 호출 조작' },
        mgmt: { s: 'normal', b: '정상 운영' },
        gate: { s: 'normal', b: '개방 상태' },
        ensol: { s: 'warn', b: 'VARS 정보 유출' },
        lge: { s: 'normal', b: '정상 운영' },
        etc: { s: 'normal', b: '정상 운영' }
      },
      beams: { 'ext-ensol': 'hyp', 'ext-cns': '', 'cns-ensol': '', 'cns-lge': '', 'cns-etc': '' }
    },
    {
      date: 'STEP 2 · 12월 6일 새벽',
      tag: '확인된 사실',
      tagCls: 'pill--soft',
      title: 'LG엔솔 랜섬웨어 징후 포착 & 글로벌 15공장 망 차단',
      fact: '<b>확인 사실:</b> 이상 징후 약 2시간 30분 뒤(07시경) 국내외 네트워크 전면 차단·KISA 신고. 6개국 12개 법인 15개 공장 가동 중단(일 추산 650억 원).',
      hyp: '<b>쟁점:</b> LG엔솔이 CNS보다 먼저 이상을 발견했으나 발견 순서=최초 침입 순서는 아니어서 최초 진입점은 조사 중.',
      nodes: {
        ext: { s: 'breach', b: '랜섬웨어 개시' },
        mgmt: { s: 'warn', b: '침투 의심 구간' },
        gate: { s: 'warn', b: '경계 미통제' },
        ensol: { s: 'breach', b: '15공장 중단·차단' },
        lge: { s: 'normal', b: '정상 운영' },
        etc: { s: 'normal', b: '정상 운영' }
      },
      beams: { 'ext-ensol': 'atk', 'ext-cns': 'hyp', 'cns-ensol': 'hyp', 'cns-lge': '', 'cns-etc': '' }
    },
    {
      date: 'STEP 3 · 12월 6일 11:42',
      tag: '확인된 사실',
      tagCls: 'pill--risk',
      title: 'LG CNS VDI 관리서버·스토리지 관리자 PW 변조 확인',
      fact: '<b>확인 사실:</b> 계열사 VDI 관리서버·스토리지 관리자 비밀번호가 이미 변경된 상태 확인 → 관리서버 중지, 스토리지 격리, 전 계열사 VDI 전면 차단.',
      hyp: '<b>전문가 분석(곽진 교수):</b> PW 변경 권한 계정이 탈취돼 데이터 전체 암호화·삭제가 가능했던 최상위 권한 침해.',
      nodes: {
        ext: { s: 'breach', b: '관리 권한 장악' },
        mgmt: { s: 'breach', b: '관리자 PW 변조' },
        gate: { s: 'safe', b: '전면 접속 차단' },
        ensol: { s: 'safe', b: '망 격리 유지' },
        lge: { s: 'normal', b: 'VDI 접속 차단' },
        etc: { s: 'safe', b: 'VDI 접속 차단' }
      },
      beams: { 'ext-ensol': '', 'ext-cns': 'atk', 'cns-ensol': 'blk', 'cns-lge': 'blk', 'cns-etc': 'blk' }
    },
    {
      date: 'STEP 4 · 12월 7일 오전',
      tag: '핵심 쟁점 (33h 공백)',
      tagCls: 'pill--warn',
      title: '일부 계열사 VDI 접속 재개 — 봉쇄·재개 판단 쟁점',
      fact: '<b>확인 사실:</b> 12/6 전면 차단 다음 날 오전 일부 계열사만 VDI 접속 재개. LG전자는 당일 오전까지 “침해 정황 미확인·선제 점검”으로 설명.',
      hyp: '<b>33시간 공백 쟁점:</b> 재개된 계열사 환경이 저녁 감염의 전파 경로였는지, 기잠복 악성코드의 예약 실행인지가 핵심 책임 분기점.',
      nodes: {
        ext: { s: 'breach', b: '확산·지속성 대기' },
        mgmt: { s: 'warn', b: '스토리지 격리' },
        gate: { s: 'warn', b: '일부 계열사 재개' },
        ensol: { s: 'safe', b: '복구 점검 중' },
        lge: { s: 'warn', b: '신뢰 경계 노출' },
        etc: { s: 'safe', b: '로컬 PC 전환' }
      },
      beams: { 'ext-ensol': '', 'ext-cns': 'hyp', 'cns-ensol': '', 'cns-lge': 'hyp', 'cns-etc': 'blk' }
    },
    {
      date: 'STEP 5 · 12월 7일 20:43',
      tag: '확인된 사실 (국회 신고서)',
      tagCls: 'pill--risk',
      title: 'LG전자 사내 서버 · 클라우드PC · 복구 백업 연쇄 감염',
      fact: '<b>확인 사실:</b> 20:43 발생 → 1시간 11분 만(21:54) 인지(12/8 신고). 국회 공개 신고서에 “계열사 VDI 통해 사내 서버·백업 감염”, 대응으로 계열사 IP 차단 명시.',
      hyp: '<b>구조적 시사점:</b> 사고 뒤에야 계열사 VDI IP를 막고 백업까지 감염 → 사전 신뢰 경계 부재 및 운영망-백업 미분리 노출.',
      nodes: {
        ext: { s: 'breach', b: '횡적 확산 성공' },
        mgmt: { s: 'breach', b: '전파 발판 지목' },
        gate: { s: 'breach', b: '계열사 VDI 경유' },
        ensol: { s: 'safe', b: '복구 진행 중' },
        lge: { s: 'breach', b: '서버·백업 감염' },
        etc: { s: 'safe', b: 'LGD차단·이노텍로컬' }
      },
      beams: { 'ext-ensol': '', 'ext-cns': '', 'cns-ensol': '', 'cns-lge': 'atk', 'cns-etc': 'blk' }
    },
    {
      date: 'STEP 6 · 12월 9~16일',
      tag: '확인된 사실',
      tagCls: 'pill--soft',
      title: '랜섬노트 발견 · 엔솔 공장 재가동 · 민관합동조사단 출범',
      fact: '<b>확인 사실:</b> 12/9 CNS 내부 서버 해커 메모 발견·엔솔 15공장 재가동 / 12/11 과기정통부·산업부·KISA 합동조사단 출범 / 12/15~16 국회서 LG전자 감염 공개.',
      hyp: '<b>후속 리스크:</b> 다크웹 이중 갈취 공개 여부, 배터리 R&D·파트너 NDA 유출 여부 및 대외 MSSP·금융권 신뢰 회복 과제.',
      nodes: {
        ext: { s: 'warn', b: '이중 갈취 모니터링' },
        mgmt: { s: 'safe', b: '랜섬노트·포렌식' },
        gate: { s: 'safe', b: '계열사 격리 착수' },
        ensol: { s: 'safe', b: '15공장 재가동 완료' },
        lge: { s: 'warn', b: 'VDI 차단·백업 복구' },
        etc: { s: 'safe', b: '업계 VDI 경보' }
      },
      beams: { 'ext-ensol': '', 'ext-cns': '', 'cns-ensol': 'blk', 'cns-lge': 'blk', 'cns-etc': 'blk' }
    }
  ];

  const sbDate = document.getElementById('sbDate');
  const sbTag = document.getElementById('sbTag');
  const sbTitle = document.getElementById('sbTitle');
  const sbFact = document.getElementById('sbFact');
  const sbHyp = document.getElementById('sbHyp');
  const tlBtns = Array.from(document.querySelectorAll('#tlStrip .tl-btn'));
  const playBtn = document.getElementById('playBtn');
  const v3dBtn = document.getElementById('v3dBtn');
  const v2dBtn = document.getElementById('v2dBtn');
  const isoWorld = document.getElementById('isoWorld');

  function renderStep(idx) {
    simStep = Math.max(0, Math.min(STEPS.length - 1, idx));
    const st = STEPS[simStep];

    sbDate.textContent = st.date;
    sbTag.textContent = st.tag;
    sbTag.className = `pill ${st.tagCls}`;
    sbTitle.textContent = st.title;
    sbFact.innerHTML = st.fact;
    sbHyp.innerHTML = st.hyp;

    Object.entries(st.nodes).forEach(([k, v]) => {
      const n = document.getElementById(`n-${k}`);
      const b = document.getElementById(`b-${k}`);
      if (n) n.setAttribute('data-state', v.s);
      if (b) b.textContent = v.b;
    });

    Object.entries(st.beams).forEach(([k, cls]) => {
      const p = document.getElementById(`bm-${k}`);
      if (!p) return;
      p.className.baseVal = `sbeam ${cls}`.trim();
      if (cls === 'atk') p.setAttribute('marker-end', 'url(#mRed)');
      else if (cls === 'hyp') p.setAttribute('marker-end', 'url(#mAmb)');
      else if (cls === 'blk') p.setAttribute('marker-end', 'url(#mTeal)');
      else p.removeAttribute('marker-end');
    });

    tlBtns.forEach((b, i) => b.classList.toggle('is-active', i === simStep));
    updateCounter();
  }

  function stopAutoplay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
      playBtn.textContent = '▶ 자동 재생';
      playBtn.classList.remove('is-active');
    }
  }

  playBtn.addEventListener('click', () => {
    if (playTimer) { stopAutoplay(); return; }
    if (simStep === STEPS.length - 1) renderStep(0);
    playBtn.textContent = '❚❚ 정지';
    playBtn.classList.add('is-active');
    playTimer = setInterval(() => {
      if (simStep < STEPS.length - 1) renderStep(simStep + 1);
      else stopAutoplay();
    }, 2600);
  });

  tlBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      stopAutoplay();
      renderStep(parseInt(btn.dataset.step, 10));
    });
  });

  v3dBtn.addEventListener('click', () => {
    isoWorld.classList.remove('view-flat');
    v3dBtn.classList.add('is-active');
    v2dBtn.classList.remove('is-active');
  });

  v2dBtn.addEventListener('click', () => {
    isoWorld.classList.add('view-flat');
    v2dBtn.classList.add('is-active');
    v3dBtn.classList.remove('is-active');
  });

  const NODE_MAP = { ext: 0, ensol: 1, mgmt: 2, gate: 3, lge: 4, etc: 4 };
  document.querySelectorAll('.snode').forEach(el => {
    el.addEventListener('click', () => {
      stopAutoplay();
      const t = NODE_MAP[el.dataset.node];
      if (typeof t === 'number') renderStep(t);
    });
  });

  renderStep(0);

  /* ------------------------------------------------------------------------
     Slide 2: Interactive Cause <-> Solution Cross-Highlight
     ------------------------------------------------------------------------ */
  const causeCards = Array.from(document.querySelectorAll('.c-card[data-target]'));
  const solPanels = Array.from(document.querySelectorAll('.sol-panel'));

  function setLinked(targetId, activeCard) {
    causeCards.forEach(c => c.classList.toggle('is-linked', c === activeCard));
    solPanels.forEach(p => p.classList.toggle('is-linked', p.id === targetId));
  }

  causeCards.forEach(card => {
    card.addEventListener('mouseenter', () => setLinked(card.dataset.target, card));
    card.addEventListener('mouseleave', () => setLinked(null, null));
    card.addEventListener('click', () => {
      const isAlready = card.classList.contains('is-linked');
      setLinked(isAlready ? null : card.dataset.target, isAlready ? null : card);
    });
  });

  /* ------------------------------------------------------------------------
     Speaker Notes (N Key)
     ------------------------------------------------------------------------ */
  const NOTES = {
    1: '<b>[1장 · 침해 경과 시뮬레이션]</b> 2026년 11/27 LG엔솔 VARS 전조 → 12/6 새벽 엔솔 15공장 망 차단(일 추산 650억) → 12/6 11:42 LG CNS VDI 관리서버·스토리지 관리자 PW 변조 확인 및 전면 차단 → 12/7 오전 일부 계열사 재개(33시간 공백) → 12/7 20:43 LG전자 사내 서버·백업 감염(1시간 11분 만에 인지) → 12/9 랜섬노트 발견·공장 재가동 → 12/11 민관합동조사단 출범 흐름을 6단계로 시연합니다. 확인된 사실과 추정을 명확히 구분해 설명하세요.',
    2: '<b>[2장 · AI 원인 진단과 구조적·조직적 대안]</b> LG CNS(302억/256명)와 LG전자(448억/277.1명)는 모두 CISO 권력지수 공동 2위(8.5점)였지만, 단일 공용 VDI(구조적 원인)와 사별 분절 책임·역량 편중·투입 지표 착시(조직적 원인)로 방어에 실패했습니다. 상단 원인 카드에 마우스를 올리면 하단 구조적 대안(PAW+JIT+FIDO2, 계열사 VDI 격리+ZTNA, 3-2-1-1-0+CISO 재개 게이트)과 조직적 대안(그룹 컨트롤타워, 퍼플랩 최우선 배치+제3자 감사, LG전자 CISO CEO 직속+CTO 내부 레드팀, 3,475억 위탁 SLA·AI 결과 KPI 전환)이 연동 강조됩니다.'
  };

  /* ------------------------------------------------------------------------
     Navigation Engine
     ------------------------------------------------------------------------ */
  function updateCounter() {
    const n = currentIdx + 1;
    const extra = n === 1 ? ` · ${simStep + 1}/${STEPS.length}` : '';
    slideCounter.textContent = `${n} / ${totalSlides}${extra}`;
  }

  function goToSlide(idx) {
    stopAutoplay();
    currentIdx = Math.max(0, Math.min(totalSlides - 1, idx));
    slides.forEach((s, i) => {
      s.classList.remove('is-active', 'is-prev');
      if (i < currentIdx) s.classList.add('is-prev');
      if (i === currentIdx) s.classList.add('is-active');
    });
    const n = currentIdx + 1;
    progressFill.style.width = `${(n / totalSlides) * 100}%`;
    notesBody.innerHTML = NOTES[n] || '';
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#slide-${n}`);
    }
    updateCounter();
  }

  function nextAction(skipSub = false) {
    if (!skipSub && currentIdx === 0 && simStep < STEPS.length - 1) {
      stopAutoplay();
      renderStep(simStep + 1);
      return;
    }
    if (currentIdx < totalSlides - 1) goToSlide(currentIdx + 1);
  }

  function prevAction(skipSub = false) {
    if (!skipSub && currentIdx === 0 && simStep > 0) {
      stopAutoplay();
      renderStep(simStep - 1);
      return;
    }
    if (currentIdx > 0) goToSlide(currentIdx - 1);
  }

  function toggleNotes(force) {
    const open = typeof force === 'boolean' ? force : !notesDrawer.classList.contains('is-open');
    notesDrawer.classList.toggle('is-open', open);
    notesBtn.classList.toggle('is-active', open);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  }

  prevBtn.addEventListener('click', () => prevAction(false));
  nextBtn.addEventListener('click', () => nextAction(false));
  notesBtn.addEventListener('click', () => toggleNotes());
  closeNotesBtn.addEventListener('click', () => toggleNotes(false));
  fsBtn.addEventListener('click', toggleFullscreen);

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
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
      case 'n':
      case 'N':
        toggleNotes();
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

  window.addEventListener('hashchange', () => {
    const hm = window.location.hash.match(/^#slide-(\d+)$/);
    if (hm) {
      const idx = parseInt(hm[1], 10) - 1;
      if (idx !== currentIdx) goToSlide(idx);
    }
  });

  const m = window.location.hash.match(/^#slide-(\d+)$/);
  goToSlide(m ? parseInt(m[1], 10) - 1 : 0);
})();

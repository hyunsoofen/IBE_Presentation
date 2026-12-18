/* ==========================================================================
   IBE 2-1 Dynamic HTML Presentation Engine
   - Responsive 16:9 stage auto-scaling
   - Keyboard / Touch / Hash navigation + multi-step builds (Slide 12 & 21)
   - Interactive 5-Chapter Orbital Compass
   - Slide 11 Tesla Flywheel cross-highlighting
   - Slide 12 63 -> 18 -> 7 interactive funnel
   - Slide 18 SkillHub animated counters
   - Slide 21 66-question infinite marquee wall + Quote reveal
   - Full PPTX Presenter Notes + Q&A 대비 + 13:10 live timer + Overview Grid
   ========================================================================== */

(() => {
  'use strict';

  const STAGE_W = 1440;
  const STAGE_H = 810;

  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  const stageViewport = document.getElementById('stageViewport');
  const deckShell = document.getElementById('deckShell');
  const progressFill = document.getElementById('progressFill');
  const slideCounter = document.getElementById('slideCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const spotModeBtn = document.getElementById('spotModeBtn');
  const overviewBtn = document.getElementById('overviewBtn');
  const notesBtn = document.getElementById('notesBtn');
  const fsBtn = document.getElementById('fsBtn');
  const notesDrawer = document.getElementById('notesDrawer');
  const notesBody = document.getElementById('notesBody');
  const overviewModal = document.getElementById('overviewModal');
  const overviewGrid = document.getElementById('overviewGrid');
  const closeOverviewBtn = document.getElementById('closeOverviewBtn');
  const replayBtn = document.getElementById('replayBtn');

  let currentIdx = 0; // 0-based
  let s11View = 'fleet'; // 'fleet' | 'autolabel'
  const ch4Views = { 14: 'case', 15: 'case', 16: 'case' }; // 'case' | 'engine'
  let s12Stage = 0;   // 0, 1, 2
  let s21QuoteOpen = false;
  let spotlightMode = true; // Sequential center-highlight -> dock mode (default ON)
  let currentSpotStep = 0;  // 1..N = spotlighting item k, N+1 = all docked full view

  /* ------------------------------------------------------------------------
     Complete Presenter Notes Extracted from IBE_2-1_발표자료.pptx
     ------------------------------------------------------------------------ */
  const SPEAKER_NOTES = {
    1: {
      timing: '0:00–0:15 · 15초',
      oneLiner: '지능은 빌리고, 노하우는 쌓는다.',
      body: '안녕하십니까. 저희 팀은 AI 시대에 기업과 개인이 어떻게 대응해야 하는지를 한 문장으로 답하려 합니다. 지능은 빌리고, 노하우는 쌓는다. 먼저 AI가 어디까지 왔는지 보겠습니다.'
    },
    2: {
      timing: '0:15–0:20 · 5초',
      oneLiner: '1장 도입 — AI의 현재와 확장 방향',
      body: '첫 번째 질문입니다. AI는 어디까지 왔고, 무엇으로 강해지고 있을까요.'
    },
    3: {
      timing: '0:20–1:10 · 50초',
      oneLiner: 'AI의 지능이 급격히 확장되면서 맡는 역할도 한 계단씩 넓어졌고, 올해 그 속도가 7배 빨라졌다.',
      body: 'AI는 다음 단어를 맞히는 기계입니다. 그 점수가 0.99에서 0.76까지 내려오는 동안 맡는 역할이 한 계단씩 넓어졌습니다. 말 상대에서 생각하는 조수까지 3년 넘게 두 계단이었는데, 올해에만 코더, 보안 전문가, 수학 연구자까지 세 계단을 올랐습니다. 이제 AI는 개인 교사, 변호사, 개발자, 연구원의 역할까지 맡습니다. 지난달에는 엿새 동안 167년 된 리만 가설의 증명이 Claude와 함께 나와 검증을 통과했고, 47년 된 난제의 증명안도 잇따라 나왔습니다. 대부분은 아직 사람의 검토 전입니다. 그럼 이 지능은 누가, 어떻게 만들고 있을까요.'
    },
    4: {
      timing: '1:10–2:05 · 55초',
      oneLiner: 'AI를 만드는 쪽은 전문가 데이터로 머리를 가르치고, 연결을 넓혀 손발을 화면 밖 실제 세상까지 달아 준다.',
      body: '먼저 머리입니다. 앞 장의 첫 두 계단은 공개된 글로 올랐지만, 공개된 기록은 바닥나고 있습니다. 그래서 AI 개발사는 전문가의 판단을 시간당 60에서 250달러에 삽니다. 전문가를 모아 주는 Mercor는 몸값이 200억 달러, Scale AI는 290억 달러입니다. 다음은 손발입니다. 연결이 넓어지며 AI는 메일을 읽는 데서 시작해 그림과 코드를 만들고, 결제와 광고 같은 돈이 오가는 일을 하고, 공장 업무에 연결되더니, BMW 공장에서는 로봇 안에 들어가 조립 라인에서 일했습니다. 다만 공장과 로봇은 아직 시작 단계로, 산업용 AI 에이전트 연구의 75%는 시험 단계에 있습니다. 머리도 손발도 만드는 쪽이 채우고, 우리는 그것을 누구나 같은 조건으로 빌립니다.',
      qa: 'OpenAI는 Meta의 Scale AI 투자 이전부터 거래를 줄여 왔음. Figure 수치는 자체 발표(시험 가동, 상용 도입 아님). GE Appliances -25%는 Google Cloud 소개 자료, Meta 광고 자동화는 WSJ 보도 기반 목표. Suno 700만 곡은 투자 유치 자료 기준. Mercor $200억은 ’26.11 Series D, Scale AI $290억은 Meta 49% 매입가($143억) 역산. 머큐리 $150/100여 명은 Bloomberg(’25.10).'
    },
    5: {
      timing: '2:05–2:10 · 5초',
      oneLiner: '2장 도입 — 모두가 같은 AI를 쓸 때 가치를 지키는 기업',
      body: '두 번째 질문입니다. 모두가 같은 AI를 빌려 쓰면, 어떤 기업이 가치를 지킬까요.'
    },
    6: {
      timing: '2:10–3:10 · 60초',
      oneLiner: 'AI를 도입한 기업은 평균이 되고, 아낀 몫은 새고, 공개된 지식만으로 하던 사업은 대체된다.',
      body: 'AI를 도입한 기업에서는 어떤 일이 생길까요. 먼저 평균이 됩니다. 같은 AI를 주면 못하던 쪽이 더 많이 올라 격차가 좁혀지고, AI로 큰 가치를 내는 기업은 7.5%뿐입니다. 다음으로 아낀 몫이 밖으로 샙니다. 고객은 같은 일을 25~30% 싸게 해 달라고 하고, 사용료는 AI 벤더로 갑니다. 경쟁사도 같은 AI를 쓰니 우리 회사에 남는 몫은 거의 없습니다. 마지막으로 지능을 파는 쪽이 직접 들어옵니다. AI 회사가 법률 플러그인을 내자 Thomson Reuters는 하루 만에 18% 빠졌습니다. 공개된 지식만으로 하던 사업은 대체됩니다. 그렇다면 같은 AI를 쓰고도 가치를 지킨 기업은 무엇이 달랐을까요. 두 회사로 확인해 보겠습니다.'
    },
    7: {
      timing: '3:10–3:50 · 40초',
      oneLiner: '무엇을 연결해 두느냐가 재설계를 정한다 — 같은 AI도 연결된 데이터와 도구가 있어야 일을 맡길 수 있다.',
      body: '1장에서 본 연결은 누구나 빌리지만, 무엇을 연결해 둘지는 회사 몫입니다. 결제 회사 Stripe와 PayPal은 둘 다 AI 코딩 도구를 씁니다. 차이는 연결입니다. Stripe는 결제 기록이 한 네트워크에 모여 있고, 사내 도구 500개 가까이를 서버 하나로 묶어 두었습니다. 그래서 자체 에이전트가 사람 손 없이 주 1,300건이 넘는 코드를 만들고, 사람은 리뷰만 합니다. PayPal은 인수한 회사마다 데이터가 따로 쌓여 400PB가 10여 개 시스템에 흩어졌습니다. 상용 도구로 개발자 한 명 한 명은 빨라졌지만, 데이터를 합쳤다고 발표한 것은 올해 2월입니다. AI만의 결과는 아니지만, 같은 1년 Stripe 기업가치는 74% 오르고 PayPal 주가는 47% 빠졌습니다.',
      qa: 'PayPal도 Cursor · Claude Code로 Java 앱 3,000개 업그레이드 6배 단축(’26.5) — 차이는 AI 유무가 아니라 연결 구조. Stripe Minions(’26.2) 주 1,300건+, MCP 도구 400~500개. PayPal 400PB·300PB+ 이전은 Google Cloud 블로그(’26.2.27). 카드 92%는 Stripe Radar 공식 페이지 수치.'
    },
    8: {
      timing: '3:50–4:35 · 45초',
      oneLiner: '재설계는 같았고, 격차는 먼저 쌓기 시작한 시간에서 남았다.',
      body: 'Morgan Stanley는 GPT-4로 어드바이저의 일을 다시 짜, 질문하면 AI가 사내 문서 10만 건에서 답하게 했습니다. JPMorgan도 같은 OpenAI 모델로 비슷한 도구를 만들었습니다. 재설계는 같았습니다. 차이는 시작 시점입니다. Morgan Stanley는 2023년 3월 자산관리 회사 중 처음 OpenAI와 손잡았고, JPMorgan이 도구를 낸 것은 1년 4개월 뒤입니다. 그동안 Morgan Stanley는 어드바이저의 실제 질문과 답을 매일 채점해 시험 문제로 쌓았습니다. 주가도 31% 대 15%로 갈렸습니다. AI만의 효과는 아니지만, 재설계는 따라 할 수 있어도 먼저 쌓은 시간은 바로 살 수 없습니다.',
      qa: 'JPMorgan LLM Suite는 ’24.7 OpenAI 모델로 시작, Coach AI는 자료 찾기 최대 95% 단축 · 자산관리 매출 +20%(’23→’24). Morgan Stanley 98% 사용 · 문서 접근 20%→80%는 OpenAI 사례. 사업 구성이 달라 주가 차이는 AI만의 결과가 아님.'
    },
    9: {
      timing: '4:35–4:40 · 5초',
      oneLiner: '3장 도입 — 노하우를 쌓는다',
      body: '세 번째 질문입니다. 무엇을, 어떻게 쌓아야 할까요.'
    },
    10: {
      timing: '4:40–5:10 · 30초',
      oneLiner: '쌓을 노하우는 인더스트리 Value Chain에서 Value(시장가격)를 높이거나 Cost(비용)를 낮추는 외부 모방 불가 독자 데이터다.',
      body: '그럼 무엇을 쌓아야 할까요. 두 가지 기준을 묻습니다. 첫째, 각 기업이 속한 인더스트리 Value Chain의 부가가치 안에서 Value(시장가격)를 높이거나 Cost(비용)를 낮추는가. 둘째, 외부에서 따라할 수 없는 독자적인 데이터인가. 음료 업계 매일유업이라면 신제품 배합·관능 평가로 시장가격을 높이고 원유 수급·콜드체인 예측으로 비용을 낮추는 자사 고유 이력이, 건설·건자재 업계 한일시멘트·아주산업·KCC라면 특수 배합·고단열 처방으로 Value를 높이고 킬른 불 조절·레미콘 배차·공정 수율로 Cost를 줄이는 우리 설비·현장만의 독자 데이터가 여기에 해당합니다. 무엇이 값진지 고르는 것은 사람의 몫입니다.',
      qa: '쌓을 데이터 고르기도 AI가 하지 않나? → 자기 업의 Value Chain에서 어디가 Value↑·Cost↓의 핵심인지 아는 사람이 AI를 그쪽으로 쓰는 것.'
    },
    11: {
      timing: '5:10–5:55 · 45초',
      oneLiner: '테슬라는 5대 트리거로 30초~1분 클립만 Wi-Fi 수집하고, 서버 오프라인 AI 4단계 자동 라벨링으로 예외 대응 주기를 수개월에서 며칠로 단축한다.',
      body: '그럼 노하우를 어떻게 저비용으로 쌓을까요. 테슬라는 모든 영상을 모으지 않습니다. 8개 카메라·센서를 로컬 버퍼에 덮어쓰다가 ① 운전자 개입 ② 쉐도우 모드 불일치 ③ 엔지니어 무선 캠페인(수배령) ④ 음성 피드백 ⑤ AEB·충돌경고 등 5가지 트리거 때만 전후 30초~1분 클립을 잘라, 주차 중 Wi-Fi로 동의 차량의 VIN을 분리해 익명 전송합니다. (자동 라벨링 탭 전환) 서버에서는 차량(0.03초 실시간)에서 못 돌리는 거대 오프라인 AI가 4단계로 정답지를 대량 생산합니다. ① 다중 주행 클립을 합쳐 NeRF로 3D 정적 환경을 복원하고 ② ‘미래 프레임’까지 보는 사후 분석(Hindsight)으로 4D 궤적과 Voxel 점유 공간을 역산하며 ③ 3D 벡터 라벨을 8개 카메라에 동시 재투영한 뒤 애매한 구간만 사람이 검수(HITL)합니다. ④ Cortex 클러스터의 End-to-End(FSD v12~14) 학습과 월드 모델 리플레이 검증을 거쳐 OTA로 배포하며, 새 예외 상황 대응 주기를 수개월에서 며칠 단위로 줄였습니다.',
      qa: '셀룰러 통신비 및 라벨링 인건비는? → 대용량 클립은 주차 중 Wi-Fi 백그라운드로만 전송(LTE는 소용량·긴급만)하고 VIN 분리 익명화 처리. 라벨링도 기하·추적은 오프라인 AI가 자동 생성하고, 확신도가 낮은 공사장 수신호·특이 표지판만 사람이 3D에서 살짝 수정하면 8개 카메라에 동시 반영됨.'
    },
    12: {
      timing: '5:55–6:35 · 40초',
      oneLiner: '모든 일을 다시 짤 수 있지만, 먼저 쌓을 일은 따로 있다.',
      body: '3장의 두 기준을 산업 전체에 대 보겠습니다. 영업, R&D, 생산 · 물류, 금융, 법무, 의료, 마케팅. AI로 다시 짤 수 있는 일은 이렇게 끝이 없고, 그 효율은 누구나 얻습니다. (클릭/Space) 결과 차이에 고객이 돈을 내고 공개되면 가치가 사라지는 일만 남기면 열여덟 개로 줄어듭니다. (클릭/Space) 그중 일하면 기록이 저절로 남고 현실이 채점하는 일, 일곱 개가 먼저 쌓을 일입니다. 4장에서는 이 중 세 가지를 보겠습니다.'
    },
    13: {
      timing: '6:35–6:40 · 5초',
      oneLiner: '4장 도입 — 테슬라식 저비용 루프와 자동 라벨링을 영업·R&D·생산에 이식한다',
      body: '네 번째 질문입니다. 3장에서 본 테슬라의 선별 트리거 수집과 오프라인 자동 라벨링 원리를 영업·R&D·생산 세 사례에 이식하면, 실제로 어떻게 저비용 노하우 엔진이 돌까요.'
    },
    14: {
      timing: '6:40–7:45 · 65초',
      oneLiner: 'Lumen은 영업 재설계 단위를 키웠고, 여기에 선별 트리거·사후(Hindsight) 자동 라벨링을 얹으면 고객 관계 노하우를 저비용으로 전 조직에 복제할 수 있다.',
      body: '미국 통신사 Lumen은 Copilot 조기 도입 후 사내 CRM을 연결해 고객 조사를 4시간에서 15분으로 줄이고 연 5천만 달러 가치를 만들었습니다. 다만 이 도구는 경쟁사도 살 수 있습니다. (저비용 노하우 엔진 탭 전환) 테슬라 원리를 영업에 옮기면 모든 미팅을 수동 정리할 필요가 없습니다. ① 업무 툴 자동 로깅 중 AI 제안서 대폭 수정·쉐도우 불일치·이탈 경보 등 5대 트리거가 걸린 상위 ~10% 딜만 선별 추출합니다. ② 30~90일 뒤 실제 계약·마진·재주문 결과를 결합해 오프라인 AI가 다중 접점 맥락과 승패 요인을 사후(Hindsight) 역산해 정답지를 만듭니다. ③ 추출된 승리 논리를 제안서·메일·브리핑에 동시 재투영하고, 확신도 낮은 사내 정치 맥락만 담당자가 10초 음성 검수(HITL)합니다. ④ 과거 실주 시나리오 수천 건에 가상 협상 리플레이 검증을 마친 모델만 전 영업망에 배포해, 분기 복기에서 주·일 단위 자동 진화로 단축합니다.',
      qa: '수치는 모두 Lumen · Microsoft 발표(5천만 달러는 추산, 연 3.5억 달러는 전사 AI 프로그램 전체 절감). 저비용 노하우 엔진 4단계 설계는 테슬라 Fleet Learning + Auto-Labeling 원리를 영업에 적용한 팀 제안.'
    },
    15: {
      timing: '7:45–8:50 · 65초',
      oneLiner: 'NotCo는 시식 평가를 되먹였고, 여기에 오차 트리거·다중 배치 사후 자동 라벨링을 얹으면 고비용 실물 실험·시식을 경계 후보에만 집중할 수 있다.',
      body: '칠레 식품 기업 NotCo는 성분 DB 위에서 AI(Giuseppe)가 식물성 배합을 제안하고 시식 평가를 되먹여 Kraft Heinz 합작 제품 개발을 24개월에서 8~10개월로 줄였습니다. (저비용 노하우 엔진 탭 전환) 테슬라 원리를 R&D에 이식하면 비싼 실험을 전부 수동 기록하지 않습니다. ① 전자저울·분석기 계측치를 자동 버퍼링하다가 AI 예측과 실측 편차가 큰 실패 배합·연구원 수동 보정·공정 이상 등 5대 트리거 배합만 선별 수집합니다. ② 서로 다른 원료 로트·공정의 다중 배치를 합쳐 3D 물성 지형도를 복원하고, 4주~6개월 뒤 유통기한·산화·재구매 결과를 사후(Hindsight) 역추적해 4D 정답지를 자동 부여합니다. ③ 성분-관능 라벨을 동시 재투영하고, 기기가 못 재는 미묘한 풍미·식감 경계만 셰프·훈련 패널이 검수(HITL)합니다. ④ 수만 개 조합을 가상 배합 시뮬레이션으로 먼저 검증한 뒤 상위 후보만 실물 실험으로 돌려 시행착오 비용을 대폭 줄입니다.',
      qa: '개발 기간은 회사 측 주장(외부 검증 아님). 맛의 최종 판단은 여전히 사람. 근거: The Spoon, Tech Brew(’21), Food Dive(’22.2 합작, ’25.4 라이선스). R&D 저비용 엔진 4단계는 테슬라 Auto-Labeling 원리 적용안.'
    },
    16: {
      timing: '8:50–10:00 · 70초',
      oneLiner: '아마존은 로봇·흐름·건물·관제로 확장했고, 여기에 엣지 30초 클립 추출·3D/4D 자동 라벨링을 적용하면 1대 라인의 실패 해결을 전 공장 플릿에 저비용 복제한다.',
      body: '아마존은 Kiva 로봇에서 작업 흐름(Sequoia, 75% 속도↑), 로봇 전용 5층 건물(Shreveport, 10배), 100만 대 AI 관제(DeepFleet, 이동시간 10% 개선)로 확장했습니다. 여전히 약 25% 품목은 사람이 개입하는 예외 구간입니다. (저비용 노하우 엔진 탭 전환) 테슬라 원리를 생산·물류에 이식하면 수만 시간 CCTV를 저장·라벨링할 필요가 없습니다. ① 로봇 카메라·촉각 센서를 엣지에 상시 덮어쓰다 작업자 개입·미스그립·신규 SKU 캠페인 등 5대 트리거 시 전후 30초 클립만 야간 유휴 사내망으로 전송해 저장·통신비를 95% 줄입니다. ② 오버헤드·손목 카메라와 촉각 데이터를 서버에서 정합해 3D Voxel을 복원하고 전후 프레임 사후 분석(Hindsight)으로 파지 실패 4D 궤적을 역산합니다. ③ 3D 파지 라벨을 다각도·관절 좌표에 동시 재투영하고, 미등록 포장 파손·이물질만 엔지니어가 클릭 검수(HITL)합니다. ④ 디지털 트윈에서 수만 회 리플레이 검증을 통과한 모델만 전 라인 플릿에 OTA 동시 배포해 수개월 걸리던 현장 튜닝을 며칠 단위로 압축합니다.',
      qa: '수치는 아마존 자체 발표. Vulcan 75%는 품목 유형 보도 기준. 근거: Amazon(Sequoia ’23, DeepFleet ’25.7, 차세대 Proteus ’26.6), TechCrunch(’24). 생산/물류 저비용 엔진 4단계는 테슬라 Fleet Learning + Auto-Labeling 원리 적용안.'
    },
    17: {
      timing: '10:00–10:05 · 5초',
      oneLiner: '5장 도입 — 개인의 준비',
      body: '마지막 질문입니다. 이제 개인의 차례입니다. 개인은 무엇을 준비해야 할까요.'
    },
    18: {
      timing: '10:05–10:45 · 40초',
      oneLiner: '연결과 실행은 빌리고, 내 판단 기준과 고친 이유만 쌓인다.',
      body: '해외 AI 파트너사 A사와의 계약서 작성을 예로 들겠습니다. 메일·채팅·화상회의·녹음·OneDrive 연결과 초안 작성까지는 누구나 빌려 씁니다. 차이는 그다음입니다. IP·데이터 조항 기준을 SKILL.md 한 장으로 적고, AI 초안을 고칠 때마다 이유를 한 줄씩 더합니다. 이를 회사 단위로 모으면 LG전자 SkillHub처럼 889개 Skill, 24,468시간 절감 자산이 됩니다.'
    },
    19: {
      timing: '10:45–11:25 · 40초',
      oneLiner: '시간의 제약에서 풀려나면 더 넓게, 더 깊게 일할 수 있다.',
      body: 'Skill로 반복 업무를 맡기면 선적계획 1.5일→0.5일, 카피 검수 27일→3일, BSP 리뷰 30시간→10분으로 줄어듭니다. 풀린 시간은 넓게(Anthropic 27%가 AI 없이는 못 했을 일, 분업의 되감기) 그리고 깊게(더 깊은 판단과 고객 성과) 쓰입니다. Skill로 쓰고, 직접 끝까지 하고, 발행하고 이름을 걸어야 합니다.'
    },
    20: {
      timing: '11:25–12:10 · 45초',
      oneLiner: '헤어질 결심을 인정하고, 나만의 Create로 준비해, 기여를 나누는 구조로 다시 만난다.',
      body: 'AI로 일이 Skill이 되면 노하우를 쥐고 자리를 지키던 옛 계약은 끝납니다. 나의 일은 Skill로 회사에 넘기고, AI로 혼자서도 만들 수 있는 지금 나만의 Create로 깊이를 쌓습니다(미국 1인 창업 23.7%→36.3%, Base44 6개월 $8,000만 매각). 그리고 직무발명 보상(LG전자 연 3천억+ IP, 억 단위 보상)을 Skill·Create로 넓혀 회사와 개인이 오래 함께 가는 구조를 제안합니다.',
      qa: '근거: Carta Solo Founders Report 2025, TechCrunch(Base44 ’25.6, 매각 시 직원 8명), 발명진흥법 제15조. LG전자 IP/특허 보상 사례는 사내 정보.'
    },
    21: {
      timing: '12:10–12:40 · 30초',
      oneLiner: '고민의 시작도, 끝도 질문이다.',
      body: '(질문이 올라가는 동안) 오늘 이야기는 결국 질문이었습니다. AI에게 무엇을 맡길까, 나만의 노하우는 무엇인가, 그리고 풀린 시간으로 어디로 갈까. (클릭/Space) 건축가 비야케 잉엘스는 말합니다. 우리는 질문이 데려가는 곳에 있다고. 답은 AI가 찾습니다. 다음 질문은 우리가 이어 갑니다.'
    },
    22: {
      timing: '12:40–13:10 · 30초',
      oneLiner: '지능은 빌리고, 노하우는 쌓고, 미래는 묻는다.',
      body: '정리하겠습니다. 지능은 AI가 대체하니 빌리고, 노하우는 AI에 줘도 다음 판단은 사람이 만드니 쌓고, 어디로 갈지는 아무도 대신 묻지 않으니 우리가 묻습니다. 그리고 회사와 개인은 기여를 나누는 구조로 다시 만납니다. 다음 주 월요일, AI 결과를 고친 이유 한 줄부터 남겨 보시기 바랍니다. 감사합니다.'
    }
  };

  /* ------------------------------------------------------------------------
     Slide 21: 66 Questions across 3 Infinite Scrolling Pillars
     ------------------------------------------------------------------------ */
  const QUESTIONS = [
    [
      'AI에게 무엇을 맡길까?', '내 일 중 AI가 먼저 가져갈 것은?', '이 보고서, 처음부터 AI로 짠다면?',
      'AI의 답을 그대로 믿어도 될까?', '어떤 도구를 AI에 연결해 둘까?', '오늘 Skill로 쓸 반복 업무는?',
      'AI가 틀리는 곳은 어디인가?', '회의 정리에 쓰던 2시간은 어디로?', '경쟁사도 같은 AI를 쓴다면?',
      '이 일에 사람이 꼭 필요한 이유는?', 'AI에게 맡기지 말아야 할 것은?', '내 판단 기준을 AI가 읽게 하려면?',
      '아낀 몫이 가격 인하로 새지 않으려면?', '다음에 연결할 앱은?', 'AI에게 더 잘 물으려면?',
      '이 결정을 AI가 했다면?', 'AI 사용료보다 큰 가치는?', '신입이 하던 일은 이제 누가 하나?',
      '이 숫자를 AI는 어디서 가져왔나?', 'AI가 대신 못 하는 대화는?', 'AI와 일하는 법은 누가 가르치나?',
      '오늘 AI가 고친 내 문장은?'
    ],
    [
      '나만의 노하우는 무엇인가?', '고객이 돈을 내는 내 판단은?', '공개되면 사라지는 우리 기록은?',
      'AI 결과를 고친 이유를 남겼나?', '우리 회사의 테슬라 루프는 어디에?', '일하면 저절로 남는 기록은?',
      '현실이 채점해 주는 결과는?', '담당자가 바뀌면 사라지는 것은?', '베테랑의 감을 어떻게 남길까?',
      '실패한 실험은 어디에 쌓이나?', '거절당한 이유는 누가 기억하나?', '우리 가마에만 맞는 답은?',
      '쌓은 노하우는 몇 번 다시 쓰였나?', '평균이 되지 않으려면 무엇을 쌓을까?', '먼저 쌓기 시작한 사람은 누구인가?',
      '우리 데이터는 어디에 흩어져 있나?', '루프의 가장 낮은 칸은 어디인가?', '내 Skill을 옆 부서도 쓸 수 있을까?',
      '노하우를 나누면 무엇이 남나?', '쓸수록 커지는 것은 무엇인가?', '3년 뒤에도 남을 기록은?',
      '이 기록은 누가 다시 볼까?'
    ],
    [
      '풀린 시간으로 어디로 갈까?', '5년 뒤 내 직함은 무엇일까?', '처음부터 끝까지 맡을 일은?',
      '내 노하우를 사 줄 곳은 어디인가?', '돈이 몰리는 곳은 어디인가?', '시급이 매겨지기 시작한 노하우는?',
      '새로 생긴 채용 공고의 이름은?', '고령화로 무엇이 바뀌나?', '로봇이 배울 내 동작은?',
      '전문 분야 밖에서 해 볼 일은?', '더 깊게 판단할 문제는?', '내 이름을 걸 결과물은?',
      '이 조건 자체가 바뀐다면?', '아직 채워지지 않은 수요는?', '우리 회사가 열 새 시장은?',
      'AI 시대에 나는 무엇으로 증명하나?', '다음 일에 들고 갈 크레딧은?', 'AI가 없었다면 하지 않았을 일은?',
      '내가 가르칠 수 있는 AI는?', '10년 뒤 이 발표를 다시 본다면?', '질문을 멈추지 않으려면?',
      '그리고, 다음 질문은?'
    ]
  ];

  /* ------------------------------------------------------------------------
     Responsive 16:9 Stage Scaling
     ------------------------------------------------------------------------ */
  function updateScale() {
    const pad = 0;
    const scaleX = (window.innerWidth - pad) / STAGE_W;
    const scaleY = (window.innerHeight - pad) / STAGE_H;
    const scale = Math.min(scaleX, scaleY);
    document.documentElement.style.setProperty('--stage-scale', scale.toFixed(4));
  }
  window.addEventListener('resize', updateScale);
  updateScale();

  /* ------------------------------------------------------------------------
     Build 5-Chapter Orbital Compass SVGs (Slides 2, 5, 9, 13, 17)
     ------------------------------------------------------------------------ */
  const CHAPTER_SLIDE_MAP = { 1: 1, 2: 4, 3: 8, 4: 12, 5: 16 }; // 0-based indices of slides 2,5,9,13,17
  const COMPASS_ANGLES = [-90, -18, 54, 126, 198]; // 5 pentagon points clockwise from top

  document.querySelectorAll('[data-compass]').forEach(container => {
    const activeCh = parseInt(container.getAttribute('data-compass'), 10);
    const r = 132;
    const cx = 170;
    const cy = 170;

    let nodesSvg = '';
    for (let i = 1; i <= 5; i++) {
      const rad = (COMPASS_ANGLES[i - 1] * Math.PI) / 180;
      const x = cx + r * Math.cos(rad);
      const y = cy + r * Math.sin(rad);
      const isCur = i === activeCh;
      const isPast = i < activeCh;

      nodesSvg += `
        <g class="compass-node-btn" data-jump-ch="${i}" style="cursor:pointer">
          ${isCur ? `<circle class="compass-active-halo" cx="${x}" cy="${y}" r="26" fill="rgba(196,181,245,0.24)" style="transform-origin:${x}px ${y}px" />` : ''}
          <circle cx="${x}" cy="${y}" r="${isCur ? 19 : 15}"
            fill="${isCur ? '#7d3ed5' : (isPast ? '#3d345c' : '#232538')}"
            stroke="${isCur ? '#ffffff' : 'rgba(196,181,245,0.45)'}"
            stroke-width="${isCur ? 3 : 1.5}" />
          <text class="compass-node-label" x="${x}" y="${y}" dominant-baseline="central" text-anchor="middle"
            font-size="${isCur ? 15 : 13}" font-weight="800"
            fill="${isCur ? '#ffffff' : (isPast ? '#c4b5f5' : '#8d91ab')}"
            style="transform-origin:${x}px ${y}px">${i}</text>
        </g>`;
    }

    container.innerHTML = `
      <svg viewBox="0 0 340 340" aria-label="5개 장 진행도 중 ${activeCh}장">
        <circle class="compass-outer-ring" cx="${cx}" cy="${cy}" r="160" fill="none" stroke="rgba(196,181,245,0.14)" stroke-width="1.2" stroke-dasharray="4 10" />
        <circle cx="${cx}" cy="${cy}" r="88" fill="#212336" stroke="rgba(196,181,245,0.18)" stroke-width="1.5" />
        <g class="compass-orbit-group">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(196,181,245,0.34)" stroke-width="2.2" stroke-dasharray="7 7" />
          ${nodesSvg}
        </g>
      </svg>
      <div class="compass-center">
        <span class="compass-num">${activeCh}</span>
        <span class="compass-total">/ 5</span>
      </div>`;

    container.querySelectorAll('[data-jump-ch]').forEach(g => {
      g.addEventListener('click', (e) => {
        e.stopPropagation();
        const ch = parseInt(g.getAttribute('data-jump-ch'), 10);
        goToSlide(CHAPTER_SLIDE_MAP[ch]);
      });
    });
  });

  /* ------------------------------------------------------------------------
     Populate Slide 21 Question Wall (Doubled for seamless infinite scroll)
     ------------------------------------------------------------------------ */
  QUESTIONS.forEach((list, idx) => {
    const col = document.getElementById(`qCol${idx + 1}`);
    if (!col) return;
    const html = [...list, ...list].map(q => `<div class="q-item">${q}</div>`).join('');
    col.innerHTML = html;
  });

  const quoteOverlay = document.getElementById('quoteOverlay');
  const toggleQuoteBtn = document.getElementById('toggleQuoteBtn');
  function setSlide21Quote(open) {
    s21QuoteOpen = open;
    quoteOverlay.classList.toggle('is-visible', open);
    toggleQuoteBtn.textContent = open ? '질문의 벽 다시 보기' : '클릭 또는 Space 키로 인용구 보기';
    if (typeof updateCounter === 'function') updateCounter();
  }
  toggleQuoteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setSlide21Quote(!s21QuoteOpen);
  });
  quoteOverlay.addEventListener('click', (e) => {
    if (e.target === quoteOverlay) setSlide21Quote(false);
  });

  /* ------------------------------------------------------------------------
     Slide 11 — Cross-highlight Flywheel Nodes & Dual View (Fleet / Auto-Labeling)
     ------------------------------------------------------------------------ */
  const fwNodes = document.querySelectorAll('.fw-node[data-fw]');
  const diagItems = document.querySelectorAll('.diag-item[data-fw]');
  const s11Body = document.getElementById('s11Body');
  const s11Vtabs = document.querySelectorAll('#s11ViewTabs .s11-vtab');
  const s11ViewBtns = document.querySelectorAll('button[data-s11-view]');

  function setFwHighlight(step) {
    fwNodes.forEach(n => n.classList.toggle('is-lit', n.dataset.fw === step));
    diagItems.forEach(d => d.classList.toggle('is-lit', d.dataset.fw === step));
  }

  [...fwNodes, ...diagItems].forEach(el => {
    el.addEventListener('mouseenter', () => setFwHighlight(el.dataset.fw));
    el.addEventListener('mouseleave', () => setFwHighlight(null));
  });

  function setSlide11View(view, { resetSpot = false, silent = false } = {}) {
    s11View = view === 'autolabel' ? 'autolabel' : 'fleet';
    if (s11Body) s11Body.setAttribute('data-s11-view', s11View);
    s11Vtabs.forEach(tab => tab.classList.toggle('is-active', tab.dataset.s11View === s11View));

    if (silent) return;

    const slide11 = slides[10];
    if (currentIdx === 10 && slide11) {
      if (s11View === 'autolabel') {
        clearSpotClasses(slide11);
        currentSpotStep = 0;
      } else if (spotlightMode) {
        const items = getSpotItems(slide11);
        const targetStep = resetSpot ? 1 : items.length + 1;
        applySpotStep(slide11, targetStep, { immediate: !resetSpot });
      } else {
        clearSpotClasses(slide11);
        currentSpotStep = 0;
      }
    }
    if (typeof updateCounter === 'function') updateCounter();
  }

  s11ViewBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setSlide11View(btn.dataset.s11View);
    });
  });

  /* ------------------------------------------------------------------------
     Slides 14, 15, 16 — Chapter 4 Dual View (Redesign Case / Low-Cost Engine)
     ------------------------------------------------------------------------ */
  function setCh4View(slideNum, view, { resetSpot = false, silent = false } = {}) {
    if (!(slideNum in ch4Views)) return;
    const nextView = view === 'engine' ? 'engine' : 'case';
    ch4Views[slideNum] = nextView;

    const body = document.getElementById(`dvBody${slideNum}`);
    if (body) body.setAttribute('data-dv-view', nextView);

    const tabs = document.querySelectorAll(`[data-dv-tabs="${slideNum}"] .s11-vtab`);
    tabs.forEach(tab => tab.classList.toggle('is-active', tab.dataset.dvSet === nextView));

    if (silent) return;

    const slideEl = slides[slideNum - 1];
    if (currentIdx === slideNum - 1 && slideEl) {
      if (nextView === 'engine') {
        clearSpotClasses(slideEl);
        currentSpotStep = 0;
      } else if (spotlightMode) {
        const items = getSpotItems(slideEl);
        const targetStep = resetSpot ? 1 : items.length + 1;
        applySpotStep(slideEl, targetStep, { immediate: !resetSpot });
      } else {
        clearSpotClasses(slideEl);
        currentSpotStep = 0;
      }
    }
    if (typeof updateCounter === 'function') updateCounter();
  }

  document.querySelectorAll('button[data-dv-target]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetNum = parseInt(btn.dataset.dvTarget, 10);
      setCh4View(targetNum, btn.dataset.dvSet);
    });
  });

  function isSecondaryDualView(slideNum) {
    if (slideNum === 11) return s11View === 'autolabel';
    if (slideNum in ch4Views) return ch4Views[slideNum] === 'engine';
    return false;
  }

  /* ------------------------------------------------------------------------
     Slide 12 — Interactive 63 -> 18 -> 7 Funnel Controls
     ------------------------------------------------------------------------ */
  const s12Matrix = document.getElementById('s12Matrix');
  const s12Tabs = document.querySelectorAll('#s12Tabs .s12-tab');
  const s12Cards = document.querySelectorAll('#s12Summary .funnel-card');

  function setSlide12Stage(stage) {
    s12Stage = Math.max(0, Math.min(2, stage));
    s12Matrix.setAttribute('data-stage', String(s12Stage));
    s12Tabs.forEach((tab, i) => tab.classList.toggle('is-active', i === s12Stage));
    s12Cards.forEach((card, i) => {
      card.classList.toggle('is-current', i === s12Stage);
      card.classList.toggle('is-dim', i > s12Stage);
    });
    if (typeof updateCounter === 'function') updateCounter();
  }

  [...s12Tabs, ...s12Cards].forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      setSlide12Stage(parseInt(el.getAttribute('data-set-stage'), 10));
    });
  });

  /* ------------------------------------------------------------------------
     Slide 18 — Animated SkillHub Counters
     ------------------------------------------------------------------------ */
  function animateSkillHubCounters() {
    const nums = document.querySelectorAll('[data-slide="18"] .sh-num[data-count]');
    nums.forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 900;
      const start = performance.now();

      function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        el.textContent = val.toLocaleString('ko-KR') + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* ------------------------------------------------------------------------
     Slide Overview Grid Builder
     ------------------------------------------------------------------------ */
  function buildOverviewGrid() {
    overviewGrid.innerHTML = slides.map((slide, i) => {
      const num = String(i + 1).padStart(2, '0');
      const title = slide.dataset.title || `슬라이드 ${i + 1}`;
      const isChapter = slide.dataset.theme === 'dark';
      const note = SPEAKER_NOTES[i + 1];
      return `
        <button class="ov-card ${isChapter ? 'is-chapter' : ''}" data-go="${i}" type="button">
          <div class="ov-num"><span>SLIDE ${num}</span><span>${note ? note.timing.split('·')[1]?.trim() || '' : ''}</span></div>
          <div class="ov-title">${title}</div>
        </button>`;
    }).join('');

    overviewGrid.querySelectorAll('.ov-card').forEach(btn => {
      btn.addEventListener('click', () => {
        goToSlide(parseInt(btn.dataset.go, 10));
        toggleOverview(false);
      });
    });
  }
  buildOverviewGrid();

  function updateOverviewHighlight() {
    overviewGrid.querySelectorAll('.ov-card').forEach((c, i) => {
      c.classList.toggle('is-current', i === currentIdx);
    });
  }

  /* ------------------------------------------------------------------------
     Presenter Notes Renderer & 13:10 Live Timer
     ------------------------------------------------------------------------ */
  function renderNotes(slideNum) {
    const n = SPEAKER_NOTES[slideNum];
    if (!n) {
      notesBody.innerHTML = '<p>노트가 없습니다.</p>';
      return;
    }
    notesBody.innerHTML = `
      <div class="notes-timing-pill">${n.timing}</div>
      <div class="notes-oneliner">한 줄: ${n.oneLiner}</div>
      <p>${n.body}</p>
      ${n.qa ? `<div class="notes-qa"><b>[Q&amp;A 대비]</b> ${n.qa}</div>` : ''}
    `;
  }

  let timerSec = 0;
  let timerRunning = false;
  let timerInterval = null;
  const timerDisplay = document.getElementById('timerDisplay');
  const timerToggleBtn = document.getElementById('timerToggleBtn');
  const timerResetBtn = document.getElementById('timerResetBtn');

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s} / 13:10`;
  }

  timerToggleBtn.addEventListener('click', () => {
    timerRunning = !timerRunning;
    timerToggleBtn.textContent = timerRunning ? '일시정지' : '시작';
    if (timerRunning) {
      timerInterval = setInterval(() => {
        timerSec += 1;
        timerDisplay.textContent = formatTime(timerSec);
      }, 1000);
    } else {
      clearInterval(timerInterval);
    }
  });

  timerResetBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    timerRunning = false;
    timerSec = 0;
    timerToggleBtn.textContent = '시작';
    timerDisplay.textContent = formatTime(0);
  });

  /* ------------------------------------------------------------------------
     Sequential Center-Spotlight -> Smooth Dock FLIP Engine
     (Applies to all content slides with [data-spot]; excludes dividers/cover)
     ------------------------------------------------------------------------ */
  function getSpotItems(slide) {
    return Array.from(slide.querySelectorAll('[data-spot]'))
      .sort((a, b) => parseInt(a.dataset.spot, 10) - parseInt(b.dataset.spot, 10));
  }

  // Inject backdrop & step indicator pill into every spotlight-capable content slide
  slides.forEach(slide => {
    const items = getSpotItems(slide);
    if (!items.length) return;
    const inner = slide.querySelector('.slide-inner');
    if (!inner) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'spot-backdrop';
    backdrop.title = '클릭하여 현재 항목을 제자리에 배치하고 다음 단계로 이동';
    backdrop.addEventListener('click', (e) => {
      e.stopPropagation();
      nextAction(false);
    });
    inner.appendChild(backdrop);

    const pill = document.createElement('div');
    pill.className = 'spot-step-pill';
    pill.innerHTML = '<span class="dot"></span><span class="txt"></span>';
    inner.appendChild(pill);

    items.forEach((el, idx) => {
      el.addEventListener('click', (e) => {
        if (!spotlightMode || !slide.classList.contains('is-active')) return;
        // Let interactive links/buttons inside a spotlighted card still behave normally
        if (e.target.closest('button, a')) return;
        e.stopPropagation();
        if (el.classList.contains('spot-active')) {
          nextAction(false);
        } else if (el.classList.contains('spot-docked')) {
          // Allow clicking any docked card to re-highlight it in center (great for Q&A)
          applySpotStep(slide, idx + 1, { fromDocked: true });
        }
      });
    });
  });

  function computeSpotGeometry(slide, items) {
    const slideRect = slide.getBoundingClientRect();
    if (!slideRect.width) return;
    const effScale = slideRect.width / STAGE_W;

    const header = slide.querySelector('.slide-header');
    const headerBottom = header
      ? (header.getBoundingClientRect().bottom - slideRect.top) / effScale
      : 120;

    const topBound = headerBottom + 12;
    const bottomBound = 794; // Clear above floating HUD (starts at ~808 in stage coords)
    const targetCX = STAGE_W / 2;
    const targetCY = (topBound + bottomBound) / 2;
    const maxW = 1360;
    const maxH = Math.max(300, bottomBound - topBound - 12);

    // Measure untransformed natural boxes synchronously (override stylesheet !important cleanly)
    items.forEach(el => {
      el.style.setProperty('transition', 'none', 'important');
      el.style.setProperty('transform', 'none', 'important');
      const r = el.getBoundingClientRect();
      el.style.removeProperty('transform');
      el.style.removeProperty('transition');

      const x = (r.left - slideRect.left) / effScale;
      const y = (r.top - slideRect.top) / effScale;
      const w = r.width / effScale;
      const h = r.height / effScale;
      if (w < 4 || h < 4) return;

      const padMargin = el.classList.contains('spot-surface') ? 32 : 8;
      const fitW = (maxW - padMargin) / w;
      const fitH = (maxH - padMargin) / h;
      const scale = Math.max(1.0, Math.min(1.48, fitW, fitH));

      const cx = x + w / 2;
      const cy = y + h / 2;
      const dx = targetCX - cx;
      const dy = targetCY - cy;

      el.style.setProperty('--spot-tx', `${dx.toFixed(1)}px`);
      el.style.setProperty('--spot-ty', `${dy.toFixed(1)}px`);
      el.style.setProperty('--spot-scale', scale.toFixed(3));
    });
  }

  function clearSpotClasses(slide) {
    slide.classList.remove('spot-enabled', 'has-spot-active');
    getSpotItems(slide).forEach(el => {
      el.classList.remove('spot-pending', 'spot-pre-enter', 'spot-active', 'spot-docked', 'spot-docking');
    });
  }

  function applySpotStep(slide, step, { immediate = false, fromDocked = false } = {}) {
    const items = getSpotItems(slide);
    if (!items.length || !spotlightMode) {
      clearSpotClasses(slide);
      currentSpotStep = 0;
      updateCounter();
      return;
    }

    const total = items.length;
    const clampedStep = Math.max(1, Math.min(total + 1, step));
    currentSpotStep = clampedStep;

    slide.classList.add('spot-enabled');
    const isHighlighting = clampedStep <= total;
    slide.classList.toggle('has-spot-active', isHighlighting);

    const pillTxt = slide.querySelector('.spot-step-pill .txt');
    if (pillTxt && isHighlighting) {
      pillTxt.textContent = `단계 ${clampedStep} / ${total} · 클릭 또는 Space로 제자리 배치`;
    }

    // Recompute exact center-to-slot geometry before moving
    computeSpotGeometry(slide, items);

    items.forEach((el, idx) => {
      const order = idx + 1;
      const wasActive = el.classList.contains('spot-active');
      const wasPending = el.classList.contains('spot-pending') || (!wasActive && !el.classList.contains('spot-docked'));

      el.classList.remove('spot-pending', 'spot-pre-enter', 'spot-active', 'spot-docked');

      if (order < clampedStep) {
        // Docked cleanly in its natural slot
        el.classList.add('spot-docked');
        if (wasActive && !immediate) {
          el.classList.add('spot-docking');
          clearTimeout(el._dockTimer);
          el._dockTimer = setTimeout(() => el.classList.remove('spot-docking'), 660);
        }
      } else if (order === clampedStep) {
        // Highlighted large in center
        if (wasPending && !fromDocked && !immediate) {
          // Bloom smoothly right at the center rather than flying from an invisible slot
          el.classList.add('spot-pre-enter');
          void el.offsetWidth;
          requestAnimationFrame(() => {
            if (currentSpotStep === order && slide.classList.contains('is-active')) {
              el.classList.remove('spot-pre-enter');
              el.classList.add('spot-active');
            }
          });
        } else {
          el.classList.add('spot-active');
        }
      } else {
        // Pending future step
        el.classList.add('spot-pending');
      }
    });

    // Trigger SkillHub live counter animation right when Step 5 spotlights on Slide 18
    if (parseInt(slide.dataset.slide, 10) === 18 && clampedStep === 5) {
      animateSkillHubCounters();
    }

    updateCounter();
  }

  function toggleSpotlightMode(force) {
    spotlightMode = typeof force === 'boolean' ? force : !spotlightMode;
    spotModeBtn?.classList.toggle('is-active', spotlightMode);
    const activeSlide = slides[currentIdx];
    const items = getSpotItems(activeSlide);
    const slideNum = currentIdx + 1;
    if (!spotlightMode) {
      slides.forEach(clearSpotClasses);
      currentSpotStep = 0;
      if (slideNum === 18) animateSkillHubCounters();
      updateCounter();
    } else if (items.length && !isSecondaryDualView(slideNum)) {
      applySpotStep(activeSlide, 1, { immediate: false });
    } else {
      updateCounter();
    }
  }

  spotModeBtn?.addEventListener('click', () => toggleSpotlightMode());

  // Keep spotlight geometry accurate on window resize
  window.addEventListener('resize', () => {
    const activeSlide = slides[currentIdx];
    if (spotlightMode && activeSlide && activeSlide.classList.contains('has-spot-active')) {
      const items = getSpotItems(activeSlide);
      if (items.length) computeSpotGeometry(activeSlide, items);
    }
  });

  /* ------------------------------------------------------------------------
     Core Navigation Engine
     ------------------------------------------------------------------------ */
  function updateCounter() {
    const slideNum = currentIdx + 1;
    const activeSlide = slides[currentIdx];
    const spotItems = activeSlide ? getSpotItems(activeSlide) : [];
    let extra = '';

    if (slideNum === 11 && s11View === 'autolabel') {
      extra = ' · Auto-Labeling';
    } else if (slideNum in ch4Views && ch4Views[slideNum] === 'engine') {
      extra = ' · 노하우 엔진';
    } else if (slideNum === 12) {
      extra = ` · ${s12Stage + 1}/3`;
    } else if (slideNum === 21) {
      extra = ` · ${s21QuoteOpen ? 2 : 1}/2`;
    } else if (spotlightMode && spotItems.length) {
      extra = currentSpotStep <= spotItems.length
        ? ` · ${currentSpotStep}/${spotItems.length}`
        : ' · 전체';
    }
    slideCounter.textContent = `${String(slideNum).padStart(2, '0')} / ${totalSlides}${extra}`;
  }

  function goToSlide(targetIdx, { resetSteps = true, startFull = false } = {}) {
    const clamped = Math.max(0, Math.min(totalSlides - 1, targetIdx));
    currentIdx = clamped;

    slides.forEach((s, i) => {
      s.classList.remove('is-active', 'is-prev');
      if (i < currentIdx) s.classList.add('is-prev');
      if (i === currentIdx) s.classList.add('is-active');
      if (i !== currentIdx) clearSpotClasses(s);
    });

    const activeSlide = slides[currentIdx];
    const theme = activeSlide.dataset.theme || 'light';
    deckShell.classList.remove('theme-dark', 'theme-wall');
    if (theme === 'dark') deckShell.classList.add('theme-dark');
    if (theme === 'wall') deckShell.classList.add('theme-wall');

    const slideNum = currentIdx + 1;
    progressFill.style.width = `${(slideNum / totalSlides) * 100}%`;

    renderNotes(slideNum);
    updateOverviewHighlight();

    // Update URL hash cleanly
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#slide-${slideNum}`);
    }

    // Slide-specific interactive state reset / triggers
    if (slideNum === 11 && resetSteps) {
      setSlide11View('fleet', { silent: true });
    }
    if (slideNum in ch4Views && resetSteps) {
      setCh4View(slideNum, 'case', { silent: true });
    }
    if (slideNum === 12 && resetSteps) {
      setSlide12Stage(0);
    }
    if (slideNum === 21 && resetSteps) {
      setSlide21Quote(false);
    }

    // Spotlight sequential highlight initialization on content slides
    const spotItems = getSpotItems(activeSlide);
    if (spotlightMode && spotItems.length && !isSecondaryDualView(slideNum)) {
      const startStep = startFull ? spotItems.length + 1 : 1;
      applySpotStep(activeSlide, startStep, { immediate: startFull });
    } else {
      currentSpotStep = 0;
      if (slideNum === 18) animateSkillHubCounters();
    }
    updateCounter();
  }

  function nextAction(skipSteps = false) {
    const slideNum = currentIdx + 1;
    const activeSlide = slides[currentIdx];
    const spotItems = getSpotItems(activeSlide);

    if (!skipSteps) {
      // Secondary dual-view (Slide 11 Auto-Labeling / Slides 14-16 Know-How Engine): advance to next slide
      if (isSecondaryDualView(slideNum)) {
        if (currentIdx < totalSlides - 1) goToSlide(currentIdx + 1);
        return;
      }
      // Sequential Center-Spotlight -> Dock steps on content slides
      if (spotlightMode && spotItems.length && currentSpotStep <= spotItems.length) {
        applySpotStep(activeSlide, currentSpotStep + 1);
        return;
      }
      // Slide 11 Fleet full view -> switch to Auto-Labeling 4-stage deep dive before Slide 12
      if (slideNum === 11 && s11View === 'fleet') {
        setSlide11View('autolabel');
        return;
      }
      // Chapter 4 case full view -> switch to Tesla-style Low-Cost Know-How Engine view before next slide
      if (slideNum in ch4Views && ch4Views[slideNum] === 'case') {
        setCh4View(slideNum, 'engine');
        return;
      }
      // Slide 12 multi-step filter: 63 -> 18 -> 7 before moving to Slide 13
      if (slideNum === 12 && s12Stage < 2) {
        setSlide12Stage(s12Stage + 1);
        updateCounter();
        return;
      }
      // Slide 21 multi-step reveal: Question wall -> Quote card before moving to Slide 22
      if (slideNum === 21 && !s21QuoteOpen) {
        setSlide21Quote(true);
        updateCounter();
        return;
      }
    }
    if (currentIdx < totalSlides - 1) {
      goToSlide(currentIdx + 1);
    }
  }

  function prevAction(skipSteps = false) {
    const slideNum = currentIdx + 1;
    const activeSlide = slides[currentIdx];
    const spotItems = getSpotItems(activeSlide);

    if (!skipSteps) {
      if (slideNum === 11 && s11View === 'autolabel') {
        setSlide11View('fleet');
        return;
      }
      if (slideNum in ch4Views && ch4Views[slideNum] === 'engine') {
        setCh4View(slideNum, 'case');
        return;
      }
      if (spotlightMode && spotItems.length && currentSpotStep > 1) {
        applySpotStep(activeSlide, currentSpotStep - 1, { fromDocked: true });
        return;
      }
      if (slideNum === 12 && s12Stage > 0) {
        setSlide12Stage(s12Stage - 1);
        updateCounter();
        return;
      }
      if (slideNum === 21 && s21QuoteOpen) {
        setSlide21Quote(false);
        updateCounter();
        return;
      }
    }
    if (currentIdx > 0) {
      goToSlide(currentIdx - 1, { startFull: !skipSteps });
    }
  }

  /* ------------------------------------------------------------------------
     UI Controls, Keyboard Shortcuts & Touch Swipe
     ------------------------------------------------------------------------ */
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
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  prevBtn.addEventListener('click', () => prevAction(false));
  nextBtn.addEventListener('click', () => nextAction(false));
  notesBtn.addEventListener('click', () => toggleNotes());
  overviewBtn.addEventListener('click', () => toggleOverview());
  closeOverviewBtn.addEventListener('click', () => toggleOverview(false));
  fsBtn.addEventListener('click', toggleFullscreen);
  replayBtn?.addEventListener('click', () => goToSlide(0));

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (overviewModal.classList.contains('is-open')) {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'g') {
        toggleOverview(false);
      }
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
      case 's':
      case 'S':
        toggleSpotlightMode();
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

  // Touch Swipe Support
  let touchStartX = 0;
  let touchStartY = 0;
  deckShell.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  deckShell.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) nextAction();
      else prevAction();
    }
  }, { passive: true });

  // Read initial hash (#slide-N)
  const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
  const initial = hashMatch ? parseInt(hashMatch[1], 10) - 1 : 0;
  goToSlide(initial);
})();

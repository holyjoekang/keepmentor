// 정부지원 멘토 되기 가이드: 경로·자격 기준·자가진단 로직.
// 자격 기준은 공고마다 바뀐다. 각 항목의 basis(근거 공고·연도)를 화면에 함께 보여 주고,
// 실제 지원 전에는 해당 연도 공고문을 다시 확인하도록 안내한다.

export type Degree = 'none' | 'bachelor' | 'master' | 'phd';
export type Position =
  | 'staff' // 사원·대리
  | 'manager' // 과장·차장
  | 'director' // 부장급
  | 'exec' // 임원
  | 'gov5' // 5급 이상 공무원
  | 'researchSenior' // 국공립·출연연 선임급 이상
  | 'professor' // 대학 조교수 이상
  | 'freelance' // 자영업·프리랜서·컨설턴트
  | 'founder'; // 창업 대표

export type Profile = {
  career: string; // 자유 서술 경력
  degree: Degree;
  years: number; // 해당 분야 실무 경력(년)
  rdYears: number; // 연구개발 경력(년)
  position: Position;
  employed: boolean; // 현재 소속 있음
  certs: string[];
  founder: 'none' | 'founded' | 'exit';
  investor: boolean; // 투자심사·엔젤투자 경험
  mentoringCount: number; // 멘토링·컨설팅 실적(건)
  areas: string[]; // 강점 분야 코드
};

export const POSITIONS: { code: Position; label: string }[] = [
  { code: 'staff', label: '사원·대리' },
  { code: 'manager', label: '과장·차장' },
  { code: 'director', label: '부장급' },
  { code: 'exec', label: '임원' },
  { code: 'gov5', label: '5급 이상 공무원' },
  { code: 'researchSenior', label: '국공립·출연연 선임급 이상' },
  { code: 'professor', label: '대학 조교수 이상' },
  { code: 'freelance', label: '자영업·프리랜서·컨설턴트' },
  { code: 'founder', label: '창업 대표' },
];

export const CERTS = [
  '경영지도사', '기술지도사', '기술사', '변리사', '공인회계사', '세무사', '공인노무사', '변호사', '법무사',
  '창투사 투자심사역', '적격엔젤투자자', '창업보육전문매니저', '코치(KAC 이상)',
] as const;

export const AREAS: { code: string; label: string; keywords: RegExp; mentorTopic: string; stage: string }[] = [
  { code: 'tech', label: '기술개발·R&D', keywords: /개발|엔지니어|\bCTO\b|R&D|연구|설계|아키텍|소프트웨어|하드웨어|펌웨어/, mentorTopic: 'MVP 범위 설정, 기술 검증(PoC) 설계, 개발 외주·채용 판단', stage: 'S0~S2' },
  { code: 'ict', label: 'ICT·AI·플랫폼', keywords: /\bIT\b|ICT|\bAI\b|인공지능|클라우드|SaaS|플랫폼|\bSI\b|데이터|SDS|CNS|보안|앱/, mentorTopic: 'AI·SaaS 제품 구조, 데이터·보안 요건, IT 서비스 단가 구조', stage: 'S0~S3' },
  { code: 'sales', label: '영업·B2B 판로', keywords: /영업|세일즈|B2B|고객사|수주|제안|입찰|채널|파트너/, mentorTopic: '첫 유료 고객 확보, B2B PoC→계약 전환, 제안서·단가 협상', stage: 'S1~S3' },
  { code: 'global', label: '해외진출·수출', keywords: /해외|주재원|수출|KOTRA|코트라|무역|중국|일본|미국|베트남|글로벌|법인장/, mentorTopic: '진출국 선정, 현지 파트너·바이어 발굴, 수출바우처 등 지원사업 연계', stage: 'S2~S4' },
  { code: 'marketing', label: '마케팅·브랜드', keywords: /마케팅|브랜드|광고|홍보|퍼포먼스|그로스|\bCRM\b|콘텐츠/, mentorTopic: '고객 획득 채널 실험, CAC·전환율 측정, 포지셔닝', stage: 'S1~S3' },
  { code: 'finance', label: '재무·투자', keywords: /재무|회계|투자|\bIR\b|M&A|자금|금융|은행|증권|\bVC\b|심사역/, mentorTopic: '재무 모델·손익분기, 정책자금·투자 유치 순서, IR 자료', stage: 'S1~S4' },
  { code: 'hr', label: '인사·조직·노무', keywords: /인사|\bHR\b|노무|조직|채용|교육|평가|보상/, mentorTopic: '초기 채용·지분 설계, 근로계약·4대보험, 조직 설계', stage: 'S2~S4' },
  { code: 'legal', label: '법무·IP', keywords: /법무|법률|특허|\bIP\b|지식재산|계약|규제|인증/, mentorTopic: '특허 출원 전략, 계약서 검토 포인트, 규제 샌드박스', stage: 'S0~S3' },
  { code: 'public', label: '공공·조달·B2G', keywords: /공공|조달|정부|공무원|지자체|공기업|공단|행정/i, mentorTopic: '조달 등록·혁신제품 지정, 공공 실증 사업, 정부지원사업 구조 이해', stage: 'S1~S3' },
  { code: 'mfg', label: '제조·생산·품질', keywords: /제조|생산|품질|공장|양산|구매|\bSCM\b|물류|설비/, mentorTopic: '시제품→양산 전환, 외주 생산처 관리, 원가·품질 관리', stage: 'S1~S3' },
  { code: 'strategy', label: '기획·전략·신사업', keywords: /기획|전략|신사업|사업계획|경영|컨설팅|\bPMO?\b/, mentorTopic: '사업계획서 구조화(PSST), 시장 규모 산정, 우선순위 결정', stage: 'S0~S2' },
];

export function suggestAreas(text: string): string[] {
  return AREAS.filter((a) => a.keywords.test(text)).map((a) => a.code);
}

// ─────────────────────────────────────────────────────────────
// 멘토링 역할 지도
export type Role = {
  id: string;
  name: string;
  what: string;
  who: string; // 운영 주체
  pay: string; // 활동 형태·보상(확인된 범위)
  entry: string; // 진입 방법
};

export const ROLES: Role[] = [
  { id: 'startup', name: '창업지원사업 멘토', what: '예비·초기 창업자의 사업계획 점검, 사업 진도 관리, 경영 자문. 모두의 창업 기술·책임멘토, 예비창업패키지 전담멘토, 창조경제혁신센터·지자체 멘토단이 여기에 속합니다.', who: '중소벤처기업부·창업진흥원, 주관기관(대학·혁신센터·민간 운영기관), 지자체 산하 진흥원', pay: '회차별 멘토 수당. 금액과 횟수는 사업·기관마다 다릅니다.', entry: '기관별 멘토 모집 공고에 지원 → 증빙 서류 검토 → 역량 평가 → 멘토 교육 이수 → Pool 등록 후 매칭' },
  { id: 'judge', name: '평가위원(예비위원)', what: '창업지원사업 선정평가에서 서류·발표를 심사합니다. 멘토 Pool과 별개로 운영되는 경우가 많습니다.', who: '창업진흥원 등 전문기관, 주관기관', pay: '평가 회차별 수당', entry: '전문기관 예비위원(평가위원 후보) 등록 → 사업별 위촉' },
  { id: 'consult', name: '전문 컨설턴트·자문위원', what: '세무·노무·법률·특허·경영 분야 현장 자문. 비즈니스지원단 현장클리닉이 대표적입니다.', who: '중소벤처기업부 비즈니스지원단, 지방중소벤처기업청, 특화 지원기관', pay: '자문 일수 기준 수당(기관 기준표)', entry: '전문자격(변호사·회계사·세무사·노무사·지도사 등) 기반 전문가 공모 지원' },
  { id: 'special', name: '분야 특화 멘토', what: 'ICT, 수출, 법률, 장애인 창업 등 특정 분야 기업만 돕는 멘토단입니다.', who: 'K-ICT창업멘토링센터(과기정통부), KOTRA 이동KOTRA, 장애인기업종합지원센터 등', pay: '멘토 수당·인센티브(공고별)', entry: '분야별 공고 지원. 해당 분야 경력 연수가 핵심 요건' },
  { id: 'bi', name: '창업보육 매니저', what: '창업보육센터에서 입주기업을 상시 관리하고 지원사업을 연결합니다. 상근·비상근 모두 있습니다.', who: '대학·지자체 창업보육센터', pay: '채용(급여) 또는 위촉', entry: '창업보육전문매니저 자격 취득 후 센터 채용·위촉 지원' },
  { id: 'coach', name: '인증 코칭 멘토', what: '정답을 주기보다 창업가가 스스로 문제를 진단하도록 돕는 코칭형 멘토입니다.', who: '벤처기업협회(KVMCC 벤처코칭멘토), 한국청년기업가정신재단 창업멘토 육성과정 등', pay: '협회 프로그램 멘토 활동', entry: '교육 이수 → 자격검정(필기·실기·면접) → 협회 프로그램 참여' },
];

// ─────────────────────────────────────────────────────────────
// 자격 기준(공고 원문 요약)
export type Criteria = {
  id: string;
  program: string;
  basis: string; // 근거 공고·연도
  items: string[];
  notes?: string[];
  source: number[]; // SOURCES 인덱스
};

export const CRITERIA: Criteria[] = [
  {
    id: 'seven',
    program: '창업지원사업 평가위원 · 모두의 창업 기술멘토',
    basis: '2026 예비창업패키지 FAQ의 평가위원 기준. 모두의 창업 기술멘토도 2026년 7월부터 같은 구조의 7개 기준 적용(보도)',
    items: [
      '산업계·연구계: 박사 / 석사 + 해당 분야 5년 이상 / 학사 + 해당 분야 7년 이상',
      '학계: 해당 분야 전문지식이 있는 조교수 이상 대학교수',
      '공무원: 5급 이상으로 해당 분야 5년 이상',
      '전문자격: 기술사, 변리사, 기술지도사, 공인회계사, 세무사, 경영지도사 등',
      '해당 분야 실무경험 10년 이상 또는 연구개발 경력 5년 이상',
      '기타 전문기관장이 필요하다고 인정하는 사람',
    ],
    notes: ['2차 모두의 창업부터 멘토 1인이 활동할 수 있는 기관은 최대 2곳, 심사는 멘토 3인 공동심사로 바뀌었습니다.'],
    source: [0, 2, 3],
  },
  {
    id: 'yechang',
    program: '예비창업패키지 전담멘토',
    basis: '2022년 창업진흥원 전담멘토 모집 안내(가장 최근 공개 원문). 연도별 공고 확인 필요',
    items: [
      '대학 졸업 후 해당 분야 경력 12년 이상',
      '국공립·정부출연 연구기관 선임급 이상',
      '대학 조교수 이상',
      '기업 부장급 이상',
      '기술사, 변리사, 공인회계사, 기술·경영지도사, 창투사 투자심사역 등',
      '기타 전담기관장이 시장전문가로 인정하는 사람',
    ],
    notes: [
      '공고일 기준 소속이 있으면 관련 분야 최소 3년, 소속이 없으면 최소 10년 경력이 필요합니다(경력기간이 따로 적히지 않은 기준).',
      '평가: 증빙 서류로 자격 검토 → 신청서로 ①멘토 전문성 ②멘토링 경력 ③다른 멘토 대비 강점을 3단계 평가 → 온라인 등록·멘토 교육 이수.',
    ],
    source: [1],
  },
  {
    id: 'kict',
    program: 'K-ICT창업멘토링센터 기술전문멘토',
    basis: '2019년 기술전문멘토 모집 공고',
    items: ['ICT·4차산업 기술 분야 벤처·대기업 CTO, 출연연 출신 등 관련 분야 10년 이상 기술개발·사업화 경력'],
    notes: ['멘토 수당, 창업멘토 양성 교육, 우수 멘토 인센티브가 제공됐습니다. 2026년에도 K-Global 창업멘토링 사업이 운영 중입니다.'],
    source: [4, 5],
  },
  {
    id: 'kvmcc',
    program: '벤처기업협회 벤처코칭멘토(KVMCC)',
    basis: '2026년 멘토 3기 모집(등록민간자격)',
    items: ['산업 분야 15년 이상 경력 전문가', '창업·벤처투자 경험자', '산업 분야 10년 이상 경력의 한국코치협회 인증코치(KAC) 이상'],
    notes: ['교육 수료 → 약 3개월 자기학습 → 필기·실기·면접 검정. 합격 후 협회 벤처클리닉 멘토로 참여할 수 있습니다.'],
    source: [6],
  },
  {
    id: 'debc',
    program: '장애인 창업 전문위원',
    basis: '2026년 장애인기업종합지원센터 공고',
    items: ['변호사·법무사·변리사·세무사·회계사·노무사 취득 후 5년 이상 실무', '경영·기술지도사 등록증 + 최근 3년 컨설팅 실적 5건 이상', '신청 분야 경력 7년 이상의 전문가(대표자·프리랜서 포함)'],
    notes: ['선정 기준을 충족하면 인원 제한 없이 선정합니다.'],
    source: [7],
  },
  {
    id: 'bi',
    program: '창업보육전문매니저 자격시험',
    basis: '한국창업보육협회 시행(제31차 기준)',
    items: ['응시자격 제한 없음'],
    notes: ['창업보육센터 채용·위촉에서 요구하거나 우대하는 자격입니다.'],
    source: [8],
  },
  {
    id: 'cmc',
    program: '경영지도사·기술지도사',
    basis: '경영지도사 및 기술지도사에 관한 법률, 2026년 제41회 시행',
    items: ['1차 객관식(중소기업 관계법령, 회계학개론, 경영학, 기업진단론, 조사방법론, 영어) → 2차 주관식(분야별)', '공인회계사·노무사·변리사·세무사로 5년 이상 실무 시 1차 면제'],
    notes: ['위 평가위원 7개 기준과 예비창업패키지 전담멘토 기준 모두에서 인정되는 자격입니다. 1·2차 합격 후 실무수습을 거쳐 등록합니다.'],
    source: [9, 10],
  },
];

// ─────────────────────────────────────────────────────────────
// 자가진단
export type Verdict = { id: string; program: string; status: 'ok' | 'near' | 'no'; why: string; next: string };

const PRO7 = ['기술사', '변리사', '기술지도사', '공인회계사', '세무사', '경영지도사'];
const PRO_YC = ['기술사', '변리사', '공인회계사', '기술지도사', '경영지도사', '창투사 투자심사역'];
const LICENSE5 = ['변호사', '법무사', '변리사', '세무사', '공인회계사', '공인노무사'];

const has = (p: Profile, list: string[]) => p.certs.filter((c) => list.includes(c));

export function evaluate(p: Profile): Verdict[] {
  const out: Verdict[] = [];
  const deg = p.degree;

  // 1) 평가위원·모두의 창업 기술멘토 7개 기준
  {
    const hits: string[] = [];
    if (deg === 'phd') hits.push('박사');
    if (deg === 'master' && p.years >= 5) hits.push('석사+5년');
    if (deg === 'bachelor' && p.years >= 7) hits.push('학사+7년');
    if (p.position === 'professor') hits.push('조교수 이상');
    if (p.position === 'gov5' && p.years >= 5) hits.push('5급+5년');
    const pro = has(p, PRO7);
    if (pro.length) hits.push(pro.join('·'));
    if (p.years >= 10) hits.push('실무 10년');
    if (p.rdYears >= 5) hits.push('R&D 5년');
    if (hits.length) {
      out.push({ id: 'seven', program: '창업지원사업 평가위원 · 모두의 창업 기술멘토', status: 'ok', why: `충족 기준: ${hits.join(', ')}`, next: '창업진흥원 등 전문기관 예비위원 등록과 운영기관 멘토 모집에 함께 지원하세요.' });
    } else {
      const need = Math.min(deg === 'master' ? 5 - p.years : 99, deg === 'bachelor' ? 7 - p.years : 99, 10 - p.years);
      out.push({ id: 'seven', program: '창업지원사업 평가위원 · 모두의 창업 기술멘토', status: need <= 3 ? 'near' : 'no', why: `가장 가까운 기준까지 경력 약 ${Math.max(need, 0)}년 부족`, next: '경영지도사·기술지도사 같은 전문자격을 따면 경력 연수와 관계없이 기준을 충족합니다.' });
    }
  }

  // 2) 예비창업패키지 전담멘토
  {
    const hits: string[] = [];
    if (deg !== 'none' && p.years >= 12) hits.push('대졸 후 12년');
    if (p.position === 'researchSenior') hits.push('연구기관 선임급');
    if (p.position === 'professor') hits.push('조교수 이상');
    if (p.position === 'director' || p.position === 'exec') hits.push(p.position === 'exec' ? '임원(부장급 이상)' : '부장급');
    const pro = has(p, PRO_YC);
    if (pro.length) hits.push(pro.join('·'));
    const minYears = p.employed ? 3 : 10;
    const yearsOk = p.years >= minYears || hits.includes('대졸 후 12년');
    if (hits.length && yearsOk) {
      out.push({ id: 'yechang', program: '예비창업패키지 전담멘토', status: 'ok', why: `충족 기준: ${hits.join(', ')} · ${p.employed ? '재직' : '무소속'} 최소 ${minYears}년 충족`, next: '봄철 전담멘토 모집 공고를 확인하고, 역량기술서에 멘토링 실적을 건수·성과로 적으세요.' });
    } else if (hits.length && !yearsOk) {
      out.push({ id: 'yechang', program: '예비창업패키지 전담멘토', status: 'near', why: `기준(${hits.join(', ')})은 맞지만 ${p.employed ? '재직자' : '무소속'} 최소 경력 ${minYears}년에 ${minYears - p.years}년 부족`, next: p.employed ? '경력을 채운 뒤 지원하세요.' : '퇴직 후 지원하면 최소 10년이 필요합니다. 재직 중에 먼저 Pool에 등록해 두는 것이 유리합니다.' });
    } else {
      const toDirector = p.position === 'manager' ? '부장급 승진 또는 ' : '';
      out.push({ id: 'yechang', program: '예비창업패키지 전담멘토', status: deg !== 'none' && p.years >= 9 ? 'near' : 'no', why: deg !== 'none' ? `대졸 후 12년 기준까지 ${Math.max(12 - p.years, 0)}년 부족` : '학위 기준 경력 요건 미충족', next: p.employed ? `${toDirector}기술·경영지도사 취득이 가장 빠른 길입니다.` : `무소속 지원자는 지도사 자격이 있어도 관련 경력 최소 10년이 필요합니다(현재 ${p.years}년). 재직 중 Pool 등록이 유리합니다.` });
    }
  }

  // 3) K-ICT 기술전문멘토
  {
    const ict = p.areas.includes('ict') || p.areas.includes('tech');
    const y = Math.max(p.years, p.rdYears);
    if (ict && y >= 10) out.push({ id: 'kict', program: 'K-ICT창업멘토링센터 기술전문멘토', status: 'ok', why: `ICT·기술 분야 경력 ${y}년(입력 기준)`, next: 'K-ICT창업멘토링센터(gomentoring.or.kr) 멘토 모집 공고를 확인하세요. 멘토 스토리북 작성이 필요합니다.' });
    else if (ict) out.push({ id: 'kict', program: 'K-ICT창업멘토링센터 기술전문멘토', status: y >= 7 ? 'near' : 'no', why: `ICT·기술 분야 경력 ${10 - y}년 부족`, next: '기술개발·사업화 경력을 프로젝트 단위로 정리해 두세요.' });
    else out.push({ id: 'kict', program: 'K-ICT창업멘토링센터 기술전문멘토', status: 'no', why: 'ICT·기술 분야 경력이 확인되지 않음', next: '해당 없음. 다른 분야 특화 멘토단을 찾아보세요.' });
  }

  // 4) 벤처코칭멘토
  {
    const hits: string[] = [];
    if (p.years >= 15) hits.push('산업 경력 15년');
    if (p.founder !== 'none') hits.push('창업 경험');
    if (p.investor) hits.push('투자 경험');
    if (p.certs.includes('코치(KAC 이상)') && p.years >= 10) hits.push('KAC+10년');
    if (hits.length) out.push({ id: 'kvmcc', program: '벤처기업협회 벤처코칭멘토(KVMCC)', status: 'ok', why: `지원 대상: ${hits.join(', ')}`, next: '협회 모집 시기에 교육 신청 → 자격검정 준비. 코칭 대화 기술을 따로 익힐 수 있습니다.' });
    else out.push({ id: 'kvmcc', program: '벤처기업협회 벤처코칭멘토(KVMCC)', status: p.years >= 12 ? 'near' : 'no', why: `산업 경력 15년 기준까지 ${Math.max(15 - p.years, 0)}년 부족`, next: '창업·투자 경험이 있거나 KAC 코치 자격(산업 경력 10년 이상)을 갖추면 지원할 수 있습니다.' });
  }

  // 5) 장애인 창업 전문위원
  {
    const lic = has(p, LICENSE5);
    const jido = has(p, ['경영지도사', '기술지도사']);
    if ((lic.length && p.years >= 5) || (jido.length && p.mentoringCount >= 5) || p.years >= 7) {
      out.push({ id: 'debc', program: '장애인 창업 전문위원', status: 'ok', why: lic.length && p.years >= 5 ? `${lic.join('·')} + 5년` : jido.length && p.mentoringCount >= 5 ? `${jido.join('·')} + 실적 ${p.mentoringCount}건` : `분야 경력 ${p.years}년`, next: '기준 충족 시 인원 제한 없이 선정하므로 Pool 진입 첫 실적으로 좋습니다.' });
    } else out.push({ id: 'debc', program: '장애인 창업 전문위원', status: p.years >= 5 ? 'near' : 'no', why: `분야 경력 7년 기준까지 ${Math.max(7 - p.years, 0)}년 부족`, next: '지도사 자격 + 컨설팅 실적 5건으로도 충족할 수 있습니다.' });
  }

  // 6) 창업보육전문매니저 (응시 제한 없음)
  out.push({ id: 'bi', program: '창업보육전문매니저 자격', status: p.certs.includes('창업보육전문매니저') ? 'ok' : 'near', why: p.certs.includes('창업보육전문매니저') ? '보유' : '응시자격 제한 없음 — 바로 준비 가능', next: '창업 생태계 기본 지식을 체계적으로 익히는 데도 쓸모가 있습니다.' });

  return out;
}

// ─────────────────────────────────────────────────────────────
// 추천 경로와 프로필 초안
export function recommend(p: Profile, v: Verdict[]): string[] {
  const ok = (id: string) => v.find((x) => x.id === id)?.status === 'ok';
  const recs: string[] = [];
  if (ok('seven')) recs.push('지금 바로: 창업지원사업 예비위원 등록과 모두의 창업·혁신센터 멘토 모집에 지원하세요. 기준은 이미 충족합니다.');
  if (ok('yechang')) recs.push('예비창업패키지 전담멘토는 연 1회 모집이 일반적입니다. 다음 공고 알림(K-Startup, 벤처스퀘어 공고란)을 걸어 두세요.');
  if (p.areas.includes('global')) recs.push('해외 경력은 희소합니다. 수출·해외진출 특화 멘토단(KOTRA 수출전문위원, 지자체 글로벌 프로그램, 모두의 창업 글로벌 리그)을 우선 노리세요.');
  if (ok('kict')) recs.push('ICT 경력이 있으니 K-ICT창업멘토링센터 기술전문멘토로 분야 특화 실적을 쌓으세요.');
  if (p.mentoringCount < 5) recs.push(`멘토링 실적이 ${p.mentoringCount}건입니다. 무료·소규모 멘토링(지자체 멘토링데이, 대학 창업동아리)으로 5~10건을 먼저 쌓고, 회차별 기록을 남겨 증빙으로 쓰세요.`);
  if (!p.certs.some((c) => ['경영지도사', '기술지도사'].includes(c)) && (!ok('seven') || !ok('yechang'))) recs.push('경력 연수가 모자라면 경영지도사(또는 기술지도사)가 대부분의 기준을 한 번에 여는 자격입니다.');
  if (p.employed) recs.push('재직 중이라면 회사 겸직 허가 규정과 이해충돌(담당 고객사·경쟁사 멘토링) 여부를 먼저 확인하세요.');
  if (p.founder === 'none' && !p.investor) recs.push('창업·투자 경험이 없다면 "직접 해 본 일"보다 "회사에서 판단해 본 일"(예산 배분, 신사업 검토, 협력사 선정)을 멘토링 강점으로 내세우세요.');
  return recs;
}

const POS_LABEL = Object.fromEntries(POSITIONS.map((x) => [x.code, x.label])) as Record<Position, string>;

export function profileDraft(p: Profile): string {
  const areas = AREAS.filter((a) => p.areas.includes(a.code));
  const head = areas.length ? areas.map((a) => a.label).join(' · ') : '(강점 분야를 선택하세요)';
  const firstLine = p.career.split(/\n/).map((s) => s.trim()).filter(Boolean)[0] ?? '(주요 경력 한 줄)';
  const lines = [
    `■ 분야: ${head}`,
    `■ 한 줄 소개: ${firstLine} — ${POS_LABEL[p.position]}, 해당 분야 ${p.years}년${p.rdYears ? ` (연구개발 ${p.rdYears}년)` : ''}`,
    `■ 이런 기업을 돕습니다: ${areas.length ? areas.map((a) => `${a.stage} 단계의 ${a.mentorTopic}`).join(' / ') : '(분야 선택 시 자동 작성)'}`,
    `■ 근거가 되는 경험: (숫자로 2~3개) 예) 연 ○○억 B2B 계약 ○건 수주, ○개국 법인 설립, 팀 ○명 운영`,
    `■ 자격·학위: ${[p.degree === 'phd' ? '박사' : p.degree === 'master' ? '석사' : p.degree === 'bachelor' ? '학사' : '', ...p.certs].filter(Boolean).join(', ') || '(해당 시 기재)'}`,
    `■ 멘토링 실적: ${p.mentoringCount}건${p.founder !== 'none' ? ` · 창업 경험(${p.founder === 'exit' ? '엑싯' : '창업'})` : ''}${p.investor ? ' · 투자 경험' : ''}`,
    `■ 멘토링 방식: 회차마다 핵심 3줄과 다음 2주 실행 과제를 남기고, 다음 회차에 결과를 확인합니다.`,
  ];
  return lines.join('\n');
}

export const EVIDENCE = [
  { doc: '경력증명서(재직증명서)', tip: '직급·부서·기간이 드러나게. 퇴사한 회사도 발급받아 두세요.' },
  { doc: '건강보험 자격득실확인서', tip: '여러 회사 경력을 한 장으로 증명할 때 씁니다(국민건강보험공단 발급).' },
  { doc: '학위증명서', tip: '학위별 경력 기준(석사 5년·학사 7년 등)에 필요합니다.' },
  { doc: '자격증 사본', tip: '지도사·기술사·회계사 등. 등록증이 따로 있으면 함께.' },
  { doc: '멘토링·컨설팅 실적 증빙', tip: '기관 확인서, 위촉장, 회차별 기록. Keep Mentor 회차 기록을 그대로 요약해 쓸 수 있습니다.' },
  { doc: '역량기술서·멘토 스토리', tip: '전문성, 멘토링 경력, 다른 멘토 대비 강점을 사례로. 아래 프로필 초안을 출발점으로 쓰세요.' },
];

export const ROADMAP = [
  { when: '1~2주', title: '경력 재구성', body: '직장 경력을 "해결해 본 문제" 단위로 다시 적습니다. 프로젝트마다 상황·판단·결과(숫자)를 한 줄씩.' },
  { when: '3~4주', title: '증빙 확보', body: '경력증명서, 건강보험 자격득실확인서, 학위·자격증을 PDF로 모아 둡니다. 공고는 대개 2~3주 안에 마감됩니다.' },
  { when: '1~2개월', title: '첫 실적 만들기', body: '지자체 멘토링데이, 대학 창업동아리, 지인 스타트업에서 3~5회 멘토링하고 회차별 기록을 남깁니다.' },
  { when: '2~3개월', title: 'Pool 등록', body: '예비위원·멘토 Pool 등록형 공고(혁신센터, 지자체 진흥원, 특화 기관)부터 지원합니다. 기준만 맞으면 인원 제한 없이 뽑는 곳도 있습니다.' },
  { when: '반기', title: '자격 보강', body: '경력 연수가 모자라면 경영·기술지도사 또는 창업보육전문매니저를 준비합니다.' },
  { when: '1년', title: '대형 사업 진입', body: '예비창업패키지 전담멘토, 모두의 창업 책임멘토처럼 실적·평가를 보는 사업에 지원합니다.' },
];

export const ETHICS = [
  '사업계획서를 대신 써 주면 안 됩니다. 멘토는 구조와 논리를 점검하고, 쓰는 사람은 창업자입니다.',
  '내가 멘토링한 기업을 평가하는 자리에는 들어가지 않습니다(회피 신청).',
  '멘토링을 계기로 유료 컨설팅·지분·수수료를 요구하지 않습니다.',
  '2차 모두의 창업부터 멘토 1인이 활동할 수 있는 기관은 최대 2곳입니다. 여러 기관에 중복 등록할 때 확인하세요.',
  '창업자의 아이디어·자료는 비밀로 다룹니다. 다른 멘티에게 사례로 쓸 때는 익명화합니다.',
];

export const FAQ = [
  { q: '회사에 다니면서도 할 수 있나요?', a: '가능합니다. 예비창업패키지 전담멘토 기준은 오히려 재직자의 최소 경력(3년)이 무소속(10년)보다 짧습니다. 다만 회사 겸직 규정과 이해충돌은 먼저 확인하세요.' },
  { q: '나이 제한이 있나요?', a: '확인한 공고에는 나이 제한이 없었습니다. 경력 연수와 증빙이 기준입니다.' },
  { q: '자격증이 꼭 있어야 하나요?', a: '아닙니다. 해당 분야 실무 10년 이상이면 평가위원 7개 기준 중 하나를 충족합니다. 자격증은 경력이 모자라거나 전문 분야(세무·노무·법률)로 들어갈 때 필요합니다.' },
  { q: '멘토링 실적이 없으면 처음엔 어떻게 하나요?', a: 'Pool 등록형 공고, 무료 멘토링데이, 대학 창업동아리부터 시작하세요. 회차별 기록(핵심 3줄·실행 과제·결과)이 다음 공고의 역량기술서 근거가 됩니다.' },
  { q: '공고는 어디서 보나요?', a: 'K-Startup(창업진흥원), 각 창조경제혁신센터·지자체 진흥원 공지, 벤처스퀘어·더브이씨 공고 모음에서 "멘토 모집", "전문위원", "예비위원"으로 검색하세요.' },
];

export const SOURCES = [
  { title: "'26년 예비창업패키지 예비창업자 모집공고 주요 질의응답(평가위원 자격)", outlet: '창업진흥원 자료(가톨릭관동대 게시)', date: '2026-02', url: 'https://www.cku.ac.kr/bbs/startup/1136/149625/download.do' },
  { title: '2022년 예비창업패키지 전담멘토 모집 안내', outlet: '창업진흥원', date: '2022-04', url: 'https://co-worker.co.kr/application/resources/upload/contest_project_file/1651211887775622.pdf' },
  { title: "'모두의 창업' 멘토 기준 뒤늦게 신설…외부 지적에 제도 손질", outlet: '이데일리', date: '2026-07-12', url: 'https://m.news.nate.com/view/20260712n07452' },
  { title: '1만명 선발하는 2차 모두의창업…멘토 활동 기관 최대 2개로 제한', outlet: '뉴스토마토', date: '2026-08-13', url: 'https://www.newstomato.com/readnews.aspx?no=1310163' },
  { title: '2019년 K-ICT창업멘토링센터 기술전문멘토 모집 공고', outlet: '벤처스퀘어', date: '2019-02', url: 'https://www.venturesquare.net/announcement/774703' },
  { title: '2026년 하반기 K-Global 창업멘토링 지원사업 멘티(28기) 모집', outlet: '벤처스퀘어', date: '2026-06', url: 'https://www.venturesquare.net/announcement/1091263' },
  { title: '"창업가 성장 도울 전문가 찾는다"…벤처기업협회, 멘토 3기 모집', outlet: '서플', date: '2026-11', url: 'https://supple.kr/news/cmwal93dsjyzxal9p9f192c0e' },
  { title: '2026년 장애인 창업 전문위원 모집공고', outlet: '장애인기업종합지원센터', date: '2026-07-27', url: 'https://start.debc.or.kr/notice/specialMemberApply/periodNotice.do?no=2' },
  { title: '창업보육전문매니저 양성과정(제31차 시험 응시자격)', outlet: '한국생산성본부', date: '2026', url: 'https://www.kpc.or.kr/PTWED003_dtil_view.do?ecno=47359' },
  { title: '경영지도사 시험 정보(1차 면제 대상)', outlet: '와우패스', date: '2026', url: 'https://wowpass.com/ExamInfo/236204' },
  { title: '경영지도사 시험과목 및 시험방법', outlet: '국가자격 안내(kric)', date: '-', url: 'https://kric.go.kr/jsp/board/portal/sub04/lic/certifiDetail.jsp?board_seq=62' },
  { title: '비즈니스지원단, 전문가가 회사로 와요', outlet: '세무가이드', date: '-', url: 'https://guide.taxmedicenter.com/business-support-group/' },
  { title: '2026년 송파ICT청년창업지원센터 예비전문위원 모집(평가 방식)', outlet: '벤처스퀘어', date: '2026-02', url: 'https://www.venturesquare.net/announcement/1038678' },
  { title: '이동KOTRA 수출전문위원 방문 컨설팅 안내', outlet: 'KOTRA', date: '2026-05', url: 'https://kotra.or.kr/upload/2026/05/22/BM202605220000097408_0.pdf' },
  { title: '전남 예비·초기 창업자 대상 전문가 멘토단 모집', outlet: '헤럴드K', date: '2026-02-12', url: 'https://www.heraldk.com/article/2026021200043520141' },
];

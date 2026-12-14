import type { NextGenTopic } from './nextgen';

// Operational proposals for this programme, not validated clinical instruments.
// Source facts and our adaptations are kept separate in BENCHMARKS.
export interface NextGenTopicContent {
  id: NextGenTopic;
  title: string;
  question: string;
  action: string;
  mentor: string;
  questions: string[];
}

export const TOPICS: NextGenTopicContent[] = [
  {
    id: 'career',
    title: '진로·취업·첫 직장',
    question: '나에게 맞는 일은 무엇이고, 어디서부터 시작하면 좋을까요?',
    action: '관심 직무의 현직자에게 물어볼 질문 3개를 정하고, 대화 한 번을 계획해요.',
    mentor: '채용·직무 탐색·직장 적응을 경험한 멘토',
    questions: [
      '어떤 일을 할 때 흥미가 생겼고, 무엇이 힘들었나요?',
      '지금 선택에서 중요하게 여기는 조건은 무엇인가요?',
      '다음 만남 전 알아보고 싶은 직무나 사람이 있나요?',
    ],
  },
  {
    id: 'identity',
    title: '나를 이해하는 시간',
    question: '남들의 기준 말고, 내가 중요하게 여기는 것은 무엇일까요?',
    action: '소중하게 여기는 가치 3가지와, 그 가치가 드러났던 경험을 적어봐요.',
    mentor: '삶의 선택과 강점 발견을 함께 돌아볼 멘토',
    questions: [
      '최근 나답다고 느꼈던 순간은 언제였나요?',
      '다른 사람의 기대와 내 바람이 달랐던 경험이 있나요?',
      '이번 선택에서 꼭 지키고 싶은 것은 무엇인가요?',
    ],
  },
  {
    id: 'relationships',
    title: '관계·대화·경계',
    question: '가족, 친구, 동료와 내 마음을 어떻게 나누면 좋을까요?',
    action: '안전하고 편한 관계에서 전하고 싶은 말 한 문장을 준비해요.',
    mentor: '다양한 관계와 의사소통의 경험을 나눌 멘토',
    questions: [
      '그 관계에서 가장 이해받고 싶은 부분은 무엇인가요?',
      '상대에게 바라는 것과 내가 정할 수 있는 것은 무엇인가요?',
      '부담을 줄이면서 시도해볼 대화 방식이 있을까요?',
    ],
  },
  {
    id: 'faith',
    title: '신앙·소명·공동체',
    question: '신앙과 일상, 일과 봉사를 어떻게 함께 생각하면 좋을까요?',
    action: '지금의 질문을 한 문장으로 정리하고, 함께 이야기할 사람을 찾아봐요.',
    mentor: '신앙과 일상에 대한 질문을 존중하며 동행할 멘토',
    questions: [
      '지금 신앙이나 공동체에 대해 어떤 질문을 갖고 있나요?',
      '이 대화에서 함께 다루고 싶은 것과 다루고 싶지 않은 것은 무엇인가요?',
      '기도나 성경 나눔을 원하시나요, 먼저 경험과 생각을 나누고 싶으신가요?',
    ],
  },
  {
    id: 'life',
    title: '일상·습관·다시 시작',
    question: '해야 할 일에 쫓길 때, 내 일상을 어떻게 돌보면 좋을까요?',
    action: '이번 주에 덜어낼 일 하나와, 꾸준히 해보고 싶은 작은 행동 하나를 골라요.',
    mentor: '시간 관리와 생활의 균형을 함께 고민할 멘토',
    questions: [
      '요즘 하루에서 힘을 얻는 때와 소진되는 때는 언제인가요?',
      '이미 시도해본 방법 중 조금이라도 도움이 된 것은 무엇인가요?',
      '부담 없이 일주일만 해볼 작은 변화는 무엇인가요?',
    ],
  },
  {
    id: 'transition',
    title: '전환기·새로운 도전',
    question: '졸업, 군복무, 이직, 창업처럼 새로운 시작 앞에서 무엇을 준비할까요?',
    action: '선택지 2개와 더 확인할 정보를 적고, 작게 시도할 첫 행동을 골라요.',
    mentor: '새로운 환경과 도전을 경험한 멘토',
    questions: [
      '이번 변화에서 기대되는 점과 걱정되는 점은 무엇인가요?',
      '결정하기 전에 더 알고 싶은 것은 무엇인가요?',
      '혼자 감당하지 않도록 누구에게 어떤 도움을 요청할 수 있을까요?',
    ],
  },
];

export interface NextGenJourneyStep {
  step: number;
  week: string;
  title: string;
  description: string;
  output: string;
}

// Four meetings in weeks 1, 3, 5 and 8; the 30-day check-in is follow-up.
export const JOURNEY: NextGenJourneyStep[] = [
  { step: 0, week: '시작 전', title: '준비와 매칭', description: '고민 주제와 원하는 도움을 고르고, 일정과 경험이 맞는 멘토를 함께 확인해요.', output: '신청 · 사전 안내 · 매칭 동의' },
  { step: 1, week: '1주 · 1회기', title: '관계와 목표', description: '연락 방식과 대화의 범위를 약속하고, 내가 바라는 변화 한 가지를 정해요.', output: '멘토링 약속 · 나의 목표 · 시작 점검' },
  { step: 2, week: '3주 · 2회기', title: '선택과 작은 행동', description: '현재 상황과 선택지를 살펴보고, 일상에서 해볼 작은 행동을 직접 골라요.', output: '선택지 · 다음 행동 · 필요한 도움' },
  { step: 3, week: '5주 · 3회기', title: '중간 점검', description: '해본 일에서 배운 점을 돌아보고, 목표나 만남 방식을 조정해요. 재매칭도 요청할 수 있어요.', output: '중간 점검 · 다음 실천 · 지원 요청' },
  { step: 4, week: '8주 · 4회기', title: '마무리와 다음 한 걸음', description: '처음과 지금을 비교하고, 앞으로의 계획과 도움받을 관계를 함께 정리해요.', output: '종결 성찰 · 30일 계획 · 연장 여부' },
  { step: 5, week: '종료 30일 후', title: '이어가는 변화', description: '일상에서 이어간 행동과 추가로 필요한 도움을 짧게 돌아봐요.', output: '30일 점검 · 필요 시 후속 연결' },
];

export const SESSION_FLOW: { minutes: number; title: string; question: string; output: string }[] = [
  { minutes: 5, title: '안부와 오늘의 바람', question: '오늘은 들어드릴까요, 함께 정리할까요, 경험을 나눌까요?', output: '오늘 원하는 도움' },
  { minutes: 15, title: '충분히 듣기', question: '어떤 일이 있었고, 가장 이해받고 싶은 부분은 무엇인가요?', output: '내가 이해한 내용을 다시 확인' },
  { minutes: 15, title: '함께 질문하기', question: '나에게 중요한 것은 무엇이고, 이미 해본 일은 무엇인가요?', output: '오늘 다룰 질문과 선택 기준' },
  { minutes: 15, title: '가능성 넓히기', question: '다른 방법이나 도움받을 사람은 없을까요? 경험을 나눠도 괜찮을까요?', output: '선택지와 도움받을 자원' },
  { minutes: 5, title: '작은 행동 정하기', question: '다음 만남 전 직접 선택해서 해볼 한 가지는 무엇인가요?', output: '내가 정한 행동 · 확인할 때' },
  { minutes: 5, title: '요약과 피드백', question: '오늘 도움이 된 점과, 다음에는 바꾸고 싶은 점은 무엇인가요?', output: '합의한 요약 · 다음 일정 · 1분 피드백' },
];

export const MENTOR_TRAINING: { title: string; description: string; duration: number }[] = [
  { title: '청년의 선택을 존중하기', description: '멘토의 역할, 자발적 참여, 이해충돌, 기밀성의 범위와 연락 약속을 익혀요.', duration: 30 },
  { title: '경청과 질문 연습', description: '판단을 미루고 들은 내용을 확인해요. 조언 전 동의를 구하며 60분 회기를 연습해요.', duration: 30 },
  { title: '작은 실천과 피드백', description: '청년이 정한 목표를 행동으로 연결하고, 회기 기록·중간 점검·종결 대화를 연습해요.', duration: 30 },
  { title: '함께 지원하는 방법', description: '재매칭, 운영자 도움 요청, 전문 지원 연결, 최소 기록과 공개 범위를 사례로 점검해요.', duration: 30 },
];

export interface NextGenBenchmark {
  id: string;
  name: string;
  type: 'standard' | 'church' | 'university';
  fact: string;
  adaptation: string;
  url: string;
  dateNote: string;
}

export const BENCHMARKS: NextGenBenchmark[] = [
  {
    id: 'mentor-eepm', name: 'MENTOR · 효과적인 멘토링 운영 기준', type: 'standard',
    fact: '5판은 모집·사전교육·관계 형성과 지원·종결·프로그램 평가를 전 과정의 운영 요소로 다룹니다.',
    adaptation: '한 번의 매칭에서 끝나지 않고, 준비부터 종결까지 운영자가 흐름을 확인합니다.',
    url: 'https://eepm.mentoring.org/', dateNote: '5판 · 2026-12-14 확인 · 미국 청소년 멘토링 운영 기준',
  },
  {
    id: 'search-institute', name: 'Search Institute · 성장하는 관계', type: 'standard',
    fact: '돌봄, 성장 도전, 지원, 의사결정권 공유, 가능성 확장의 5요소를 제시합니다.',
    adaptation: '청년의 이야기를 듣고 선택권을 지키며, 혼자 찾기 어려운 사람과 기회를 연결합니다.',
    url: 'https://searchinstitute.org/resources-hub/developmental-relationships-framework', dateNote: '2026-12-14 확인 · 개념 참고, 자체 문항은 심리검사가 아닙니다',
  },
  {
    id: 'harvard-catalyst', name: 'Harvard Catalyst · 멘토링 협약과 연결', type: 'university',
    fact: '초기에 목표와 상호 기대를 합의하고, 여러 멘토로 구성된 지원 관계와 종결 평가를 권합니다.',
    adaptation: '주멘토와 약속을 정하고, 필요할 때 분야별 멘토·담당자로 연결합니다.',
    url: 'https://catalyst.harvard.edu/mentorship-in-clinical-and-translational-research/implementation-guidance-mentors-mentoring-program-leaders/', dateNote: '2026-12-14 확인 · 연구자 멘토링 운영 원리를 참고합니다',
  },
  {
    id: 'oxford-crankstart', name: 'Oxford · Crankstart 진로 멘토링', type: 'university',
    fact: '관심 분야의 전문가와 매칭하고, 멘티 사전교육과 운영팀 지원 아래 6개월 동안 4회 만납니다.',
    adaptation: '분야·일정을 확인하고, 청년도 첫 만남을 준비하도록 안내합니다.',
    url: 'https://www.ox.ac.uk/careers/internships/crankstart/the-crankstart-careers-mentoring-programme', dateNote: '2026-12-14 확인 · 취업 분야 사례, 8주 일정의 효과 근거는 아닙니다',
  },
  {
    id: 'port-city', name: 'Port City · 청년 일대일 동행', type: 'church',
    fact: '18~25세를 대상으로 공통 과정 1개월과 선택 과정 3개월을 운영하며, 멘토 교육과 월별 짧은 피드백을 안내합니다.',
    adaptation: '공통 대화 방식을 익힌 뒤 청년의 고민에 따라 주제를 고르고, 만남 중에도 피드백을 받습니다.',
    url: 'https://overflow.portcity.church/i-want-to-get-a-mentor', dateNote: '2026-12-14 확인 · 4개월 제자훈련 사례, 공개 성과 수치는 사용하지 않습니다',
  },
  {
    id: 'cfc-young-adults', name: 'Christian Fellowship Church · 청년 멘토링', type: 'church',
    fact: '18~29세 대상 9개월 과정으로 격주 60~90분 만남, 초기 관계 형성, 멘토 교육과 코디네이터 연락을 명시합니다.',
    adaptation: '첫 만남부터 답을 재촉하지 않고 관계를 만들며, 운영자가 멘토와 정기적으로 연결됩니다.',
    url: 'https://onlinecfc.com/yamentor', dateNote: '2026-12-14 확인 · 9개월 신앙·인생 동행 사례',
  },
  {
    id: 'manna-vocation', name: '만나교회 · 믿어줄게 알려줄게', type: 'church',
    fact: '2026년 스쿨과 캠프에서 직장생활·취업·이직·창업과 소명을 다루며 강의와 팀 멘토링을 함께 구성했습니다.',
    adaptation: '취업뿐 아니라 삶과 소명을 함께 다루고, 필요하면 분야별 소그룹 만남을 연결합니다.',
    url: 'https://manna.or.kr/%EC%82%AC%EC%97%AD/2026-%EB%AF%BF%EC%96%B4%EC%A4%84%EA%B2%8C-%EC%95%8C%EB%A0%A4%EC%A4%84%EA%B2%8C-%EC%8A%A4%EC%BF%A8-%EC%BA%A0%ED%94%84/', dateNote: '2026년 프로그램 · 2026-12-14 확인 · 효과 평가 자료는 확인하지 못했습니다',
  },
  {
    id: 'onnuri-one-to-one', name: '온누리교회 · 일대일 양육자 준비', type: 'church',
    fact: '일대일 제자양육을 운영하며, 양육자가 되기 전 양육자 과정 스쿨을 이수하도록 안내합니다.',
    adaptation: '경력만으로 바로 배정하지 않고, 공통 사전교육과 역할 확인을 거칩니다.',
    url: 'https://www.onnuri.org/missions/ministry-introduction/%EC%96%91%EC%9C%A1%EA%B3%BC-%EC%82%AC%EC%97%AD/%EC%82%AC%EC%97%AD-%EA%B5%AC%EC%84%B1', dateNote: '2026-12-14 확인 · 청년 고민 전용 프로그램은 아닙니다',
  },
];

// Three short, original reflection items. Do not combine into a clinical or
// spiritual maturity score; compare each person's own responses over time.
export const CHECKIN_ITEMS: { id: 'clarity' | 'confidence' | 'support'; label: string }[] = [
  { id: 'clarity', label: '지금 나에게 중요한 고민과 다음 방향을 설명할 수 있어요.' },
  { id: 'confidence', label: '내가 선택한 작은 행동을 시작할 자신이 있어요.' },
  { id: 'support', label: '필요할 때 도움을 요청할 사람이나 자원을 알고 있어요.' },
];

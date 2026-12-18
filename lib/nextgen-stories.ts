import type { NextGenTopic } from './nextgen';

// Fictional examples for the public introduction. Never populate from session records.
interface MentoringStory {
  topic: NextGenTopic;
  name: string;
  age: number;
  situation: string;
  photo: { file: string; alt: string; author: string; source: string };
  question: string;
  concern: string;
  mentor: string;
  followUp: string;
}

export const STORIES: MentoringStory[] = [
  {
    topic: 'career', name: '서윤', age: 24, situation: '졸업반',
    photo: {
      file: 'bakery.jpg', alt: '빵집 진열대에 가격표와 함께 놓인 바게트',
      author: 'lee seunghyub', source: 'https://unsplash.com/photos/freshly-baked-bread-displayed-in-a-bakery-Wl0cGdbfRf4',
    },
    question: '인턴 경험이 없는데 자기소개서에 뭘 쓰죠?',
    concern: '공고에는 늘 ‘문제를 해결한 경험’을 쓰래요. 저는 학교 다니면서 주말마다 빵집에서 일한 게 전부예요. 자소서 첫 줄만 세 번 지웠어요.',
    mentor: '“빵집에서 서윤 씨가 쉬는 날, 동료가 꼭 물어보는 일이 있었어요?” 서윤은 예약 케이크를 빠뜨리지 않으려고 만든 인수인계표를 떠올렸어요. 멘토와 함께 표를 만들기 전과 후의 토요일을 비교해 봤어요.',
    followUp: '서윤은 ‘성실하게 일했다’는 한 줄을 지우고, 주문 전화가 오면 누가 무엇을 적게 했는지 썼어요. 다음 만남엔 멘토가 면접관이 되어 “동료들은 그 표를 왜 쓰게 됐나요?”라고 물었어요.',
  },
  {
    topic: 'career', name: '준호', age: 27, situation: '입사 3개월 차',
    photo: {
      file: 'spreadsheet.jpg', alt: '노트북에서 표를 정리하는 손',
      author: 'Gorilla ROI Data Connector', source: 'https://unsplash.com/photos/hands-typing-on-a-laptop-displaying-a-data-spreadsheet-9fZuqBYlV1w',
    },
    question: '또 물어보면 일을 못한다고 생각할까요?',
    concern: '팀장님이 지난달 자료처럼 정리하라고 하셨는데 폴더에 파일이 다섯 개였어요. 저녁까지 혼자 만들었다가 다음 날 처음부터 다시 했어요.',
    mentor: '“그날 오전으로 돌아가면 뭘 하나만 확인하고 싶어요?” 준호가 판매량과 매출액 중 무엇이 중요한지 헷갈렸다고 하자, 멘토가 팀장 역할을 맡았어요. 준호는 화면을 보여주며 질문하는 연습을 했어요.',
    followUp: '이번엔 표 한 줄만 채워서 “매출액 순으로 정리하면 될까요?”라고 먼저 물었어요. 팀장이 수량도 보자고 했대요. 둘은 다음 업무를 받을 때 확인할 항목에 ‘비교 기준’을 적어 뒀어요.',
  },
  {
    topic: 'identity', name: '예린', age: 22, situation: '대학 3학년',
    photo: {
      file: 'stage.jpg', alt: '공연을 앞두고 조명이 켜진 무대',
      author: 'Elijah Ekdahl', source: 'https://unsplash.com/photos/empty-stage-with-lights-8XxF2kYHIgo',
    },
    question: '친구들 따라 시험을 준비하는 건 아닌지 모르겠어요.',
    concern: '친구들이 다 공무원 시험을 준비해서 저도 강의를 끊었어요. 그런데 공부가 끝나면 밤늦게까지 동아리 공연 순서표를 짜요. 그건 시간이 금방 가요.',
    mentor: '“공연이 끝났을 때 어떤 말이 제일 반가웠어요?” 예린은 출연자가 ‘덕분에 안 헤맸다’고 한 순간을 골랐어요. 멘토는 사람과 일정을 조율하는 일이 다른 곳에서도 즐거울지 확인할 방법을 물었어요.',
    followUp: '예린은 교내 행사 진행을 하루 맡아 봤어요. 시간표를 맞추는 건 좋았지만 현장 안내는 힘들었대요. 시험을 계속할지는 열어 두고, 다음엔 학교 행정실 선배에게 하루 일과를 들어보기로 했어요.',
  },
  {
    topic: 'relationships', name: '민재', age: 23, situation: '복학생',
    photo: {
      file: 'group-study.jpg', alt: '긴 테이블에 둘러앉아 자료를 펼친 학생들',
      author: 'Jaykumar Bherwani', source: 'https://unsplash.com/photos/students-studying-together-at-a-long-table-Dg8WzlOE1as',
    },
    question: '조별 과제만 하면 왜 제가 다 하고 있을까요?',
    concern: '자료가 안 오면 단체 채팅방에 “그냥 제가 할게요”라고 써요. 마감은 지키는데 발표 날엔 친구들 얼굴도 보기 싫어요.',
    mentor: '“그 말을 보내기 직전에 무슨 부탁을 하고 싶었어요?” 민재가 쓴 긴 메시지를 함께 읽고, 필요한 자료와 시간을 한 문장에 담아 봤어요. 멘토가 “오늘은 어려운데”라고 답하자 민재는 잠깐 말을 멈췄어요.',
    followUp: '실제 모임에서도 한 명이 늦겠다고 했어요. 이번에는 “그럼 언제까지 가능해?”라고 물었고, 두 사람이 발표 순서를 바꿨어요. 다음 만남에선 답이 아예 없을 때 언제 다시 연락할지도 정했어요.',
  },
  {
    topic: 'relationships', name: '다은', age: 26, situation: '취업 준비 중',
    photo: {
      file: 'dinner.jpg', alt: '밥과 국, 반찬이 놓인 식탁',
      author: 'Markus Winkler', source: 'https://unsplash.com/photos/a-table-topped-with-plates-of-food-and-bowls-of-rice-2nFt8pIeKWo',
    },
    question: '엄마가 면접 결과를 물을 때마다 왜 화가 날까요?',
    concern: '집에 오면 엄마가 “연락 왔어?”부터 물으세요. 걱정하시는 건 아는데 저도 모르게 목소리가 커져요. 요즘은 일부러 늦게 들어가요.',
    mentor: '“현관문을 열었을 때 어떤 말을 들으면 좋겠어요?” 다은은 ‘밥 먹었니’ 정도면 좋겠다고 했어요. 멘토와 역할을 바꿔 가며, 결과를 언제 어떻게 이야기하고 싶은지 말해 봤어요.',
    followUp: '다은은 산책하며 “결과가 오면 제가 먼저 말할게요. 오늘은 같이 밥 먹어요”라고 했어요. 며칠 뒤 같은 질문을 또 받았을 땐 여전히 화가 났대요. 멘토와 다시 연습하면서 “엄마, 우리 산책할 때 한 얘기 기억나세요?”로 말을 시작해 봤어요.',
  },
  {
    topic: 'faith', name: '현우', age: 25, situation: '청년부 반주자',
    photo: {
      file: 'piano.jpg', alt: '피아노 건반 위에 펼친 악보',
      author: 'Joachim Schnürle', source: 'https://unsplash.com/photos/sheet-music-rests-on-a-wooden-piano-keyboard-VyHQ41BPN3s',
    },
    question: '한 달만 봉사를 쉬고 싶은데, 믿음이 부족한 걸까요?',
    concern: '토요일 마감 근무를 하고 주일 아침에 연습하러 가요. 요새는 예배 내내 다음 곡 실수할까 봐 악보만 봐요. 대타를 구하는 것도 미안하고요.',
    mentor: '“오늘은 어떤 이야기를 먼저 해볼까요?” 현우가 근무표부터 꺼내자 멘토도 달력을 펼쳤어요. 두 사람은 반주를 맡고 싶은 날과 회복할 시간이 필요한 날을 따로 표시했어요.',
    followUp: '현우가 담당자에게 한 달간 격주로 맡고 싶다고 했어요. 한 주는 교대할 사람이 없어서 연습 시간을 옮겼어요. 멘토는 다음 만남에서 “반주를 쉬었던 날, 예배는 어땠어요?”라고 물었어요.',
  },
  {
    topic: 'faith', name: '소희', age: 28, situation: '디자이너',
    photo: {
      file: 'design.jpg', alt: '화면 설계 스케치를 함께 검토하는 모습',
      author: 'UX Indonesia', source: 'https://unsplash.com/photos/man-designing-wireframes-at-desk-with-laptop-pqzRfBhd9r0',
    },
    question: '교회 밖에서 하는 일도 소명이 될 수 있나요?',
    concern: '친구가 선교를 준비하는 이야기를 들으면 제 일이 작아 보여요. 저는 하루 종일 쇼핑몰 반품 안내 화면을 고치거든요.',
    mentor: '소희가 일과 신앙을 함께 이야기하고 싶다고 하자 멘토가 물었어요. “그 화면이 바뀌면 누구의 하루가 조금 편해질까요?” 두 사람은 소희가 기억하는 고객의 불편을 하나씩 짚어 봤어요.',
    followUp: '소희는 반품 접수 버튼을 못 찾았다는 문의를 떠올려 안내 문구 두 가지를 만들고 동료에게 읽어 달라고 했어요. 다음 만남에는 ‘처음 쓰는 사람도 혼자 할 수 있게 돕는 일’이라고 자기 일을 소개했어요.',
  },
  {
    topic: 'life', name: '지안', age: 21, situation: '통학생',
    photo: {
      file: 'library.jpg', alt: '도서관 책장 옆 긴 책상에서 공부하는 학생들',
      author: 'Fer Troulik', source: 'https://unsplash.com/photos/people-studying-at-tables-in-a-modern-library-ct1NZSUSWUc',
    },
    question: '새벽 기상부터 실패하면 하루를 다 망친 기분이에요.',
    concern: '왕복 세 시간 통학해요. 아침 여섯 시에 영어 공부를 하려고 알람을 맞추는데 한 번 끄면 그날은 책을 아예 안 펴요.',
    mentor: '“지난주에 딱 한 번이라도 책을 펼친 곳이 어디였어요?” 수요일 공강에 도서관에 갔다는 말에 멘토가 시간표를 같이 봐도 될지 물었어요. 지안은 수업 사이 빈 시간 두 칸을 골랐어요.',
    followUp: '화요일엔 친구와 점심을 먹느라 잊었고 수요일엔 영어 한 문단을 읽었어요. 두 사람은 수요일에 무엇이 달랐는지 살폈어요. 지안은 다음 주에도 수업이 끝나면 도서관부터 들르기로 했어요.',
  },
  {
    topic: 'life', name: '건우', age: 26, situation: '첫 자취',
    photo: {
      file: 'meal-prep.jpg', alt: '한 끼씩 나눠 담은 세 개의 도시락',
      author: 'Ella Olsson', source: 'https://unsplash.com/photos/meal-prep-containers-with-healthy-food-lMcRyBx4G50',
    },
    question: '월급날까지 열흘이나 남았는데 또 돈이 빠듯해요.',
    concern: '매달 가계부 앱을 깔았다가 며칠 만에 지워요. 퇴근이 늦으면 배달을 시키는데, 결제 내역을 보면 또 제가 한심해져요.',
    mentor: '“금액은 보여주지 않아도 돼요. 지난주에 배달을 주문한 날엔 무슨 일이 있었어요?” 달력을 짚어 보니 일찍 퇴근한 날에도 냉장고가 비어 있으면 배달을 시켰어요. 건우는 늦게 와도 바로 먹을 수 있는 메뉴를 두 가지 골랐어요.',
    followUp: '장을 봤지만 채소는 또 시들었어요. 대신 얼려 둔 볶음밥은 이틀 모두 꺼내 먹었대요. 멘토와 장보기 목록을 다시 보면서 건우는 다음 주엔 한 끼씩 나눠 둘 수 있는 것만 사 보기로 했어요.',
  },
  {
    topic: 'transition', name: '태윤', age: 24, situation: '전역 후 복학 준비',
    photo: {
      file: 'campus.jpg', alt: '대학 캠퍼스 건물 사이를 걷는 사람들',
      author: 'Navyorange.jpeg', source: 'https://unsplash.com/photos/people-walking-on-a-college-campus-with-modern-buildings-dd-ghwsp-kc',
    },
    question: '동기들은 다 졸업하는데 저 혼자 어떻게 돌아가죠?',
    concern: '수강 신청 화면을 켰다가 그냥 닫았어요. 전공 수업 이름도 바뀌었고, 같이 들을 사람도 없어요. 한 학기 더 쉴까 싶어요.',
    mentor: '“복학 첫날을 떠올리면 어느 장면에서 발이 멈춰요?” 태윤은 혼자 실습 조를 구하는 순간이라고 했어요. 멘토와 함께 조교에게 보낼 메일에 조 편성 방식과 첫 수업 준비물을 적었어요.',
    followUp: '조교에게 첫 시간에 조를 정한다는 답이 왔어요. 여전히 낯설 것 같다는 말에 멘토가 먼저 가 보고 싶은 곳을 물었어요. 태윤은 개강 전에 실습실을 찾아가 보고 복학생 모임에도 들르기로 했어요.',
  },
];

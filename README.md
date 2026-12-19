# Keep Mentor

이 앱은 스타트업 멘토링을 기록합니다. 멘토링은 **진단 → 처방 → 실험 → 점검** 순서로 진행하고, 기록은 사람이 먼저 쓰고 AI는 그 뒤에 보완합니다.

- 방법론: 코어 7축·12문항, 증거등급(E0~E4)에 따른 점수 상한, 단계 관문, 레드플래그, 실험 카드
- AI 연계: 앱은 Claude API를 호출하지 않습니다. 대신 작업별 데이터 패킷을 만들어 주고, 멘토가 별도 Claude 프로젝트에서 처리한 결과를 다시 붙여 넣습니다.
- 사람 점검 지점: 아래 항목은 반드시 사람이 직접 씁니다. 이 칸이 비어 있으면 AI 패킷을 만들거나 다음 단계로 넘어갈 수 없습니다.
  - 멘토: 회차별 핵심 3줄, 단계 전환 근거
  - 멘티: 회차마다 "내가 이해한 핵심"과 "이번 2주에 할 일"

## 화면

| 경로 | 내용 | 로그인 |
| --- | --- | --- |
| `/about` | 소개(기관·도입 검토자용): 해결하는 문제 3가지, 진행 절차 요약, 네 가지 원칙, 사례집 안내, 대상 기관, 도입 CTA. 방법론 세부(증거등급·실험·사람과 AI·성과 측정·근거)는 `/`로 링크만 함 | 불필요 |
| `/` | 방법론 상세 (첫 화면): 진행 절차, 진단 기준, 단계 판정과 관문(`#gates`), 사람과 AI, 전문가 패널, 성과 측정, 근거. 옛 주소 `/method`는 `/`로 영구 이동(next.config.mjs) | 불필요 |
| `/stages` | 성장 단계 가이드 (멘티 참고자료): 단계 지도·관문, 단계별 집중할 일과 함정, 선배 기업의 단계별 여정(1차: 토스랩·잔디). 사례는 `lib/journeys.ts`에 추가 | 불필요 |
| `/mentor-path` | 정부지원 멘토 되기 (멘토 지망자 참고자료): 멘토링 역할 6갈래, 공고별 자격 기준(근거 연도·출처), 경력 자가진단(브라우저 안에서만 계산)·추천 경로·멘토 프로필 초안, 준비 로드맵·증빙·윤리, FAQ. 기준 데이터는 `lib/mentor-path.ts` | 불필요 |
| `/special` | 특별 멘토링 허브: 기본 스타트업 서비스와 구분된 목적별 프로그램 목록, 대상·운영 주체·주제·소개 및 참여 공간 | 불필요 |
| `/nextgen` | 다음세대 프로그램 소개. 청년 10명의 가상 멘토링 사례(`#ng-stories`), SaGA 갓생 멘토링의 맥락, 6개 고민 분야, 8주·4회기 여정, 60분 대화, 멘토 교육, 국내외 공식 사례 | 불필요 |
| `/nextgen/workspace` | 기존 계정으로 신청·양측 수락·회기 기록·개인 피드백·자가점검·종합 성찰·30일 후속 확인. 운영자는 배정과 보호 기준을 충족한 집계를 확인 | 필요 |
| `/cases`, `/cases/[id]` | 사례집: 사례 분류(S0~S5)·트랙별 멘토링 사례(건수는 `data/cases.json`에서 계산), B2B·PoC 플레이북, 3회차 단기 프로그램, 수행보고서 예시 | 로그인 또는 열람 코드 |
| `/solutions` | 도입 안내: 패키지 3종, 도입 절차, 결과물, FAQ, 도입 문의 | 불필요 |
| `/login` | 로그인 (데모: 역할 선택) | - |
| `/home` | 내 멘토링 대시보드 | 필요 |
| `/eng/[id]` | 멘토링 건: 진행 단계, 핵심 지표, 8개 탭 | 필요 |

## 내비게이션

`/special`의 가상 사례 링크와 `/nextgen` 첫 화면에서 `/nextgen#ng-stories`로 이동합니다. `lib/nextgen-stories.ts`에는 직접 창작한 인물과 대화만 담습니다. 실제 회기 기록이나 참여자의 후기를 가져오지 않습니다. 첫 사례는 펼쳐 두며 각 질문을 선택해 고민, 멘토와 나눈 대화, 다음 만남을 확인합니다.

기본 메뉴는 `lib/nav.ts`, 목적별 특별 프로그램 목록은 `lib/special-programs.ts`에서 관리합니다. 공개 상단 메뉴(`PUBLIC_TOP`), 모바일 메뉴, 푸터(`FOOTER_GROUPS`), 앱 상단바(`APP_TOP`·`APP_ADMIN`)는 기본 메뉴를 읽고, 특별 메뉴·허브·홈 특별 영역은 동일한 프로그램 목록을 사용합니다.

- 기본 서비스와 대상·목적·운영 방식이 다른 프로그램은 `/special` 아래의 **특별 멘토링** 영역으로 구분합니다. `PUBLIC_TOP`·`APP_TOP`·`APP_MORE`에는 특별 프로그램의 직접 링크를 추가하지 않습니다.
- PC에는 기본 메뉴와 시각적으로 분리된 특별 멘토링 진입점을 둡니다. 모바일은 단일 토글을 유지하고 같은 패널 안에 두 열의 특별 멘토링 그룹을 둡니다. 푸터와 홈에도 독립 영역을 사용합니다.
- 새로운 프로그램은 `SPECIAL_PROGRAMS`에 제목·소개 경로·참여 경로·대상·운영 주체·설명·주제를 등록합니다. 실제 제공 중인 프로그램만 등록하면 허브·메뉴·푸터·홈에 함께 나타납니다.
- 프로그램 상세/참여 화면에서는 공용 `SpecialSectionBar`로 소개·나의 동행과 상위 허브를 연결합니다. `/nextgen`·`/nextgen/workspace`의 기존 주소와 로그인 복귀 경로는 유지합니다.

- 같은 목적지는 어디서나 `LINKS`의 같은 라벨을 씁니다. 페이지 안 버튼도 `LINKS.cases.label`처럼 참조합니다.
- 방법론 페이지 섹션 링크는 `methodHref('gates')`처럼 `METHOD_ANCHORS` 상수로 만듭니다.
- `auth`(guest·user·admin)로 로그인 상태에 맞지 않는 링크는 자동으로 숨깁니다. `locked`는 자물쇠를 붙입니다.
- 새 공개 경로를 추가하면 `lib/activity.ts`의 `safePath` 허용 목록에도 넣어야 방문 기록이 `/other`로 묶이지 않습니다.
- 페이지 제목·설명은 각 경로의 `layout.tsx`에 있습니다. 로그인 후 화면과 로그인·설정 화면은 검색 노출을 막습니다(noindex).

## 모드

| 모드 | 저장 위치 | 용도 |
| --- | --- | --- |
| `demo` (기본) | 브라우저 localStorage | Vercel에 바로 올려 시연합니다. 데모 사용자 3명(멘토·멘티·기관)과 예시 데이터가 들어 있습니다. |
| `live` | Supabase PostgreSQL 또는 기존 Google Sheets | 실제 운영에 씁니다. `STORAGE_PROVIDER`로 선택합니다. |

## 로컬 실행

```bash
npm install
npm run dev
```

http://localhost:3000 에서 데모 모드로 열립니다.

## Vercel 배포

1. Vercel → Add New → Project에서 이 GitHub 저장소를 Import합니다. 프레임워크는 Next.js로 자동 인식됩니다.
2. 처음에는 환경변수 없이 배포해도 됩니다. 이 경우 데모 모드로 동작합니다.
3. live 모드로 쓰려면 아래 환경변수를 설정한 뒤 Redeploy합니다.

| 변수 | 값 |
| --- | --- |
| `NEXT_PUBLIC_MODE` | `live` |
| `STORAGE_PROVIDER` | 이전 검증 후 `supabase` (미설정 시 기존 `sheets` 유지) |
| `SUPABASE_URL` | Supabase 프로젝트 URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase 서버 전용 service_role 키 또는 secret key |
| `SESSION_SECRET` | 로그인 쿠키 서명용 임의의 긴 문자열 |
| `NEXT_PUBLIC_CONTACT_EMAIL` | 도입 문의를 받을 이메일 (없으면 문의 버튼이 비활성화됨, 데모 모드에서도 설정 가능) |

## Supabase 전환 (기존 GitHub·Vercel 유지)

[데이터 이전 및 운영 전환 절차](docs/supabase-migration.md)를 따릅니다. 기존 `keepmentor.vercel.app` 프로젝트와 도메인을 그대로 사용하며, 복사 검증 전까지는 Sheets를 유지합니다. SQL은 `supabase/migrations/202611080001_keepmentor.sql`입니다.

```bash
# Node.js 24, 추가 패키지 불필요
node --test tests/*.test.mjs
npm run build
npm run typecheck
```

## 기존 Google Sheets 연결 (STORAGE_PROVIDER=sheets)

1. 새 Google 스프레드시트를 만들고, 확장 프로그램 → Apps Script에 `gas/Code.gs` 내용을 붙여 넣습니다.
2. 프로젝트 설정 → 스크립트 속성에 `SECRET`을 추가합니다.
3. 배포 → 새 배포 → 웹 앱으로 배포합니다. 실행 계정은 "나", 액세스는 "모든 사용자"로 설정하고, 나온 URL을 `GAS_URL`에 넣습니다. 요청마다 SECRET을 확인하므로 URL만으로는 데이터에 접근할 수 없습니다.
4. 시트를 만들고 첫 관리자를 등록하는 작업을 1회 실행합니다.

```bash
curl -X POST https://<your-app>.vercel.app/api/setup -H 'Content-Type: application/json' -d '{"secret":"<GAS_SECRET>","admin_email":"you@example.com","admin_name":"관리자","admin_code":"<접근코드>"}'
```

5. 관리자로 로그인해 관리 화면에서 프로그램과 사용자(멘토·멘티)를 등록하고, 각자에게 접근 코드를 전달합니다.

시트 구조는 `lib/schema.ts`에 정의되어 있습니다. 시트는 Users, Programs, Companies, Engagements, Assessments, Sessions, Experiments, AIJobs, PanelRuns, MentorMeetings, AuditLog입니다.

## Claude 프로젝트 연계

1. 앱의 "Claude 프로젝트 설정" 화면(`/guide`)에 있는 텍스트를 Claude 프로젝트의 지침에 붙여 넣습니다.
2. 멘토링 건 → AI 작업함에서 작업 유형을 고르고 패킷을 만든 뒤 복사합니다. 작업 유형은 다섯 가지입니다.
   - J1 사전 브리핑
   - J2 회차 일지 정리
   - J3 증거등급 검토
   - J4 종합 리포트
   - J5 전문가 패널
3. Claude 프로젝트의 대화에 패킷을 붙여 넣습니다. 회의록은 앱에 올리지 않고, 그 대화에만 첨부합니다.
4. Claude 응답 전체를 "결과 가져오기"에 붙여 넣고, 검증·미리보기를 거쳐 멘토가 확정합니다.

패킷에는 실명, 연락처, 사업자번호가 들어가지 않으며 기업명은 "A사"로 바뀝니다. 나중에 API로 자동화할 때는 `lib/packets.ts`의 패킷 생성·검증 함수를 그대로 쓰고, 복사·붙여넣기 단계만 바꾸면 됩니다.

## 구조

### 다음세대 멘토링

[운영 설계와 공식 근거](docs/nextgen-mentoring.md)에 8주 파일럿, 매칭·교육·회기 진행·평가·후속 지원을 정리했습니다. 8주·4회기는 KeepMentor의 제안이며, 기존 교회가 이 일정으로 운영 중이거나 공식 승인했다는 의미는 아닙니다.

- 기존 `NEXT_PUBLIC_MODE`, 로그인, `serverStore()`를 그대로 사용합니다. Supabase 운영에서는 기존 `km_engagements.data` JSONB에 `kind: nextgen`, `ng_program: saga-nextgen-v1`을 기록합니다. 새 DB·테이블·SQL 마이그레이션은 필요하지 않습니다.
- 다음세대용 API는 `lib/nextgen-actions.ts`에서 권한과 입력을 검증합니다. 기존 기업 진단·AI·역할 배정 API에서는 다음세대 기록을 차단합니다. 현재 AI 자동 상담이나 원문 전송은 없습니다.
- 멘토와 청년이 모두 수락해야 목표와 해당 멘토의 회기 기록을 공유합니다. 재매칭 시 이전 회기 원문을 새 멘토에게 공개하지 않으며 작성하지 않은 회기는 수정할 수 없습니다.
- 개인 피드백·자가점검·성찰은 본인에게만 반환합니다. 운영자가 담당 멘토를 겸하면 해당 청년의 독립 지원 요청을 열람·처리하지 못합니다. 배정된 멘토 이외의 운영 담당자가 필요합니다.
- 참여 철회는 해당 동행의 목표·선호·회기·피드백·자가점검·성찰을 삭제합니다. 계정과 최소 신청·철회 식별 메타데이터는 유지됩니다. 종결 30일 이후 후속 점검을 열며 자동 알림·정기 파기 작업은 제공하지 않습니다.
- 서로 다른 창의 수정 충돌은 기존 PostgreSQL의 조건부 `PATCH`로 거절합니다. 동시 중복 신청은 같은 생성 세대의 결정적 식별자와 기존 기본키로 방지합니다. 멘토 정원은 배정 전 현재 건수를 확인하는 운영 점검이며 서로 다른 신청의 동시 배정에 대한 DB 전역 정원 제약은 아닙니다.
- Sheets 운영자는 추가된 `compare_update` 작업이 있는 `gas/Code.gs`를 재배포해야 합니다. 이전 스크립트는 안전한 조건부 저장을 지원하지 않아 신규 기능의 저장이 실패합니다. Supabase는 추가 설정이 필요 없습니다.

검증: `node --test tests/*.test.mjs`, `npm run build`, 로컬 4173 서버에서 `node scripts/qa-family-ui.cjs`, `node scripts/qa-nextgen-ui.cjs`, `node scripts/qa-nextgen-flow.cjs`. 신규 브라우저 검사는 로컬 주소만 허용하고 외부·API 요청을 차단합니다. `NEXTGEN_QA_CHROME`으로 로컬 Chromium 실행 경로를 지정할 수 있습니다. 동행 전체 흐름 검사는 가상 체험 빌드만 허용합니다.

```
app/            화면 (Next.js App Router)과 API 라우트 (/api/login, /api/rpc, /api/setup)
components/     UI
lib/methodology.ts  방법론 상수 (문항, 증거등급, 관문, 이슈 코드)
lib/scoring.ts      점수·병목·레드플래그·단계 계산
lib/packets.ts      AI 패킷 생성과 결과 검증, 사람 점검 규칙
lib/actions.ts      비즈니스 규칙과 권한 (live는 서버, demo는 브라우저에서 같은 코드 실행)
lib/store.ts        저장소 인터페이스와 기존 Apps Script / localStorage 어댑터
lib/server-store.ts 서버 저장소 선택
lib/supabase-store.ts Supabase 서버 전용 어댑터
gas/Code.gs         Google Apps Script 저장소
```

## 브랜드와 사진

- 로고(`components/Logo.tsx`, `app/icon.svg`)는 Keep121의 아치와 앰버 점을 잇고, 멘토의 안내를 뜻하는 상승 화살표를 더했습니다. 색상: Indigo `#23306B`, Dawn `#F2A541`, Pasture `#3E8E6E`.
- 사진은 Unsplash 라이선스 무료 사진입니다. 출처는 `public/images/CREDITS.md`에 있습니다.
- 다음세대 가상 사례는 `public/images/nextgen/`의 참고 사진을 사용합니다. 사진이나 작가명을 누르면 Unsplash 원본이 새 창으로 열립니다. 교체 시 `lib/nextgen-stories.ts`의 대체 설명·작가·출처와 사진 출처 문서를 함께 수정합니다.

## 사례집 데이터

`data/cases.json`(서버 전용, 로그인 또는 `CASES_CODE` 열람 코드로만 공개)은 Joyhouse 스타트업 멘토링(`holyjoekang/joyhouse`의 `data/mentoring/mentoring.json`)에서 만듭니다. 원본이 바뀌면 다시 실행합니다.

```bash
python3 scripts/import_joyhouse_cases.py /path/to/joyhouse
```

사례는 에이전트 시뮬레이션으로 만든 것이며 실제 기업 기록이 아닙니다. 미팅 기록(meetings.json)은 실명 대화라 옮기지 않습니다.

## 회의록 Markdown과 건별 역할

- 회차 → 회의록 가져오기에서 붙여넣기 또는 `.md`/`.txt` 파일을 읽고, 나눠 보기 후 Markdown을 편집·저장합니다. 저장한 회차의 수정 화면에서도 편집할 수 있고 `.md 다운로드`로 파일을 보관합니다. 가져온 원문은 별도로 보존합니다.
- 관리 → 멘토링별 역할 배정에서 등록된 사용자에게 각 건의 멘토·멘티·기관 담당자 역할을 지정합니다. 같은 사용자가 건마다 다른 역할을 가질 수 있습니다. 기관 담당자는 배정된 건을 조회하며, 회차 기록은 멘토가, 멘티 확인은 멘티가 수정합니다.
- 시스템 관리자는 사용자·프로그램·역할 배정을 관리합니다. 시스템 관리자라는 이유만으로 배정되지 않은 건이나 공유받지 않은 개인 회의가 공개되지 않습니다. 기존 기관 담당자의 접근은 각 건에 명시적으로 배정해야 합니다.
- 외부 멘토에게 받는 멘토링은 멘티 역할을 유지하면서 직접 기록할 수 있습니다.
- Supabase는 JSONB 필드를 사용하므로 이번 기능에 별도 SQL은 필요하지 않습니다. Sheets는 어댑터가 새 헤더를 추가합니다. 기존 회의록을 일괄 변환하거나 운영 데이터의 역할을 자동 변경하지 않습니다.

```bash
node --test tests/*.test.mjs
```

운영 DB 전환 시 `READ_ONLY_MODE=1`로 API 저장과 초기 설정을 일시 중단하고 조회·로그인은 유지합니다. 전환 검증 후 `0`으로 되돌려 재배포합니다.

## 연말연시 첫 화면

한국 시간 2026년 12월 20일부터 연말 인사를, 2027년 1월 1일부터 새해 인사를 보여주며 1월 16일에 기본 화면으로 돌아갑니다. 열린 탭과 복귀한 탭 모두 날짜를 다시 확인합니다. 로컬 서버에서 `node scripts/qa-holiday-ui.cjs`로 전환, 화면 폭과 이동을 검증합니다.

[Sunrise in the clouds.jpg](https://commons.wikimedia.org/wiki/File:Sunrise_in_the_clouds.jpg) · Karunakar Rayker · [CC BY 2.0 조건](https://creativecommons.org/licenses/by/2.0/). 원본을 축소해 WebP로 변환했고 화면 비율에 따라 일부만 표시합니다.

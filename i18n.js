/* OJOb 한국어·영어 (알바생이 보는 화면: 첫 화면·로그인·가입·내 홈 알바 화면)
 * 한국어 원문을 그대로 두고, 고른 언어로 화면 글자만 바꿔요. 사장님 화면([data-i18n-skip])은 한국어 그대로예요.
 * 저장되는 값은 바뀌지 않도록, 번역한 요소에는 원문을 data-ko로 남겨요 (koT(el)로 읽어요).
 * 줄 형식: 한국어|English   ({n}=숫자, {x}=아무 글자) */
(function () {
  const LANGS = [['ko', '한국어'], ['en', 'English']];
  const CODES = LANGS.map(l => l[0]);
  window.koT = el => !el ? '' : String(el.getAttribute && el.getAttribute('data-ko') || el.textContent || '').trim();

  function pick() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q && CODES.includes(q)) { localStorage.setItem('ojob_lang', q); return q; }
      const s = localStorage.getItem('ojob_lang'); if (s && CODES.includes(s)) return s;
      // 외국인 가입 링크(fx=1)는 언어를 고른 적이 없으면 영어로 시작
      if (new URLSearchParams(location.search).get('fx') === '1') return 'en';
    } catch (e) {}
    const nav = (navigator.languages || [navigator.language || 'ko']).map(x => String(x).toLowerCase());
    return nav.some(x => x.startsWith('ko')) ? 'ko' : 'en';
  }
  const lang = pick();
  const RAW = String.raw`
일이 필요할 때,|When you need work,
짧은 알바도 모이면|Even short gigs add up
경력이 됩니다.|to real experience.
알바로 시작하기|Start as a worker
사람이 필요할 때.|When you need people.
실력이 입증된 알바를,|Proven part-timers,
우리 동네에서.|right in your neighborhood.
사장님으로 시작하기|Start as an employer
외국인·유학생도 가입할 수 있어요|Foreigners and international students can sign up
외국인·유학생|Foreigners and international students
일하려면 기본적인 한국어가 필요해요. 가입은 영어로도 할 수 있어요.|You'll need basic Korean to work. You can sign up in English.
짧은 알바도 모이면,|Even short gigs add up,
나만의 포트폴리오.|to your own portfolio.
해온 일을 한곳에 모으고, 링크 하나로 보여주세요.|Keep all your work in one place and share it with one link.
내 포트폴리오 만들기|Create my portfolio
샘플 보기|See a sample
일한 곳|Places worked
누적 경력|Total experience
확인된 경력|Verified experience
경력 확인|Verified
본인 작성|Self-reported
예시 화면 · 눌러서 샘플 보기|Example · Tap to see a sample
가까운 곳에서,|Nearby,
맞는 사람을.|the right people.
공고는 무료. 경력과 조건을 한눈에 비교하세요.|Posting is free. Compare experience and conditions at a glance.
무료로 공고 올리기|Post a job for free
조건 적합도|Match score
카페 경력|Cafe experience
확인됨|Verified
근무 가능 시간|Available hours
일치|Match
거리|Distance
예시 화면 · 실제 사용자 아님|Example · Not a real user
OJOb은 이렇게 달라요|What makes OJOb different
확인된 경력만 따로 표시|Verified experience shown separately
가까운 매칭|Nearby matching
거리·시간·경험으로 추천|Recommended by distance, time and experience
가입 무료|Free to join
알바도, 사장님도|For workers and employers
지금, OJOb에서|Start now
시작해 보세요.|on OJOb.
알바로 시작|Start as a worker
사장님으로 시작|Start as an employer
OJOb은 구인·구직 정보를 제공하며, 급여 지급과 근로계약은 당사자가 직접 진행합니다.|OJOb provides job information. Pay and employment contracts are handled directly between the parties.
이용약관|Terms of Service
개인정보 처리방침|Privacy Policy
회원가입|Sign up
로그인|Log in
로그아웃|Log out
내 홈|My home
메인|Home
메인으로|Go to home
홈으로|Go to home
가입한 휴대폰 번호로 로그인해요|Log in with the phone number you signed up with
휴대폰 번호|Phone number
인증번호|Verification code
인증번호 6자리|6-digit code
인증번호 받기|Get code
카카오로 로그인|Log in with Kakao
또는|or
카카오 계정 확인 완료!|Kakao account confirmed!
처음 한 번만 가입한 휴대폰 번호로 인증해 주세요. 다음부터는 카카오 버튼 한 번으로 로그인돼요.|Verify with your registered phone number just once. Next time, one tap on Kakao logs you in.
로그인됐어요|You're logged in
아직 회원이 아니신가요?|Not a member yet?
가입을 마쳤어요|You're signed up
가입한 번호로 인증번호를 받으면 바로 시작해요|Get a code on your registered number to start
휴대폰 번호를 정확히 입력해 주세요.|Please enter a valid phone number.
문자로 받은 6자리 숫자를 입력해 주세요.|Enter the 6-digit code from the text message.
보내는 중…|Sending…
잠시 후 다시 시도해 주세요.|Please try again in a moment.
연결이 불안정해요. 잠시 후 다시 시도해 주세요.|Connection is unstable. Please try again in a moment.
카카오 계정을 확인하는 중…|Checking your Kakao account…
카카오 로그인을 취소했어요.|Kakao login was canceled.
카카오 로그인을 하지 못했어요. 다시 시도해 주세요.|Kakao login failed. Please try again.
카카오 로그인을 확인하지 못했어요. 다시 시도해 주세요.|Couldn't confirm Kakao login. Please try again.
로그인 요청 정보가 맞지 않아요. 카카오 버튼을 다시 눌러 주세요.|Login request didn't match. Please tap the Kakao button again.
페이지를 찾지 못했어요|Page not found
주소가 바뀌었거나 없는 페이지예요.|The address changed or the page doesn't exist.
포트폴리오 샘플 보기|See a portfolio sample
아직 공개되지 않은 포트폴리오예요|This portfolio isn't public yet
인터넷에 연결되어 있지 않아요|You're offline
와이파이나 데이터를 확인한 뒤|Check your Wi-Fi or data,
다시 시도해 주세요.|then try again.
다시 시도|Try again
유형 선택|Choose type
본인인증|Identity check
기본 정보|Basic info
지역·직종|Area & job type
근무 시간대|Work hours
경력 등록|Experience
약관 동의|Terms
완료|Done
시작하기|Get started
OJOb에 오신 걸 환영해요!|Welcome to OJOb!
어떤 방식으로 사용하실 건가요?|How will you use OJOb?
구직자|Job seeker
일하고 싶어요.|I want to work.
알바·단기 일자리 찾기|Find part-time and short-term jobs
사업주|Employer
사람을 구해요.|I'm hiring.
경험과 조건으로 알바생 비교하기|Compare workers by experience and conditions
알바생·사장님 중 하나를 골라 주세요|Choose worker or employer
다음으로|Next
이전으로|Back
간편하게|Quick
본인 확인해요|identity check
평소 쓰는 인증서 앱으로 1분이면 끝나요.|Takes about a minute with a Korean verification app (PASS, Naver, Toss, Kakao, Payco).
네이버|Naver
토스|Toss
카카오|Kakao
페이코|Payco
이름|Name
실명 입력|Full legal name
간편 본인인증 하기|Verify identity
인증 진행 중…|Verifying…
✓ 본인인증 완료|✓ Identity verified
이름과 휴대폰 번호를 입력해 주세요.|Please enter your name and phone number.
인증이 취소됐어요.|Verification was canceled.
인증에 실패했어요. 다시 시도해 주세요.|Verification failed. Please try again.
인증이 완료되지 않았어요. 다시 시도해 주세요.|Verification wasn't completed. Please try again.
외국인은 외국인등록증과 본인 명의 한국 휴대폰이 있으면 PASS로 인증할 수 있어요.|Foreigners can verify with PASS if they have an alien registration card and a Korean phone in their own name.
기본 정보를|Enter your
입력해주세요|basic info
사장님께 보일 이름이에요.|This is the name employers will see.
사진 추가|Add photo
이름 또는 표시명|Name or display name
생년월일|Date of birth
연도|Year
opt:월|Month
opt:일|Day
{n}년|{n}
{n}월|{n}
{n}일|{n}
만 15세 이상부터 가입할 수 있어요.|You must be 15 or older to sign up.
만 15세 미만은 근로기준법상 일할 수 없어 가입할 수 없어요.|Under 15s can't work under the Labor Standards Act, so they can't sign up.
이름을 입력해 주세요.|Please enter your name.
생년월일을 모두 골라 주세요.|Please select your full date of birth.
어디서 일하고 싶으세요?|Where do you want to work?
희망 지역과 직종을 선택해주세요. 복수 선택 가능해요.|Choose preferred areas and job types. You can pick more than one.
희망 지역|Preferred areas
예: 마포구, 강남구|e.g. Mapo-gu, Gangnam-gu
추가|Add
희망 직종|Preferred job types
희망 지역을 하나 이상 입력하고 추가를 눌러 주세요.|Enter at least one area and tap Add.
희망 직종을 하나 이상 골라 주세요.|Choose at least one job type.
언제 일할 수 있어요?|When can you work?
근무 가능한 시간대를 선택해주세요. 복수 선택 가능해요.|Choose the times you can work. You can pick more than one.
일할 수 있는 요일을 하나 이상 골라 주세요.|Choose at least one day you can work.
일할 수 있는 시간대를 하나 이상 골라 주세요.|Choose at least one time slot.
요일|Days
시간대|Time of day
월|Mon
화|Tue
수|Wed
목|Thu
금|Fri
토|Sat
일|Sun
오전|Morning
오후|Afternoon
저녁|Evening
심야|Late night
야간|Night
풀타임|Full time
협의 가능|Flexible
시간 무관|Any time
조율 원해요|Want to discuss
일했던 곳을 적어 주세요|Tell us where you've worked
사장님이 공고 지원자를 볼 때 이 경력을 함께 봐요. 내 프로필에서 언제든 고칠 수 있어요.|Employers see this experience with your application. You can edit it anytime in My profile.
+ 경력 추가하기|+ Add experience
+ 경력 더 추가하기|+ Add more experience
경력 없음 · 건너뛰기|No experience · Skip
경력 {n}|Experience {n}
삭제|Delete
한 일 종류|Type of work
시작|Start
끝|End
지금 일하는 중|Currently working here
한 일 (선택)|What you did (optional)
예: 스타벅스 상암점|e.g. Starbucks Sangam
예: 음료 제조, 포스 계산, 마감 정리|e.g. making drinks, POS, closing
약관에|Agree to
동의해주세요|the terms
OJOb은 급여를 지급하거나 정산하지 않아요. 근로계약과 급여는 사장님과 직접 진행해요.|OJOb doesn't pay or settle wages. Contracts and pay are arranged directly with the employer.
전체 동의하기|Agree to all
[필수] 서비스 이용약관|[Required] Terms of Service
[필수] 개인정보 처리방침|[Required] Privacy Policy
[선택] 마케팅 정보 수신 동의|[Optional] Receive marketing info
보기|View
가입 완료하기|Complete sign-up
필수 약관(이용약관·개인정보 처리방침)에 동의해 주세요.|Please agree to the required terms (Terms of Service, Privacy Policy).
가입 완료!|You're signed up!
OJOb 회원이 되셨어요.|You're now an OJOb member.
지금 바로 시작해볼까요?|Ready to start?
이제 내 근처 단기 알바를 보고 바로 지원할 수 있어요.|You can now browse short-term jobs near you and apply right away.
로그인은 가입한 휴대폰 번호로 해요.|Log in with the phone number you signed up with.
다음 화면에서 인증번호만 받으면 바로 시작해요.|On the next screen, just get a code to start.
가입한 번호로 로그인하고 시작하기|Log in with your number and start
저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.|Couldn't save. Check your connection and tap again.
홀서빙|Serving
주방보조|Kitchen helper
카페|Cafe
배달|Delivery
매장판매|Store sales
물류·배송|Logistics
이벤트·행사|Events
교육·튜터|Tutoring
사무보조|Office assistant
편의점|Convenience store
마트·진열|Mart / stocking
안내·고객응대|Reception
청소·정리|Cleaning
포장·검수|Packing / inspection
판촉·홍보|Promotion
숙박·호텔|Hotel
기타|Other
주방|Kitchen
판매|Sales
행사|Events
물류|Logistics
홀서빙 단기 알바|Short-term serving job
{x} 단기 알바|Short-term job: {x}
내 정보를 불러오고 있어요…|Loading your info…
이 번호로 가입한 기록이 없어요|No account with this number
알바생 또는 사장님으로 가입하면 바로 이용할 수 있어요.|Sign up as a worker or employer to start.
알바로 가입하기|Sign up as a worker
사장님으로 가입하기|Sign up as an employer
사장님으로도 가입하기|Also sign up as an employer
사장님으로 보기|View as employer
내 정보를 불러오지 못했어요|Couldn't load your info
님, 오늘도 반가워요|, welcome back
알바생|Worker
근처 단기 알바|Nearby jobs
지원 현황|My applications
내 프로필·경력|Profile & experience
설정|Settings
내 주변 단기 알바|Short-term jobs near me
거리 기준을 고르면 가까운 공고만 보여드려요.|Pick a distance to see only nearby jobs.
내 위치로 찾기|Use my location
{n}km 이내|Within {n} km
전체|All
날짜|Date
오늘|Today
내일|Tomorrow
이번 주말|This weekend
날짜 고르기|Pick a date
근무 날짜 고르기|Pick a work date
오전 6~12시|Morning 6–12
오후 12~18시|Afternoon 12–18
저녁 18~22시|Evening 18–22
야간 22시~|Night 22–
외국인|Foreigners
외국인 가능만|Foreigners welcome only
외국인 가능|Foreigners welcome
전체 직종|All job types
공고 {n}개|{n} jobs
지원한 공고 {n}개|{n} applied
시급 {n}원|₩{n}/hour
하는 일|Job description
업무|Tasks
모집|Openings
복장|Dress code
조건|Requirements
교통|Transport
혜택|Benefits
위치|Location
연락처|Contact
하루 흐름|Daily schedule
카카오맵에서 보기|View in Kakao Map
길찾기|Directions
{x} 위치 지도|Map of {x}
사장님께 한마디|Message to employer
선택|optional
예: 근처에 살아서 바로 출근할 수 있어요. 비슷한 매장 안내 경험이 있어요.|e.g. I live nearby and can start right away. I have similar experience.
지원하기|Apply
지원 중…|Applying…
✓ 지원 완료|✓ Applied
전화|Call
문자|Text
지원했어요. 사장님이 프로필을 보고 연락해요|Applied. The employer will check your profile and contact you.
지원을 취소했어요|Application canceled
지원 취소|Cancel application
사장님 확인 중|Employer reviewing
모집 마감|Closed
지원할 수 없어요 · Not allowed|Not allowed
공고를 누르면 자세한 내용이 보여요. 지원하면 사장님이 내 프로필·경력을 보고 연락해요. 근로계약과 급여는 사장님과 직접 진행해요.|Tap a job to see details. When you apply, the employer sees your profile and experience and contacts you. Contracts and pay are arranged directly with the employer.
공고 내용은 사장님이 한국어로 적어요.|Job posts are written in Korean by employers.
아직 지원한 공고가 없어요|No applications yet
근처 단기 알바에서 공고를 누르고 "지원하기"를 누르면|Tap a job in Nearby jobs and press "Apply"
여기에 모여요. 사장님이 내 프로필을 보고 연락해요.|and it appears here. Employers will check your profile and contact you.
근처 알바 보러 가기|See nearby jobs
내 프로필|My profile
사진 올리기|Upload photo
사진 바꾸기|Change photo
올리는 중…|Uploading…
프로필 사진을 바꿨어요|Profile photo updated
사장님이 지원자를 볼 때 보이는 사진이에요.|Employers see this photo when reviewing applicants.
사진 파일만 올릴 수 있어요.|Only image files can be uploaded.
이 사진은 열 수 없어요. 다른 사진(JPG·PNG)으로 골라 주세요.|This photo can't be opened. Please choose another (JPG, PNG).
나이|Age
만 {n}세|Age {n}
관심 지역|Areas of interest
가능 요일|Available days
가능 시간|Available times
경력|Experience
없음|None
1곳|1 place
{n}곳|{n} places
역할|Role
구직자 (알바생)|Worker
{n}건|{n}
{n}개월|{n} months
자기소개|About me
아직 없어요 · 기본 정보 고치기에서 쓸 수 있어요|None yet · Add it in Edit basic info
외국인 정보|Foreigner info
가입 상태|Account status
가입 완료|Signed up
가입 진행 중|Sign-up in progress
기본 정보 고치기|Edit basic info
희망 지역 (쉼표로 구분, 5곳까지)|Preferred areas (comma-separated, up to 5)
예: 마포구, 서대문구|e.g. Mapo-gu, Seodaemun-gu
자기소개 (사장님에게 보여요, 200자)|About me (shown to employers, 200 chars)
예: 카페 1년 경험이 있고 주말 오전에 일할 수 있어요. 손님 응대를 좋아해요.|e.g. I have 1 year of cafe experience and can work weekend mornings. I enjoy serving customers.
저장하기|Save
저장 중…|Saving…
취소|Cancel
기본 정보를 저장했어요|Basic info saved
을(를) 채워 주세요.|is required.
내 경력|My experience
사장님이 내 지원을 볼 때 함께 보는 경력이에요.|Employers see this experience with your application.
경력 쓰기|Add experience
+ 경력 쓰기|+ Add experience
경력 고치기|Edit experience
경력을 저장했어요|Experience saved
아직 적은 경력이 없어요|No experience added yet
일했던 가게와 기간을 적어 두면 공고에 지원할 때 사장님이 함께 봐요.|Add the places you worked and for how long. Employers see them when you apply.
잠시 후 다시 눌러 주세요.|Please tap again in a moment.
이벤트·혜택 소식 받기 (선택)|Get event & benefit news (optional)
이벤트·혜택 소식 받기|Get event & benefit news
소식 받기에 동의했어요|You'll receive news
소식 받기를 껐어요|News turned off
문의|Contact
회원 탈퇴|Delete account
알바로|as a worker
사장님으로|as an employer
알바로 보기|View as worker
외국인이에요|I am a foreign national
체류 구분|Visa status
골라 주세요|Select
제한 없음 (F-2·F-4·F-5·F-6 등)|No restrictions (F-2/4/5/6)
유학생 (D-2)|International student (D-2)
어학연수생 (D-4)|Language trainee (D-4)
그 외 체류자격|Other visa type
과정·학년|Program / year
전문학사 (D-2)|Associate degree (D-2)
학사 1~2학년 (D-2)|Bachelor's, year 1–2 (D-2)
학사 3~4학년 (D-2)|Bachelor's, year 3–4 (D-2)
석사·박사 (D-2)|Master's / PhD (D-2)
어학연수 (D-4)|Language trainee (D-4)
TOPIK 급수|TOPIK level
{n}급|Level {n}
TOPIK {n}급|TOPIK level {n}
TOPIK 없음|No TOPIK
사회통합프로그램(KIIP) 단계도 같은 숫자로 골라 주세요.|If you have KIIP, choose the same level number.
인증대학 재학 또는 성적 우수 (주 5시간 추가)|Certified university or high GPA (+5 hours/week)
시간제취업 허가|Part-time work permit
아직 안 받았어요|Not yet
받았어요|Approved
지금 허가받고 일하는 곳|Places you work now with a permit
한국어 실력|Korean level
잘해요|Fluent
일상 대화 가능|Conversational
조금 해요|Basic
할 수 있는 언어 (여러 개)|Languages you speak
영어|English
중국어|Chinese
일본어|Japanese
베트남어|Vietnamese
러시아어|Russian
몽골어|Mongolian
우즈베크어|Uzbek
태국어|Thai
외국인등록번호·여권번호는 받지 않아요. 사장님에게는 체류 구분과 한국어·언어만 보여요.|We never ask for your ARC or passport number. Employers only see your visa type and languages.
체류 구분을 골라 주세요.|Please choose your visa status.
과정·학년을 골라 주세요.|Please choose your program.
한국어 실력을 골라 주세요.|Please choose your Korean level.
평일 주 {n}시간까지 일할 수 있어요.|You can work up to {n} hours a week on weekdays.
주말·공휴일·방학은 시간 제한이 없어요.|No limit on weekends, holidays and vacations.
주말·방학에도 같은 한도예요.|Same limit on weekends and vacations.
주말·방학 기준은 하이코리아에서 확인해 주세요.|Check HiKorea for weekend and vacation rules.
이 공고는 평일 {n}시간이에요.|This shift is {n} hours on a weekday.
가입과 지원은 지금 할 수 있지만, 근무는 출입국 허가가 나온 뒤부터 할 수 있어요.|You can sign up and apply now, but you may start work only after the permit is approved.
출입국 시간제취업 허가를 받은 뒤부터 일할 수 있어요. 지원은 먼저 해도 돼요.|You can start working only after your part-time work permit is approved. You may apply now.
이미 2곳에서 일하고 있으면, 새 매장에서 일하려면 허가를 다시 받아야 해요.|You already work at 2 places. You need a new permit to work here.
배달 대행 라이더 일은 할 수 없어요.|Delivery rider work is not allowed.
과외·학원 강사 일은 할 수 없어요.|Private tutoring / teaching is not allowed.
파견·도급 형태라면 일할 수 없어요. 사장님께 직접 고용인지 꼭 물어보세요.|Not allowed if it is dispatch or subcontract work. Ask the employer if you are hired directly.
제조업 공장이라면 TOPIK 4급 이상만 일할 수 있어요.|In manufacturing, TOPIK level 4 or higher is required.
체류자격에 따라 일할 수 있는 업종·시간이 달라요. 지원 전에 하이코리아에서 확인해 주세요.|What you can do depends on your visa. Please check HiKorea before applying.
유학생 D-2|Student D-2
어학연수생 D-4|Trainee D-4
취업 제한 없음|No restrictions
시간제취업 허가 받음|Permit approved
시간제취업 허가 전|Permit pending
학사 1~2학년|Bachelor's, year 1–2
학사 3~4학년|Bachelor's, year 3–4
전문학사|Associate degree
석사·박사|Master's / PhD
한국어 잘해요|Korean: fluent
한국어 일상 대화 가능|Korean: conversational
한국어 조금 해요|Korean: basic
{x} 가능자 우대|{x} speakers preferred
법제처 생활법령정보 · 2026-11-15 기준 ·|Korea Law Information Center, as of 2026-11-15 ·
언어|Language
OJOb — 일이 필요할 때, 사람이 필요할 때.|OJOb — Short-term jobs near you
OJOb — 로그인|OJOb — Log in
OJOb — 회원가입|OJOb — Sign up
내 홈 · OJOb|My home · OJOb
페이지를 찾지 못했어요 · OJOb|Page not found · OJOb
인터넷 연결 확인 · OJOb|You're offline · OJOb
로그인이 필요해요|Please log in
로그인이 만료됐어요|Your login has expired
모집이 끝난 공고예요|This job is closed
회원가입을 끝낸 뒤 지원할 수 있어요|Finish signing up to apply
알바로 가입한 뒤 지원할 수 있어요|Sign up as a worker to apply
저장하지 못했어요|Couldn't save
카페 바리스타|Cafe barista
음식점 홀서빙|Restaurant serving
계산|Cashier
알바생 {x}|Worker {x}
OJOb, 일이 필요할 때 사람이 필요할 때 동네 단기 알바 구인구직|OJOb — short-term jobs in your neighborhood
© 2026 씨드 아카이브 (Seed Archive) ·|© 2026 Seed Archive ·
홈 화면에 OJOb 앱 추가|Add OJOb to your home screen
아래 공유 버튼|Tap the share button
홈 화면에 추가|Add to Home Screen
OJOb 앱 설치|Install OJOb app
홈 화면에서 바로 열 수 있어요.|Open it right from your home screen.
설치|Install
닫기|Close
OJOb 앱으로 설치하려면|To install the OJOb app
오른쪽 아래 공유(⋯) →|Bottom-right share (⋯) →
Safari로 열기|Open in Safari
오른쪽 위 ⋮ →|Top-right ⋮ →
다른 브라우저로 열기|Open in another browser
후 설치해 주세요.|then install.
학교 인증|School verified
취업 제한 없음 (자가신고)|No work restrictions (self-reported)
실제 취업 가능 비자·시간제취업 허가서 확인은 근무 전 사장님과 직접 진행합니다.|Actual visa status and part-time work permit must be verified directly with the employer before working.
학교 이메일 인증 (선택)|School email verification (optional)
학교 메일(.ac.kr)로 인증하면 프로필과 지원서에 학교 인증 배지가 붙어요. 메일 주소는 저장하지 않고 학교 이름만 남겨요.|Verify with your school email (.ac.kr) to show a School verified badge. We keep only the school domain, not your address.
인증 메일 보내기|Send link
메일에서 인증했어요|I clicked the link
{x} 학교 메일로 인증했어요.|Verified with your {x} school email.
학교 이메일(.ac.kr)을 입력해 주세요.|Please enter your school email (.ac.kr).
인증 메일을 보냈어요. 메일함에서 링크를 누른 뒤 아래 버튼을 눌러 주세요.|We sent a verification email. Click the link in it, then press the button below.
보안을 위해 로그아웃 후 다시 로그인하고 시도해 주세요.|For security, please log out, log in again and retry.
이미 다른 계정에서 쓰는 메일이에요.|This email is already used by another account.
학교 메일 인증을 아직 쓸 수 없어요. 잠시 후 다시 시도해 주세요.|School email verification isn't available yet. Please try again later.
인증 메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요.|Couldn't send the verification email. Please try again later.
학교 인증을 마쳤어요|School verification complete
메일함에서 인증 링크를 먼저 눌러 주세요|Please click the link in your email first
학교 이메일(.ac.kr)만 인증할 수 있어요|Only school emails (.ac.kr) can be verified
가입한 기록이 없어요|No account found
국내 본인 명의 휴대폰(알뜰폰 포함)이 필요합니다|Korean mobile number in your name required (budget carriers OK)
학교 이메일(.ac.kr) 인증은 내 프로필에서 할 수 있어요(선택). 인증하면 학교 인증 배지가 붙어요.|You can verify your school email (.ac.kr) in My profile (optional) to get a School verified badge.
이 번호는 이미 알바로 가입돼 있어요.|This number is already registered as a worker.
이 번호는 이미 사장님으로 가입돼 있어요.|This number is already registered as an employer.
로그인하기|Log in
`;
  const COL = CODES.indexOf(lang);
  const D = new Map(), T = [];
  if (COL > 0) {
    RAW.split('\n').forEach(line => {
      const p = line.split('|'); if (p.length < 2) return;
      const ko = p[0].trim(), tr = (p[COL] || '').trim(); if (!ko || !tr) return;
      if (/\{[nx]\}/.test(ko)) {
        const names = []; const re = '^' + ko.replace(/[.*+?^$()[\]\\]/g, '\\$&').replace(/\{([nx])\}/g, (_, k) => { names.push(k); return k === 'n' ? '([0-9][0-9,.]*)' : '(.+?)'; }) + '$';
        T.push({ re: new RegExp(re), names, tr });
      } else if (!D.has(ko)) D.set(ko, tr);
    });
  }
  const norm = s => s.replace(/\s+/g, ' ').trim();
  function t(s, depth) {
    depth = depth || 0;
    const k = norm(s); if (!k || !/[가-힣]/.test(k)) return null;
    if (D.has(k)) return D.get(k);
    for (const x of T) { const m = k.match(x.re); if (m) { let i = 0; return x.tr.replace(/\{([nx])\}/g, () => { const v = m[++i]; return x.names[i - 1] === 'x' ? (t(v, depth + 1) || v) : v; }); } }
    if (depth > 3) return null;
    for (const sep of ['\n', ' · ']) if (s.includes(sep)) { const parts = s.split(sep); const out = parts.map(p => t(p, depth + 1) || p.trim()); if (out.some((o, i) => o !== parts[i].trim())) return out.join(sep === '\n' ? '\n' : ' · '); }
    if (k.includes('·') && !k.includes(' ')) { const parts = k.split('·'); const out = parts.map(p => t(p, depth + 1)); if (out.every(Boolean)) return out.join(', '); }
    const sent = k.split(/(?<=[.!?])\s+/);
    if (sent.length > 1) { const out = sent.map(p => t(p, depth + 1)); if (out.every(Boolean)) return out.join(' '); }
    return null;
  }
  const skip = el => !el || el.closest('[data-i18n-skip],script,style,noscript,.notranslate');
  function trText(n) {
    if (n.__tr !== undefined && n.nodeValue === n.__tr) return;
    const src = n.nodeValue, p0 = n.parentElement, ok = p0 && p0.tagName === 'OPTION' && D.get('opt:' + norm(src));
    const r = ok || t(src); if (r == null) return;
    const lead = src.match(/^\s*/)[0], tail = src.match(/\s*$/)[0];
    const out = lead + r + tail; n.__tr = out; n.nodeValue = out;
    const p = n.parentElement; if (p && p.childNodes.length === 1 && !p.hasAttribute('data-ko')) p.setAttribute('data-ko', norm(src));
  }
  function trEl(el) {
    ['placeholder', 'aria-label', 'title'].forEach(a => { const v = el.getAttribute(a); if (v) { const r = t(v); if (r) el.setAttribute(a, r); } });
  }
  function walk(root) {
    if (root.nodeType === 3) { if (!skip(root.parentElement)) trText(root); return; }
    if (root.nodeType !== 1 || skip(root)) return;
    trEl(root); root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(e => skip(e) || trEl(e));
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (!skip(n.parentElement)) trText(n);
  }
  function t1(s) { return lang === 'ko' ? s : (t(s) || s); }

  // 언어 고르기 (상단 메뉴)
  function addPicker() {
    const nav = document.querySelector('nav'); if (!nav || document.getElementById('lang-sel')) return;
    // [한국어 | EN] 전환
    const box = document.createElement('div'); box.id = 'lang-sel'; box.className = 'lang-sel notranslate'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Language / 언어');
    box.innerHTML = [['ko', '한국어'], ['en', 'EN']].map(([c, n]) => `<button type="button" lang="${c}" data-l="${c}" aria-pressed="${c === lang}"${c === lang ? ' class="on"' : ''}>${n}</button>`).join('');
    box.onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.l === lang) return; try { localStorage.setItem('ojob_lang', b.dataset.l); } catch (x) {} const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); };
    const host = nav.querySelector('.r, .nav-right, .nav-actions, .nav-r');
    if (host) host.insertBefore(box, host.firstChild);
    else { const last = nav.lastElementChild; if (last && last !== nav.firstElementChild && !/^(A|BUTTON)$/.test(last.tagName)) last.insertBefore(box, last.firstChild); else nav.insertBefore(box, last && last !== nav.firstElementChild ? last : null); }
  }
  const css = `.lang-sel{display:inline-flex;border:1px solid #D1D6DB;border-radius:8px;overflow:hidden;margin-right:8px;flex:none;vertical-align:middle;background:#fff}
  .lang-sel button{font:inherit;font-size:.8rem;font-weight:500;color:#4E5968;background:#fff;border:0;padding:6px 9px;cursor:pointer;white-space:nowrap;line-height:1.2}
  .lang-sel button+button{border-left:1px solid #D1D6DB}
  .lang-sel button.on{background:#191F28;color:#fff;font-weight:600}
  html.i18n .fx-en{display:none!important}
  html.i18n .idv-fx span[lang=en]{display:none}
  @media(max-width:360px){nav{padding-left:10px!important;padding-right:10px!important}nav img{max-height:20px;width:auto}nav a:not(.nav-logo),nav button{font-size:.76rem!important;padding-left:6px!important;padding-right:6px!important}nav>div,nav .r{gap:4px!important}.lang-sel button{padding:4px 5px!important;font-size:.68rem!important}}
  html.i18n nav a,html.i18n nav button{white-space:nowrap}
  html.i18n body,html.i18n body *{word-break:normal!important;overflow-wrap:break-word}
  @media(max-width:520px){.lang-sel{margin-right:4px}.lang-sel button{font-size:.74rem;padding:5px 7px}html.i18n nav a,html.i18n nav button{font-size:.8rem!important;padding-left:8px!important;padding-right:8px!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  window.OJobI18n = { lang, t: t1, LANGS };
  if (lang === 'ko') { document.addEventListener('DOMContentLoaded', addPicker); return; }
  document.documentElement.lang = lang; document.documentElement.classList.add('i18n');
  const hide = document.createElement('style'); hide.textContent = 'body{visibility:hidden}'; document.head.appendChild(hide);
  const reveal = () => hide.remove(); setTimeout(reveal, 1500);
  function start() {
    addPicker(); walk(document.body);
    const tt = t(document.title); if (tt) document.title = tt;
    reveal();
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'characterData') { if (!skip(m.target.parentElement)) trText(m.target); }
      else if (m.type === 'attributes') { if (!skip(m.target)) trEl(m.target); }
      else m.addedNodes.forEach(walk);
    })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

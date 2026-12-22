/* OJOb 다국어 (알바생이 보는 화면: 첫 화면·로그인·가입·내 홈 알바 화면)
 * 한국어 원문을 그대로 두고, 고른 언어로 화면 글자만 바꿔요. 사장님 화면([data-i18n-skip])은 한국어 그대로예요.
 * 저장되는 값은 바뀌지 않도록, 번역한 요소에는 원문을 data-ko로 남겨요 (koT(el)로 읽어요).
 * 줄 형식: 한국어|English|中文|日本語|Tiếng Việt|ไทย   ({n}=숫자, {x}=아무 글자) */
(function () {
  const LANGS = [['ko', '한국어'], ['en', 'English'], ['zh', '中文'], ['ja', '日本語'], ['vi', 'Tiếng Việt'], ['th', 'ไทย']];
  const CODES = LANGS.map(l => l[0]);
  window.koT = el => !el ? '' : String(el.getAttribute && el.getAttribute('data-ko') || el.textContent || '').trim();

  function pick() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q && CODES.includes(q)) { localStorage.setItem('ojob_lang', q); return q; }
      const s = localStorage.getItem('ojob_lang'); if (s && CODES.includes(s)) return s;
    } catch (e) {}
    const nav = (navigator.languages || [navigator.language || 'ko']).map(x => String(x).toLowerCase());
    if (nav.some(x => x.startsWith('ko'))) return 'ko';
    for (const x of nav) { const c = x.slice(0, 2); if (CODES.includes(c)) return c; }
    return 'ko';
  }
  const lang = pick();
  const RAW = String.raw`
일이 필요할 때,|When you need work,|需要工作时，|仕事が必要なとき、|Khi bạn cần việc làm,|เมื่อต้องการงาน
짧은 알바도 모이면|Even short gigs add up|短期兼职积累起来|短いバイトも積み重なれば|Những việc làm ngắn cộng lại|งานพาร์ทไทม์สั้นๆ รวมกัน
경력이 됩니다.|to real experience.|就是经历。|立派な経歴になります。|sẽ thành kinh nghiệm.|ก็กลายเป็นประสบการณ์
알바로 시작하기|Start as a worker|以求职者身份开始|アルバイトとして始める|Bắt đầu với tư cách người làm|เริ่มในฐานะคนหางาน
사람이 필요할 때.|When you need people.|需要人手时。|人手が必要なとき。|Khi bạn cần người.|เมื่อต้องการคน
실력이 입증된 알바를,|Proven part-timers,|经验可靠的兼职人员，|実力が確かなアルバイトを、|Người làm thêm có kinh nghiệm,|พนักงานที่มีประสบการณ์จริง
우리 동네에서.|right in your neighborhood.|就在附近。|近所で。|ngay gần bạn.|ใกล้บ้านคุณ
사장님으로 시작하기|Start as an employer|以雇主身份开始|店長として始める|Bắt đầu với tư cách chủ cửa hàng|เริ่มในฐานะนายจ้าง
외국인·유학생도 가입할 수 있어요|Foreigners and international students can sign up|外国人、留学生也可以注册|外国人・留学生も登録できます|Người nước ngoài và du học sinh cũng có thể đăng ký|ชาวต่างชาติและนักศึกษาต่างชาติสมัครได้
외국인·유학생|Foreigners and international students|外国人・留学生|外国人・留学生|Người nước ngoài · Du học sinh|ชาวต่างชาติ · นักศึกษาต่างชาติ
사용할 언어를 고르면 그 언어로 가입할 수 있어요.|Choose your language to sign up in it.|选择语言后即可用该语言注册。|言語を選ぶと、その言語で登録できます。|Chọn ngôn ngữ để đăng ký bằng ngôn ngữ đó.|เลือกภาษาเพื่อสมัครด้วยภาษานั้น
짧은 알바도 모이면,|Even short gigs add up,|短期兼职积累起来，|短いバイトも積み重なれば、|Những việc làm ngắn cộng lại,|งานสั้นๆ รวมกัน
나만의 포트폴리오.|to your own portfolio.|就是你的作品集。|あなただけのポートフォリオに。|thành hồ sơ của riêng bạn.|เป็นพอร์ตโฟลิโอของคุณ
해온 일을 한곳에 모으고, 링크 하나로 보여주세요.|Keep all your work in one place and share it with one link.|把做过的工作集中在一处，用一个链接展示。|これまでの仕事を一か所にまとめ、リンク一つで見せましょう。|Gom mọi công việc đã làm vào một nơi và chia sẻ bằng một đường link.|รวมงานที่เคยทำไว้ในที่เดียว แล้วแชร์ด้วยลิงก์เดียว
내 포트폴리오 만들기|Create my portfolio|创建我的作品集|ポートフォリオを作る|Tạo hồ sơ của tôi|สร้างพอร์ตโฟลิโอของฉัน
샘플 보기|See a sample|查看示例|サンプルを見る|Xem mẫu|ดูตัวอย่าง
일한 곳|Places worked|工作过的地方|働いた店|Nơi đã làm|สถานที่ที่เคยทำงาน
누적 경력|Total experience|累计经历|累計経歴|Tổng kinh nghiệm|ประสบการณ์รวม
확인된 경력|Verified experience|已确认经历|確認済み経歴|Kinh nghiệm đã xác minh|ประสบการณ์ที่ยืนยันแล้ว
경력 확인|Verified|经历已确认|経歴確認済み|Đã xác minh|ยืนยันแล้ว
본인 작성|Self-reported|本人填写|本人記入|Tự khai|กรอกเอง
예시 화면 · 눌러서 샘플 보기|Example · Tap to see a sample|示例 · 点击查看样本|例の画面 · タップしてサンプルを見る|Ví dụ · Nhấn để xem mẫu|ตัวอย่าง · แตะเพื่อดูตัวอย่าง
가까운 곳에서,|Nearby,|在附近，|近くで、|Ở gần bạn,|ใกล้ๆ
맞는 사람을.|the right people.|找到合适的人。|ぴったりの人を。|đúng người phù hợp.|คนที่ใช่
공고는 무료. 경력과 조건을 한눈에 비교하세요.|Posting is free. Compare experience and conditions at a glance.|发布免费。一眼比较经历和条件。|求人掲載は無料。経歴と条件をひと目で比較。|Đăng tin miễn phí. So sánh kinh nghiệm và điều kiện trong nháy mắt.|ลงประกาศฟรี เปรียบเทียบประสบการณ์และเงื่อนไขได้ในทันที
무료로 공고 올리기|Post a job for free|免费发布招聘|無料で求人を出す|Đăng tin miễn phí|ลงประกาศงานฟรี
조건 적합도|Match score|条件匹配度|条件の一致度|Mức độ phù hợp|ความเหมาะสม
카페 경력|Cafe experience|咖啡店经历|カフェ経験|Kinh nghiệm quán cà phê|ประสบการณ์ร้านกาแฟ
확인됨|Verified|已确认|確認済み|Đã xác minh|ยืนยันแล้ว
근무 가능 시간|Available hours|可工作时间|勤務可能時間|Giờ có thể làm|เวลาที่ทำงานได้
일치|Match|一致|一致|Phù hợp|ตรงกัน
거리|Distance|距离|距離|Khoảng cách|ระยะทาง
예시 화면 · 실제 사용자 아님|Example · Not a real user|示例 · 非真实用户|例の画面 · 実在のユーザーではありません|Ví dụ · Không phải người dùng thật|ตัวอย่าง · ไม่ใช่ผู้ใช้จริง
OJOb은 이렇게 달라요|What makes OJOb different|OJOb的不同之处|OJObはここが違います|OJOb khác biệt như thế nào|OJOb แตกต่างอย่างไร
확인된 경력만 따로 표시|Verified experience shown separately|单独标示已确认的经历|確認済みの経歴を分けて表示|Kinh nghiệm đã xác minh được hiển thị riêng|แสดงประสบการณ์ที่ยืนยันแล้วแยกต่างหาก
가까운 매칭|Nearby matching|就近匹配|近くでマッチング|Kết nối gần bạn|จับคู่ใกล้บ้าน
거리·시간·경험으로 추천|Recommended by distance, time and experience|按距离、时间、经验推荐|距離・時間・経験でおすすめ|Gợi ý theo khoảng cách, thời gian và kinh nghiệm|แนะนำตามระยะทาง เวลา และประสบการณ์
가입 무료|Free to join|免费注册|登録無料|Đăng ký miễn phí|สมัครฟรี
알바도, 사장님도|For workers and employers|求职者和雇主都免费|アルバイトも店長も|Cho cả người làm và chủ cửa hàng|ทั้งคนหางานและนายจ้าง
지금, OJOb에서|Start now|现在就在OJOb|今すぐOJObで|Bắt đầu ngay|เริ่มเลยตอนนี้
시작해 보세요.|on OJOb.|开始吧。|始めましょう。|trên OJOb.|ที่ OJOb
알바로 시작|Start as a worker|以求职者开始|アルバイトで始める|Bắt đầu làm thêm|เริ่มหางาน
사장님으로 시작|Start as an employer|以雇主开始|店長で始める|Bắt đầu tuyển người|เริ่มจ้างงาน
OJOb은 구인·구직 정보를 제공하며, 급여 지급과 근로계약은 당사자가 직접 진행합니다.|OJOb provides job information. Pay and employment contracts are handled directly between the parties.|OJOb提供招聘求职信息，工资支付和劳动合同由双方直接处理。|OJObは求人・求職情報を提供します。給与の支払いと雇用契約は当事者間で直接行います。|OJOb cung cấp thông tin tuyển dụng. Lương và hợp đồng lao động do hai bên tự thực hiện.|OJOb ให้ข้อมูลงาน การจ่ายค่าจ้างและสัญญาจ้างเป็นเรื่องระหว่างคู่สัญญาโดยตรง
이용약관|Terms of Service|服务条款|利用規約|Điều khoản sử dụng|ข้อกำหนดการใช้งาน
개인정보 처리방침|Privacy Policy|隐私政策|プライバシーポリシー|Chính sách quyền riêng tư|นโยบายความเป็นส่วนตัว
회원가입|Sign up|注册|新規登録|Đăng ký|สมัคร
로그인|Log in|登录|ログイン|Đăng nhập|ล็อกอิน
로그아웃|Log out|退出登录|ログアウト|Đăng xuất|ออกจากระบบ
내 홈|My home|我的主页|マイホーム|Trang của tôi|หน้าของฉัน
메인|Home|首页|ホーム|Trang chủ|หน้าแรก
메인으로|Go to home|返回首页|ホームへ|Về trang chủ|ไปหน้าแรก
홈으로|Go to home|返回首页|ホームへ|Về trang chủ|ไปหน้าแรก
가입한 휴대폰 번호로 로그인해요|Log in with the phone number you signed up with|使用注册时的手机号登录|登録した携帯番号でログインします|Đăng nhập bằng số điện thoại đã đăng ký|เข้าสู่ระบบด้วยเบอร์โทรที่สมัครไว้
휴대폰 번호|Phone number|手机号码|携帯電話番号|Số điện thoại|เบอร์โทรศัพท์
인증번호|Verification code|验证码|認証番号|Mã xác minh|รหัสยืนยัน
인증번호 6자리|6-digit code|6位验证码|6桁の認証番号|Mã 6 chữ số|รหัส 6 หลัก
인증번호 받기|Get code|获取验证码|認証番号を受け取る|Nhận mã|รับรหัส
카카오로 로그인|Log in with Kakao|用Kakao登录|カカオでログイン|Đăng nhập bằng Kakao|เข้าสู่ระบบด้วย Kakao
또는|or|或|または|hoặc|หรือ
카카오 계정 확인 완료!|Kakao account confirmed!|Kakao账号已确认！|カカオアカウント確認完了！|Đã xác nhận tài khoản Kakao!|ยืนยันบัญชี Kakao แล้ว!
처음 한 번만 가입한 휴대폰 번호로 인증해 주세요. 다음부터는 카카오 버튼 한 번으로 로그인돼요.|Verify with your registered phone number just once. Next time, one tap on Kakao logs you in.|首次请用注册的手机号验证一次，之后点一下Kakao按钮即可登录。|初回のみ登録した携帯番号で認証してください。次回からはカカオボタンだけでログインできます。|Chỉ lần đầu, hãy xác minh bằng số điện thoại đã đăng ký. Lần sau chỉ cần nhấn nút Kakao.|ยืนยันด้วยเบอร์ที่สมัครไว้เพียงครั้งแรก ครั้งต่อไปกดปุ่ม Kakao ก็เข้าสู่ระบบได้
로그인됐어요|You're logged in|已登录|ログインしました|Đã đăng nhập|เข้าสู่ระบบแล้ว
아직 회원이 아니신가요?|Not a member yet?|还不是会员？|まだ会員ではありませんか？|Chưa có tài khoản?|ยังไม่เป็นสมาชิก?
가입을 마쳤어요|You're signed up|注册完成|登録が完了しました|Đã đăng ký xong|สมัครเรียบร้อยแล้ว
가입한 번호로 인증번호를 받으면 바로 시작해요|Get a code on your registered number to start|用注册的号码接收验证码即可开始|登録した番号で認証番号を受け取ればすぐ始められます|Nhận mã qua số đã đăng ký để bắt đầu|รับรหัสที่เบอร์ที่สมัครไว้เพื่อเริ่มใช้งาน
휴대폰 번호를 정확히 입력해 주세요.|Please enter a valid phone number.|请正确输入手机号码。|携帯番号を正しく入力してください。|Vui lòng nhập đúng số điện thoại.|กรุณากรอกเบอร์โทรให้ถูกต้อง
문자로 받은 6자리 숫자를 입력해 주세요.|Enter the 6-digit code from the text message.|请输入短信中的6位数字。|SMSで届いた6桁の数字を入力してください。|Nhập mã 6 số trong tin nhắn.|กรอกรหัส 6 หลักจากข้อความ
보내는 중…|Sending…|发送中…|送信中…|Đang gửi…|กำลังส่ง…
잠시 후 다시 시도해 주세요.|Please try again in a moment.|请稍后再试。|しばらくしてからもう一度お試しください。|Vui lòng thử lại sau.|กรุณาลองใหม่อีกครั้งภายหลัง
연결이 불안정해요. 잠시 후 다시 시도해 주세요.|Connection is unstable. Please try again in a moment.|网络不稳定，请稍后再试。|接続が不安定です。しばらくしてからお試しください。|Kết nối không ổn định. Vui lòng thử lại sau.|การเชื่อมต่อไม่เสถียร กรุณาลองใหม่ภายหลัง
카카오 계정을 확인하는 중…|Checking your Kakao account…|正在确认Kakao账号…|カカオアカウントを確認中…|Đang kiểm tra tài khoản Kakao…|กำลังตรวจสอบบัญชี Kakao…
카카오 로그인을 취소했어요.|Kakao login was canceled.|已取消Kakao登录。|カカオログインをキャンセルしました。|Đã hủy đăng nhập Kakao.|ยกเลิกการเข้าสู่ระบบ Kakao แล้ว
카카오 로그인을 하지 못했어요. 다시 시도해 주세요.|Kakao login failed. Please try again.|Kakao登录失败，请重试。|カカオログインできませんでした。もう一度お試しください。|Đăng nhập Kakao thất bại. Vui lòng thử lại.|เข้าสู่ระบบ Kakao ไม่สำเร็จ กรุณาลองใหม่
카카오 로그인을 확인하지 못했어요. 다시 시도해 주세요.|Couldn't confirm Kakao login. Please try again.|无法确认Kakao登录，请重试。|カカオログインを確認できませんでした。もう一度お試しください。|Không xác nhận được đăng nhập Kakao. Vui lòng thử lại.|ยืนยันการเข้าสู่ระบบ Kakao ไม่ได้ กรุณาลองใหม่
로그인 요청 정보가 맞지 않아요. 카카오 버튼을 다시 눌러 주세요.|Login request didn't match. Please tap the Kakao button again.|登录请求信息不符，请再次点击Kakao按钮。|ログイン要求情報が一致しません。カカオボタンをもう一度押してください。|Thông tin đăng nhập không khớp. Vui lòng nhấn lại nút Kakao.|ข้อมูลคำขอเข้าสู่ระบบไม่ตรงกัน กรุณากดปุ่ม Kakao อีกครั้ง
페이지를 찾지 못했어요|Page not found|找不到页面|ページが見つかりません|Không tìm thấy trang|ไม่พบหน้านี้
주소가 바뀌었거나 없는 페이지예요.|The address changed or the page doesn't exist.|地址已更改或页面不存在。|アドレスが変わったか、存在しないページです。|Địa chỉ đã thay đổi hoặc trang không tồn tại.|ที่อยู่เปลี่ยนไปหรือไม่มีหน้านี้
포트폴리오 샘플 보기|See a portfolio sample|查看作品集示例|ポートフォリオのサンプルを見る|Xem hồ sơ mẫu|ดูพอร์ตโฟลิโอตัวอย่าง
아직 공개되지 않은 포트폴리오예요|This portfolio isn't public yet|该作品集尚未公开|まだ公開されていないポートフォリオです|Hồ sơ này chưa được công khai|พอร์ตโฟลิโอนี้ยังไม่เปิดเผย
인터넷에 연결되어 있지 않아요|You're offline|未连接网络|インターネットに接続されていません|Không có kết nối Internet|ไม่ได้เชื่อมต่ออินเทอร์เน็ต
와이파이나 데이터를 확인한 뒤|Check your Wi-Fi or data,|请检查Wi-Fi或数据，|Wi-Fiやデータ通信を確認してから|Kiểm tra Wi-Fi hoặc dữ liệu di động,|ตรวจสอบ Wi-Fi หรืออินเทอร์เน็ตมือถือ
다시 시도해 주세요.|then try again.|然后重试。|もう一度お試しください。|rồi thử lại.|แล้วลองใหม่
다시 시도|Try again|重试|再試行|Thử lại|ลองใหม่
유형 선택|Choose type|选择类型|タイプ選択|Chọn loại|เลือกประเภท
본인인증|Identity check|身份验证|本人確認|Xác minh danh tính|ยืนยันตัวตน
기본 정보|Basic info|基本信息|基本情報|Thông tin cơ bản|ข้อมูลพื้นฐาน
지역·직종|Area & job type|地区和职种|地域・職種|Khu vực & loại việc|พื้นที่และประเภทงาน
근무 시간대|Work hours|工作时间段|勤務時間帯|Khung giờ làm|ช่วงเวลาทำงาน
경력 등록|Experience|填写经历|経歴登録|Kinh nghiệm|ประสบการณ์
약관 동의|Terms|同意条款|規約同意|Điều khoản|ข้อตกลง
완료|Done|完成|完了|Hoàn tất|เสร็จสิ้น
시작하기|Get started|开始|始める|Bắt đầu|เริ่มต้น
OJOb에 오신 걸 환영해요!|Welcome to OJOb!|欢迎来到OJOb！|OJObへようこそ！|Chào mừng đến với OJOb!|ยินดีต้อนรับสู่ OJOb!
어떤 방식으로 사용하실 건가요?|How will you use OJOb?|您打算如何使用？|どのように使いますか？|Bạn sẽ dùng OJOb như thế nào?|คุณจะใช้งานแบบไหน?
구직자|Job seeker|求职者|求職者|Người tìm việc|ผู้หางาน
일하고 싶어요.|I want to work.|我想工作。|働きたいです。|Tôi muốn làm việc.|ฉันอยากทำงาน
알바·단기 일자리 찾기|Find part-time and short-term jobs|寻找兼职和短期工作|アルバイト・短期の仕事を探す|Tìm việc làm thêm, ngắn hạn|หางานพาร์ทไทม์และงานระยะสั้น
사업주|Employer|雇主|事業主|Chủ cửa hàng|นายจ้าง
사람을 구해요.|I'm hiring.|我要招人。|人を探しています。|Tôi cần tuyển người.|ฉันกำลังหาคน
경험과 조건으로 알바생 비교하기|Compare workers by experience and conditions|按经验和条件比较求职者|経験と条件でアルバイトを比較|So sánh người làm theo kinh nghiệm và điều kiện|เปรียบเทียบผู้สมัครตามประสบการณ์และเงื่อนไข
알바생·사장님 중 하나를 골라 주세요|Choose worker or employer|请选择求职者或雇主|アルバイトか店長かを選んでください|Hãy chọn người làm hoặc chủ cửa hàng|กรุณาเลือกผู้หางานหรือนายจ้าง
다음으로|Next|下一步|次へ|Tiếp theo|ถัดไป
이전으로|Back|上一步|戻る|Quay lại|ย้อนกลับ
간편하게|Quick|轻松|かんたん|Nhanh chóng|ง่ายๆ
본인 확인해요|identity check|验证身份|本人確認|xác minh danh tính|ยืนยันตัวตน
평소 쓰는 인증서 앱으로 1분이면 끝나요.|Takes about a minute with a Korean verification app (PASS, Naver, Toss, Kakao, Payco).|使用韩国认证App（PASS、Naver、Toss、Kakao、Payco）约1分钟完成。|韓国の認証アプリ（PASS・Naver・Toss・Kakao・Payco）で約1分で終わります。|Khoảng 1 phút với ứng dụng xác minh Hàn Quốc (PASS, Naver, Toss, Kakao, Payco).|ใช้เวลาประมาณ 1 นาทีผ่านแอปยืนยันตัวตนของเกาหลี (PASS, Naver, Toss, Kakao, Payco)
네이버|Naver|Naver|Naver|Naver|Naver
토스|Toss|Toss|Toss|Toss|Toss
카카오|Kakao|Kakao|Kakao|Kakao|Kakao
페이코|Payco|Payco|Payco|Payco|Payco
이름|Name|姓名|名前|Họ tên|ชื่อ
실명 입력|Full legal name|输入真实姓名|本名を入力|Nhập họ tên thật|กรอกชื่อจริง
간편 본인인증 하기|Verify identity|进行身份验证|本人確認をする|Xác minh danh tính|ยืนยันตัวตน
인증 진행 중…|Verifying…|验证中…|認証中…|Đang xác minh…|กำลังยืนยัน…
✓ 본인인증 완료|✓ Identity verified|✓ 身份验证完成|✓ 本人確認完了|✓ Đã xác minh danh tính|✓ ยืนยันตัวตนแล้ว
이름과 휴대폰 번호를 입력해 주세요.|Please enter your name and phone number.|请输入姓名和手机号码。|名前と携帯番号を入力してください。|Vui lòng nhập họ tên và số điện thoại.|กรุณากรอกชื่อและเบอร์โทร
인증이 취소됐어요.|Verification was canceled.|验证已取消。|認証がキャンセルされました。|Đã hủy xác minh.|ยกเลิกการยืนยันแล้ว
인증에 실패했어요. 다시 시도해 주세요.|Verification failed. Please try again.|验证失败，请重试。|認証に失敗しました。もう一度お試しください。|Xác minh thất bại. Vui lòng thử lại.|ยืนยันไม่สำเร็จ กรุณาลองใหม่
인증이 완료되지 않았어요. 다시 시도해 주세요.|Verification wasn't completed. Please try again.|验证未完成，请重试。|認証が完了していません。もう一度お試しください。|Chưa xác minh xong. Vui lòng thử lại.|การยืนยันยังไม่เสร็จ กรุณาลองใหม่
외국인은 외국인등록증과 본인 명의 한국 휴대폰이 있으면 PASS로 인증할 수 있어요.|Foreigners can verify with PASS if they have an alien registration card and a Korean phone in their own name.|外国人持有外国人登录证和本人名义的韩国手机即可用PASS验证。|外国人は外国人登録証と本人名義の韓国の携帯電話があればPASSで認証できます。|Người nước ngoài có thẻ đăng ký người nước ngoài và điện thoại Hàn Quốc đứng tên mình có thể xác minh bằng PASS.|ชาวต่างชาติที่มีบัตรต่างด้าวและโทรศัพท์เกาหลีในชื่อตนเองสามารถยืนยันผ่าน PASS ได้
기본 정보를|Enter your|请输入|基本情報を|Nhập thông tin|กรอกข้อมูล
입력해주세요|basic info|基本信息|入力してください|cơ bản|พื้นฐาน
사장님께 보일 이름이에요.|This is the name employers will see.|这是雇主会看到的名字。|店長に表示される名前です。|Đây là tên chủ cửa hàng sẽ thấy.|ชื่อนี้จะแสดงให้นายจ้างเห็น
사진 추가|Add photo|添加照片|写真を追加|Thêm ảnh|เพิ่มรูป
이름 또는 표시명|Name or display name|姓名或显示名|名前または表示名|Tên hoặc tên hiển thị|ชื่อหรือชื่อที่แสดง
생년월일|Date of birth|出生日期|生年月日|Ngày sinh|วันเกิด
연도|Year|年|年|Năm|ปี
opt:월|Month|月|月|Tháng|เดือน
opt:일|Day|日|日|Ngày|วัน
{n}년|{n}|{n}年|{n}年|{n}|{n}
{n}월|{n}|{n}月|{n}月|Tháng {n}|เดือน {n}
{n}일|{n}|{n}日|{n}日|{n}|{n}
만 15세 이상부터 가입할 수 있어요.|You must be 15 or older to sign up.|年满15周岁方可注册。|満15歳以上から登録できます。|Bạn phải từ 15 tuổi trở lên để đăng ký.|ต้องมีอายุ 15 ปีขึ้นไปจึงจะสมัครได้
만 15세 미만은 근로기준법상 일할 수 없어 가입할 수 없어요.|Under 15s can't work under the Labor Standards Act, so they can't sign up.|根据劳动基准法，未满15周岁不能工作，因此无法注册。|満15歳未満は労働基準法上働けないため登録できません。|Theo Luật Lao động, người dưới 15 tuổi không được làm việc nên không thể đăng ký.|ผู้ที่อายุต่ำกว่า 15 ปีทำงานไม่ได้ตามกฎหมายแรงงาน จึงสมัครไม่ได้
이름을 입력해 주세요.|Please enter your name.|请输入姓名。|名前を入力してください。|Vui lòng nhập họ tên.|กรุณากรอกชื่อ
생년월일을 모두 골라 주세요.|Please select your full date of birth.|请选择完整的出生日期。|生年月日をすべて選んでください。|Vui lòng chọn đầy đủ ngày sinh.|กรุณาเลือกวันเกิดให้ครบ
어디서 일하고 싶으세요?|Where do you want to work?|您想在哪里工作？|どこで働きたいですか？|Bạn muốn làm việc ở đâu?|อยากทำงานที่ไหน?
희망 지역과 직종을 선택해주세요. 복수 선택 가능해요.|Choose preferred areas and job types. You can pick more than one.|请选择希望的地区和职种，可多选。|希望の地域と職種を選んでください。複数選択できます。|Chọn khu vực và loại việc mong muốn. Có thể chọn nhiều.|เลือกพื้นที่และประเภทงานที่ต้องการ เลือกได้หลายข้อ
희망 지역|Preferred areas|希望地区|希望地域|Khu vực mong muốn|พื้นที่ที่ต้องการ
예: 마포구, 강남구|e.g. Mapo-gu, Gangnam-gu|例：麻浦区、江南区|例：麻浦区、江南区|VD: Mapo-gu, Gangnam-gu|เช่น Mapo-gu, Gangnam-gu
추가|Add|添加|追加|Thêm|เพิ่ม
희망 직종|Preferred job types|希望职种|希望職種|Loại việc mong muốn|ประเภทงานที่ต้องการ
희망 지역을 하나 이상 입력하고 추가를 눌러 주세요.|Enter at least one area and tap Add.|请至少输入一个地区并点击添加。|地域を1つ以上入力して「追加」を押してください。|Nhập ít nhất một khu vực và nhấn Thêm.|กรอกพื้นที่อย่างน้อย 1 แห่งแล้วกดเพิ่ม
희망 직종을 하나 이상 골라 주세요.|Choose at least one job type.|请至少选择一个职种。|職種を1つ以上選んでください。|Chọn ít nhất một loại việc.|เลือกประเภทงานอย่างน้อย 1 อย่าง
언제 일할 수 있어요?|When can you work?|您什么时候可以工作？|いつ働けますか？|Khi nào bạn có thể làm?|ทำงานได้เมื่อไร?
근무 가능한 시간대를 선택해주세요. 복수 선택 가능해요.|Choose the times you can work. You can pick more than one.|请选择可工作的时间段，可多选。|勤務できる時間帯を選んでください。複数選択できます。|Chọn khung giờ có thể làm. Có thể chọn nhiều.|เลือกช่วงเวลาที่ทำงานได้ เลือกได้หลายข้อ
일할 수 있는 요일을 하나 이상 골라 주세요.|Choose at least one day you can work.|请至少选择一天可工作的日子。|働ける曜日を1つ以上選んでください。|Chọn ít nhất một ngày có thể làm.|เลือกวันที่ทำงานได้อย่างน้อย 1 วัน
일할 수 있는 시간대를 하나 이상 골라 주세요.|Choose at least one time slot.|请至少选择一个时间段。|働ける時間帯を1つ以上選んでください。|Chọn ít nhất một khung giờ.|เลือกช่วงเวลาอย่างน้อย 1 ช่วง
요일|Days|星期|曜日|Ngày trong tuần|วัน
시간대|Time of day|时间段|時間帯|Khung giờ|ช่วงเวลา
월|Mon|一|月|T2|จ.
화|Tue|二|火|T3|อ.
수|Wed|三|水|T4|พ.
목|Thu|四|木|T5|พฤ.
금|Fri|五|金|T6|ศ.
토|Sat|六|土|T7|ส.
일|Sun|日|日|CN|อา.
오전|Morning|上午|午前|Buổi sáng|ช่วงเช้า
오후|Afternoon|下午|午後|Buổi chiều|ช่วงบ่าย
저녁|Evening|晚上|夕方|Buổi tối|ช่วงเย็น
심야|Late night|深夜|深夜|Đêm khuya|ดึก
야간|Night|夜间|夜間|Ban đêm|กลางคืน
풀타임|Full time|全天|フルタイム|Cả ngày|เต็มวัน
협의 가능|Flexible|可协商|相談可|Có thể thỏa thuận|ตกลงได้
시간 무관|Any time|时间不限|時間問わず|Giờ nào cũng được|เวลาใดก็ได้
조율 원해요|Want to discuss|希望协商|調整希望|Muốn thỏa thuận|ขอตกลงเวลา
일했던 곳을 적어 주세요|Tell us where you've worked|请填写工作过的地方|働いた店を書いてください|Hãy ghi nơi bạn đã làm|บอกสถานที่ที่เคยทำงาน
사장님이 공고 지원자를 볼 때 이 경력을 함께 봐요. 내 프로필에서 언제든 고칠 수 있어요.|Employers see this experience with your application. You can edit it anytime in My profile.|雇主查看应聘者时会一起看到这些经历，可随时在我的资料中修改。|店長が応募者を見るときにこの経歴も見ます。マイプロフィールでいつでも修正できます。|Chủ cửa hàng sẽ xem kinh nghiệm này cùng đơn ứng tuyển. Có thể sửa bất cứ lúc nào trong Hồ sơ.|นายจ้างจะเห็นประสบการณ์นี้พร้อมใบสมัคร แก้ไขได้ทุกเมื่อในโปรไฟล์ของฉัน
+ 경력 추가하기|+ Add experience|+ 添加经历|+ 経歴を追加|+ Thêm kinh nghiệm|+ เพิ่มประสบการณ์
+ 경력 더 추가하기|+ Add more experience|+ 添加更多经历|+ 経歴をさらに追加|+ Thêm kinh nghiệm khác|+ เพิ่มประสบการณ์อีก
경력 없음 · 건너뛰기|No experience · Skip|无经历 · 跳过|経歴なし · スキップ|Chưa có kinh nghiệm · Bỏ qua|ไม่มีประสบการณ์ · ข้าม
경력 {n}|Experience {n}|经历 {n}|経歴 {n}|Kinh nghiệm {n}|ประสบการณ์ {n}
삭제|Delete|删除|削除|Xóa|ลบ
한 일 종류|Type of work|工作类型|仕事の種類|Loại công việc|ประเภทงาน
시작|Start|开始|開始|Bắt đầu|เริ่ม
끝|End|结束|終了|Kết thúc|สิ้นสุด
지금 일하는 중|Currently working here|目前在职|現在勤務中|Đang làm ở đây|กำลังทำงานอยู่
한 일 (선택)|What you did (optional)|工作内容（选填）|仕事内容（任意）|Công việc đã làm (không bắt buộc)|งานที่ทำ (ไม่บังคับ)
예: 스타벅스 상암점|e.g. Starbucks Sangam|例：星巴克上岩店|例：スターバックス上岩店|VD: Starbucks Sangam|เช่น Starbucks Sangam
예: 음료 제조, 포스 계산, 마감 정리|e.g. making drinks, POS, closing|例：制作饮品、收银、打烊整理|例：ドリンク作り、レジ、閉店作業|VD: pha đồ uống, thu ngân, dọn dẹp cuối ca|เช่น ทำเครื่องดื่ม คิดเงิน ปิดร้าน
약관에|Agree to|同意|規約に|Đồng ý với|ยอมรับ
동의해주세요|the terms|条款|同意してください|điều khoản|ข้อตกลง
OJOb은 급여를 지급하거나 정산하지 않아요. 근로계약과 급여는 사장님과 직접 진행해요.|OJOb doesn't pay or settle wages. Contracts and pay are arranged directly with the employer.|OJOb不支付或结算工资。劳动合同和工资由您与雇主直接处理。|OJObは給与の支払いや精算をしません。雇用契約と給与は店長と直接行います。|OJOb không trả hay quyết toán lương. Hợp đồng và lương do bạn thỏa thuận trực tiếp với chủ.|OJOb ไม่ได้จ่ายหรือชำระค่าจ้าง สัญญาและค่าจ้างตกลงกับนายจ้างโดยตรง
전체 동의하기|Agree to all|全部同意|すべて同意する|Đồng ý tất cả|ยอมรับทั้งหมด
[필수] 서비스 이용약관|[Required] Terms of Service|[必选] 服务条款|[必須] サービス利用規約|[Bắt buộc] Điều khoản dịch vụ|[จำเป็น] ข้อกำหนดการใช้บริการ
[필수] 개인정보 처리방침|[Required] Privacy Policy|[必选] 隐私政策|[必須] プライバシーポリシー|[Bắt buộc] Chính sách quyền riêng tư|[จำเป็น] นโยบายความเป็นส่วนตัว
[선택] 마케팅 정보 수신 동의|[Optional] Receive marketing info|[可选] 同意接收营销信息|[任意] マーケティング情報の受信に同意|[Tùy chọn] Nhận thông tin khuyến mãi|[ไม่บังคับ] รับข้อมูลการตลาด
보기|View|查看|見る|Xem|ดู
가입 완료하기|Complete sign-up|完成注册|登録を完了する|Hoàn tất đăng ký|สมัครให้เสร็จ
필수 약관(이용약관·개인정보 처리방침)에 동의해 주세요.|Please agree to the required terms (Terms of Service, Privacy Policy).|请同意必选条款（服务条款、隐私政策）。|必須規約（利用規約・プライバシーポリシー）に同意してください。|Vui lòng đồng ý các điều khoản bắt buộc (Điều khoản, Quyền riêng tư).|กรุณายอมรับข้อตกลงที่จำเป็น (ข้อกำหนดการใช้งาน นโยบายความเป็นส่วนตัว)
가입 완료!|You're signed up!|注册完成！|登録完了！|Đăng ký xong!|สมัครสำเร็จ!
OJOb 회원이 되셨어요.|You're now an OJOb member.|您已成为OJOb会员。|OJObの会員になりました。|Bạn đã là thành viên OJOb.|คุณเป็นสมาชิก OJOb แล้ว
지금 바로 시작해볼까요?|Ready to start?|现在就开始吧？|さっそく始めましょうか？|Bắt đầu ngay nhé?|เริ่มเลยไหม?
이제 내 근처 단기 알바를 보고 바로 지원할 수 있어요.|You can now browse short-term jobs near you and apply right away.|现在可以查看附近的短期兼职并立即申请。|近くの短期バイトを見てすぐに応募できます。|Giờ bạn có thể xem việc ngắn hạn gần mình và ứng tuyển ngay.|ตอนนี้คุณดูงานระยะสั้นใกล้ๆ และสมัครได้ทันที
로그인은 가입한 휴대폰 번호로 해요.|Log in with the phone number you signed up with.|请使用注册的手机号登录。|ログインは登録した携帯番号で行います。|Đăng nhập bằng số điện thoại đã đăng ký.|เข้าสู่ระบบด้วยเบอร์ที่สมัครไว้
다음 화면에서 인증번호만 받으면 바로 시작해요.|On the next screen, just get a code to start.|下一页只需接收验证码即可开始。|次の画面で認証番号を受け取ればすぐ始められます。|Ở màn hình tiếp theo, chỉ cần nhận mã là bắt đầu.|หน้าถัดไปแค่รับรหัสก็เริ่มได้เลย
가입한 번호로 로그인하고 시작하기|Log in with your number and start|用注册号码登录并开始|登録した番号でログインして始める|Đăng nhập bằng số đã đăng ký và bắt đầu|เข้าสู่ระบบด้วยเบอร์ที่สมัครแล้วเริ่มเลย
저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.|Couldn't save. Check your connection and tap again.|保存失败，请检查网络后再试。|保存できませんでした。接続を確認してもう一度押してください。|Không lưu được. Kiểm tra kết nối và nhấn lại.|บันทึกไม่ได้ ตรวจสอบการเชื่อมต่อแล้วกดอีกครั้ง
홀서빙|Serving|餐厅服务|ホール|Phục vụ bàn|พนักงานเสิร์ฟ
주방보조|Kitchen helper|厨房助理|キッチン補助|Phụ bếp|ผู้ช่วยครัว
카페|Cafe|咖啡店|カフェ|Quán cà phê|ร้านกาแฟ
배달|Delivery|配送|配達|Giao hàng|ส่งของ
매장판매|Store sales|门店销售|店舗販売|Bán hàng|ขายหน้าร้าน
물류·배송|Logistics|物流配送|物流・配送|Kho vận|โลจิสติกส์
이벤트·행사|Events|活动|イベント|Sự kiện|งานอีเวนต์
교육·튜터|Tutoring|教育·家教|教育・家庭教師|Gia sư|สอนพิเศษ
사무보조|Office assistant|办公室助理|事務補助|Trợ lý văn phòng|ผู้ช่วยสำนักงาน
편의점|Convenience store|便利店|コンビニ|Cửa hàng tiện lợi|ร้านสะดวกซื้อ
마트·진열|Mart / stocking|超市·理货|スーパー・陳列|Siêu thị / xếp hàng|ซูเปอร์มาร์เก็ต / จัดสินค้า
안내·고객응대|Reception|引导·客服|案内・接客|Lễ tân / CSKH|ต้อนรับลูกค้า
청소·정리|Cleaning|清洁整理|清掃・整理|Dọn dẹp|ทำความสะอาด
포장·검수|Packing / inspection|包装·验货|梱包・検品|Đóng gói / kiểm hàng|แพ็กและตรวจสินค้า
판촉·홍보|Promotion|促销·宣传|販促・宣伝|Quảng bá|โปรโมทสินค้า
숙박·호텔|Hotel|住宿·酒店|宿泊・ホテル|Khách sạn|โรงแรม
기타|Other|其他|その他|Khác|อื่นๆ
주방|Kitchen|厨房|キッチン|Bếp|ครัว
판매|Sales|销售|販売|Bán hàng|ขาย
행사|Events|活动|イベント|Sự kiện|อีเวนต์
물류|Logistics|物流|物流|Kho vận|โลจิสติกส์
홀서빙 단기 알바|Short-term serving job|短期餐厅服务|短期ホールバイト|Việc phục vụ ngắn hạn|งานเสิร์ฟระยะสั้น
{x} 단기 알바|Short-term job: {x}|短期兼职：{x}|短期バイト：{x}|Việc ngắn hạn: {x}|งานระยะสั้น: {x}
내 정보를 불러오고 있어요…|Loading your info…|正在加载您的信息…|情報を読み込み中…|Đang tải thông tin…|กำลังโหลดข้อมูล…
이 번호로 가입한 기록이 없어요|No account with this number|没有用此号码注册的记录|この番号での登録はありません|Không có tài khoản với số này|ไม่พบบัญชีของเบอร์นี้
알바생 또는 사장님으로 가입하면 바로 이용할 수 있어요.|Sign up as a worker or employer to start.|注册为求职者或雇主即可使用。|アルバイトまたは店長として登録するとすぐ使えます。|Đăng ký làm người làm hoặc chủ cửa hàng để bắt đầu.|สมัครเป็นผู้หางานหรือนายจ้างเพื่อเริ่มใช้งาน
알바로 가입하기|Sign up as a worker|注册为求职者|アルバイトとして登録|Đăng ký làm người làm|สมัครเป็นผู้หางาน
사장님으로 가입하기|Sign up as an employer|注册为雇主|店長として登録|Đăng ký làm chủ cửa hàng|สมัครเป็นนายจ้าง
사장님으로도 가입하기|Also sign up as an employer|也注册为雇主|店長としても登録|Đăng ký thêm làm chủ cửa hàng|สมัครเป็นนายจ้างด้วย
사장님으로 보기|View as employer|以雇主查看|店長として見る|Xem với tư cách chủ|ดูในฐานะนายจ้าง
내 정보를 불러오지 못했어요|Couldn't load your info|无法加载您的信息|情報を読み込めませんでした|Không tải được thông tin|โหลดข้อมูลไม่ได้
님, 오늘도 반가워요|, welcome back|，欢迎回来|さん、こんにちは|, chào mừng quay lại|, ยินดีต้อนรับกลับมา
알바생|Worker|求职者|アルバイト|Người làm|ผู้หางาน
근처 단기 알바|Nearby jobs|附近兼职|近くのバイト|Việc gần đây|งานใกล้ฉัน
지원 현황|My applications|申请状态|応募状況|Đơn ứng tuyển|การสมัครของฉัน
내 프로필·경력|Profile & experience|我的资料·经历|プロフィール・経歴|Hồ sơ & kinh nghiệm|โปรไฟล์และประสบการณ์
설정|Settings|设置|設定|Cài đặt|ตั้งค่า
내 주변 단기 알바|Short-term jobs near me|我附近的短期兼职|近くの短期バイト|Việc ngắn hạn gần tôi|งานระยะสั้นใกล้ฉัน
거리 기준을 고르면 가까운 공고만 보여드려요.|Pick a distance to see only nearby jobs.|选择距离，只显示附近的招聘。|距離を選ぶと近くの求人だけを表示します。|Chọn khoảng cách để chỉ xem việc gần bạn.|เลือกระยะทางเพื่อดูเฉพาะงานใกล้ๆ
내 위치로 찾기|Use my location|按我的位置查找|現在地で探す|Dùng vị trí của tôi|ใช้ตำแหน่งของฉัน
{n}km 이내|Within {n} km|{n}公里内|{n}km以内|Trong {n} km|ภายใน {n} กม.
전체|All|全部|すべて|Tất cả|ทั้งหมด
날짜|Date|日期|日付|Ngày|วันที่
오늘|Today|今天|今日|Hôm nay|วันนี้
내일|Tomorrow|明天|明日|Ngày mai|พรุ่งนี้
이번 주말|This weekend|本周末|今週末|Cuối tuần này|สุดสัปดาห์นี้
날짜 고르기|Pick a date|选择日期|日付を選ぶ|Chọn ngày|เลือกวันที่
근무 날짜 고르기|Pick a work date|选择工作日期|勤務日を選ぶ|Chọn ngày làm|เลือกวันทำงาน
오전 6~12시|Morning 6–12|上午 6~12点|午前 6~12時|Sáng 6–12h|เช้า 6–12 น.
오후 12~18시|Afternoon 12–18|下午 12~18点|午後 12~18時|Chiều 12–18h|บ่าย 12–18 น.
저녁 18~22시|Evening 18–22|晚上 18~22点|夕方 18~22時|Tối 18–22h|เย็น 18–22 น.
야간 22시~|Night 22–|夜间 22点~|夜間 22時~|Đêm từ 22h|กลางคืน 22 น.~
외국인|Foreigners|外国人|外国人|Người nước ngoài|ชาวต่างชาติ
외국인 가능만|Foreigners welcome only|仅限外国人可申请|外国人可のみ|Chỉ việc nhận người nước ngoài|เฉพาะงานที่รับชาวต่างชาติ
외국인 가능|Foreigners welcome|外国人可申请|外国人可|Nhận người nước ngoài|รับชาวต่างชาติ
전체 직종|All job types|全部职种|すべての職種|Tất cả loại việc|ทุกประเภทงาน
공고 {n}개|{n} jobs|{n}个招聘|求人{n}件|{n} việc làm|{n} งาน
지원한 공고 {n}개|{n} applied|已申请{n}个|応募した求人{n}件|Đã ứng tuyển {n}|สมัครแล้ว {n} งาน
시급 {n}원|₩{n}/hour|时薪{n}韩元|時給{n}ウォン|{n} won/giờ|ชั่วโมงละ {n} วอน
하는 일|Job description|工作内容|仕事内容|Mô tả công việc|รายละเอียดงาน
업무|Tasks|任务|業務|Nhiệm vụ|หน้าที่
모집|Openings|招聘人数|募集|Số người|จำนวนที่รับ
복장|Dress code|着装|服装|Trang phục|การแต่งกาย
조건|Requirements|条件|条件|Yêu cầu|คุณสมบัติ
교통|Transport|交通|交通|Đi lại|การเดินทาง
혜택|Benefits|福利|特典|Phúc lợi|สวัสดิการ
위치|Location|位置|場所|Địa điểm|สถานที่
연락처|Contact|联系方式|連絡先|Liên hệ|ติดต่อ
하루 흐름|Daily schedule|一天流程|1日の流れ|Lịch trong ngày|ตารางงานในวัน
카카오맵에서 보기|View in Kakao Map|在Kakao地图中查看|カカオマップで見る|Xem trên Kakao Map|ดูใน Kakao Map
길찾기|Directions|导航|道案内|Chỉ đường|เส้นทาง
{x} 위치 지도|Map of {x}|{x}位置地图|{x}の地図|Bản đồ {x}|แผนที่ {x}
사장님께 한마디|Message to employer|给雇主的话|店長へのひとこと|Lời nhắn cho chủ|ข้อความถึงนายจ้าง
선택|optional|选填|任意|không bắt buộc|ไม่บังคับ
예: 근처에 살아서 바로 출근할 수 있어요. 비슷한 매장 안내 경험이 있어요.|e.g. I live nearby and can start right away. I have similar experience.|例：我住在附近，可以马上上班。有类似经验。|例：近くに住んでいるのですぐ出勤できます。似た経験があります。|VD: Tôi sống gần, có thể đi làm ngay. Tôi có kinh nghiệm tương tự.|เช่น ฉันอยู่ใกล้ เริ่มงานได้ทันที มีประสบการณ์คล้ายกัน
지원하기|Apply|申请|応募する|Ứng tuyển|สมัคร
지원 중…|Applying…|申请中…|応募中…|Đang ứng tuyển…|กำลังสมัคร…
✓ 지원 완료|✓ Applied|✓ 已申请|✓ 応募済み|✓ Đã ứng tuyển|✓ สมัครแล้ว
전화|Call|电话|電話|Gọi|โทร
문자|Text|短信|SMS|Nhắn tin|ข้อความ
지원했어요. 사장님이 프로필을 보고 연락해요|Applied. The employer will check your profile and contact you.|已申请。雇主会查看您的资料并联系您。|応募しました。店長がプロフィールを見て連絡します。|Đã ứng tuyển. Chủ sẽ xem hồ sơ và liên hệ bạn.|สมัครแล้ว นายจ้างจะดูโปรไฟล์และติดต่อคุณ
지원을 취소했어요|Application canceled|已取消申请|応募を取り消しました|Đã hủy ứng tuyển|ยกเลิกการสมัครแล้ว
지원 취소|Cancel application|取消申请|応募取消|Hủy ứng tuyển|ยกเลิกการสมัคร
사장님 확인 중|Employer reviewing|雇主确认中|店長確認中|Chủ đang xem xét|นายจ้างกำลังพิจารณา
모집 마감|Closed|招聘已结束|募集終了|Đã đóng|ปิดรับแล้ว
지원할 수 없어요 · Not allowed|Not allowed|不能申请|応募できません|Không được phép|สมัครไม่ได้
공고를 누르면 자세한 내용이 보여요. 지원하면 사장님이 내 프로필·경력을 보고 연락해요. 근로계약과 급여는 사장님과 직접 진행해요.|Tap a job to see details. When you apply, the employer sees your profile and experience and contacts you. Contracts and pay are arranged directly with the employer.|点击招聘可查看详情。申请后雇主会查看您的资料和经历并联系您。劳动合同和工资与雇主直接处理。|求人を押すと詳細が見られます。応募すると店長がプロフィールと経歴を見て連絡します。雇用契約と給与は店長と直接行います。|Nhấn vào việc để xem chi tiết. Khi ứng tuyển, chủ sẽ xem hồ sơ và kinh nghiệm rồi liên hệ bạn. Hợp đồng và lương thỏa thuận trực tiếp với chủ.|แตะงานเพื่อดูรายละเอียด เมื่อสมัคร นายจ้างจะดูโปรไฟล์และประสบการณ์แล้วติดต่อคุณ สัญญาและค่าจ้างตกลงกับนายจ้างโดยตรง
공고 내용은 사장님이 한국어로 적어요.|Job posts are written in Korean by employers.|招聘内容由雇主用韩语填写。|求人内容は店長が韓国語で書いています。|Nội dung tin do chủ viết bằng tiếng Hàn.|ประกาศงานเขียนเป็นภาษาเกาหลีโดยนายจ้าง
아직 지원한 공고가 없어요|No applications yet|还没有申请的招聘|まだ応募した求人はありません|Chưa có đơn ứng tuyển|ยังไม่ได้สมัครงาน
근처 단기 알바에서 공고를 누르고 "지원하기"를 누르면|Tap a job in Nearby jobs and press "Apply"|在附近兼职中点击招聘并按"申请"，|近くのバイトで求人を押して「応募する」を押すと|Nhấn vào việc trong Việc gần đây rồi nhấn "Ứng tuyển",|แตะงานในงานใกล้ฉันแล้วกด "สมัคร"
여기에 모여요. 사장님이 내 프로필을 보고 연락해요.|and it appears here. Employers will check your profile and contact you.|就会显示在这里。雇主会查看您的资料并联系您。|ここに集まります。店長がプロフィールを見て連絡します。|đơn sẽ hiện ở đây. Chủ sẽ xem hồ sơ và liên hệ bạn.|งานจะแสดงที่นี่ นายจ้างจะดูโปรไฟล์และติดต่อคุณ
근처 알바 보러 가기|See nearby jobs|查看附近兼职|近くのバイトを見る|Xem việc gần đây|ดูงานใกล้ฉัน
내 프로필|My profile|我的资料|マイプロフィール|Hồ sơ của tôi|โปรไฟล์ของฉัน
사진 올리기|Upload photo|上传照片|写真をアップ|Tải ảnh lên|อัปโหลดรูป
사진 바꾸기|Change photo|更换照片|写真を変更|Đổi ảnh|เปลี่ยนรูป
올리는 중…|Uploading…|上传中…|アップロード中…|Đang tải lên…|กำลังอัปโหลด…
프로필 사진을 바꿨어요|Profile photo updated|已更换头像|プロフィール写真を変更しました|Đã đổi ảnh hồ sơ|เปลี่ยนรูปโปรไฟล์แล้ว
사장님이 지원자를 볼 때 보이는 사진이에요.|Employers see this photo when reviewing applicants.|雇主查看应聘者时会看到这张照片。|店長が応募者を見るときに表示される写真です。|Chủ sẽ thấy ảnh này khi xem người ứng tuyển.|นายจ้างจะเห็นรูปนี้ตอนดูผู้สมัคร
사진 파일만 올릴 수 있어요.|Only image files can be uploaded.|只能上传图片文件。|画像ファイルのみアップロードできます。|Chỉ có thể tải lên tệp ảnh.|อัปโหลดได้เฉพาะไฟล์รูปภาพ
이 사진은 열 수 없어요. 다른 사진(JPG·PNG)으로 골라 주세요.|This photo can't be opened. Please choose another (JPG, PNG).|无法打开此照片，请选择其他照片（JPG、PNG）。|この写真は開けません。別の写真（JPG・PNG）を選んでください。|Không mở được ảnh này. Hãy chọn ảnh khác (JPG, PNG).|เปิดรูปนี้ไม่ได้ กรุณาเลือกรูปอื่น (JPG, PNG)
나이|Age|年龄|年齢|Tuổi|อายุ
만 {n}세|Age {n}|{n}岁|満{n}歳|{n} tuổi|อายุ {n} ปี
관심 지역|Areas of interest|关注地区|関心地域|Khu vực quan tâm|พื้นที่ที่สนใจ
가능 요일|Available days|可工作日|勤務可能曜日|Ngày có thể làm|วันที่ทำงานได้
가능 시간|Available times|可工作时间|勤務可能時間|Giờ có thể làm|เวลาที่ทำงานได้
경력|Experience|经历|経歴|Kinh nghiệm|ประสบการณ์
없음|None|无|なし|Không có|ไม่มี
{n}곳|{n} places|{n}处|{n}か所|{n} nơi|{n} แห่ง
{n}건|{n}|{n}件|{n}件|{n}|{n} รายการ
{n}개월|{n} months|{n}个月|{n}か月|{n} tháng|{n} เดือน
자기소개|About me|自我介绍|自己紹介|Giới thiệu bản thân|แนะนำตัว
아직 없어요 · 기본 정보 고치기에서 쓸 수 있어요|None yet · Add it in Edit basic info|暂无 · 可在修改基本信息中填写|まだありません · 基本情報の修正で書けます|Chưa có · Viết trong Sửa thông tin cơ bản|ยังไม่มี · เขียนได้ในแก้ไขข้อมูลพื้นฐาน
외국인 정보|Foreigner info|外国人信息|外国人情報|Thông tin người nước ngoài|ข้อมูลชาวต่างชาติ
가입 상태|Account status|注册状态|登録状態|Trạng thái tài khoản|สถานะบัญชี
가입 완료|Signed up|已注册|登録完了|Đã đăng ký|สมัครแล้ว
가입 진행 중|Sign-up in progress|注册进行中|登録手続き中|Đang đăng ký|กำลังสมัคร
기본 정보 고치기|Edit basic info|修改基本信息|基本情報を修正|Sửa thông tin cơ bản|แก้ไขข้อมูลพื้นฐาน
희망 지역 (쉼표로 구분, 5곳까지)|Preferred areas (comma-separated, up to 5)|希望地区（用逗号分隔，最多5个）|希望地域（カンマ区切り、5か所まで）|Khu vực mong muốn (cách nhau bằng dấu phẩy, tối đa 5)|พื้นที่ที่ต้องการ (คั่นด้วยจุลภาค สูงสุด 5)
예: 마포구, 서대문구|e.g. Mapo-gu, Seodaemun-gu|例：麻浦区、西大门区|例：麻浦区、西大門区|VD: Mapo-gu, Seodaemun-gu|เช่น Mapo-gu, Seodaemun-gu
자기소개 (사장님에게 보여요, 200자)|About me (shown to employers, 200 chars)|自我介绍（雇主可见，200字）|自己紹介（店長に表示、200字）|Giới thiệu (chủ sẽ thấy, 200 ký tự)|แนะนำตัว (นายจ้างเห็น 200 ตัวอักษร)
예: 카페 1년 경험이 있고 주말 오전에 일할 수 있어요. 손님 응대를 좋아해요.|e.g. I have 1 year of cafe experience and can work weekend mornings. I enjoy serving customers.|例：有1年咖啡店经验，周末上午可以工作。喜欢接待顾客。|例：カフェ経験1年で、週末の午前に働けます。接客が好きです。|VD: Tôi có 1 năm làm quán cà phê, làm được sáng cuối tuần. Tôi thích phục vụ khách.|เช่น มีประสบการณ์ร้านกาแฟ 1 ปี ทำงานเช้าวันหยุดได้ ชอบบริการลูกค้า
저장하기|Save|保存|保存する|Lưu|บันทึก
저장 중…|Saving…|保存中…|保存中…|Đang lưu…|กำลังบันทึก…
취소|Cancel|取消|キャンセル|Hủy|ยกเลิก
기본 정보를 저장했어요|Basic info saved|已保存基本信息|基本情報を保存しました|Đã lưu thông tin cơ bản|บันทึกข้อมูลพื้นฐานแล้ว
을(를) 채워 주세요.|is required.|为必填项。|を入力してください。|là bắt buộc.|จำเป็นต้องกรอก
내 경력|My experience|我的经历|私の経歴|Kinh nghiệm của tôi|ประสบการณ์ของฉัน
사장님이 내 지원을 볼 때 함께 보는 경력이에요.|Employers see this experience with your application.|雇主查看我的申请时会一起看到这些经历。|店長が応募を見るときに一緒に見る経歴です。|Chủ sẽ xem kinh nghiệm này cùng đơn ứng tuyển.|นายจ้างจะเห็นประสบการณ์นี้พร้อมใบสมัคร
경력 쓰기|Add experience|填写经历|経歴を書く|Thêm kinh nghiệm|เพิ่มประสบการณ์
+ 경력 쓰기|+ Add experience|+ 填写经历|+ 経歴を書く|+ Thêm kinh nghiệm|+ เพิ่มประสบการณ์
경력 고치기|Edit experience|修改经历|経歴を修正|Sửa kinh nghiệm|แก้ไขประสบการณ์
경력을 저장했어요|Experience saved|已保存经历|経歴を保存しました|Đã lưu kinh nghiệm|บันทึกประสบการณ์แล้ว
아직 적은 경력이 없어요|No experience added yet|还没有填写经历|まだ経歴がありません|Chưa có kinh nghiệm|ยังไม่มีประสบการณ์
일했던 가게와 기간을 적어 두면 공고에 지원할 때 사장님이 함께 봐요.|Add the places you worked and for how long. Employers see them when you apply.|填写工作过的店铺和时间，申请时雇主会一起看到。|働いた店と期間を書いておくと、応募時に店長が一緒に見ます。|Ghi nơi và thời gian đã làm, chủ sẽ xem khi bạn ứng tuyển.|เขียนร้านและช่วงเวลาที่เคยทำ นายจ้างจะเห็นเมื่อคุณสมัคร
잠시 후 다시 눌러 주세요.|Please tap again in a moment.|请稍后再点。|しばらくしてからもう一度押してください。|Vui lòng nhấn lại sau.|กรุณากดอีกครั้งภายหลัง
이벤트·혜택 소식 받기 (선택)|Get event & benefit news (optional)|接收活动和福利消息（可选）|イベント・特典のお知らせを受け取る（任意）|Nhận tin sự kiện & ưu đãi (tùy chọn)|รับข่าวกิจกรรมและสิทธิพิเศษ (ไม่บังคับ)
이벤트·혜택 소식 받기|Get event & benefit news|接收活动和福利消息|イベント・特典のお知らせを受け取る|Nhận tin sự kiện & ưu đãi|รับข่าวกิจกรรมและสิทธิพิเศษ
소식 받기에 동의했어요|You'll receive news|已同意接收消息|お知らせの受信に同意しました|Đã đồng ý nhận tin|ยอมรับการรับข่าวแล้ว
소식 받기를 껐어요|News turned off|已关闭消息接收|お知らせをオフにしました|Đã tắt nhận tin|ปิดการรับข่าวแล้ว
문의|Contact|咨询|お問い合わせ|Liên hệ|ติดต่อ
회원 탈퇴|Delete account|注销账号|退会|Xóa tài khoản|ลบบัญชี
알바로|as a worker|以求职者|アルバイトとして|với tư cách người làm|ในฐานะผู้หางาน
사장님으로|as an employer|以雇主|店長として|với tư cách chủ|ในฐานะนายจ้าง
알바로 보기|View as worker|以求职者查看|アルバイトとして見る|Xem với tư cách người làm|ดูในฐานะผู้หางาน
외국인이에요|I am a foreign national|我是外国人|外国人です|Tôi là người nước ngoài|ฉันเป็นชาวต่างชาติ
체류 구분|Visa status|滞留资格|在留資格|Tình trạng visa|สถานะวีซ่า
골라 주세요|Select|请选择|選んでください|Chọn|เลือก
제한 없음 (F-2·F-4·F-5·F-6 등)|No restrictions (F-2/4/5/6)|无限制（F-2·F-4·F-5·F-6等）|制限なし（F-2・F-4・F-5・F-6など）|Không hạn chế (F-2/4/5/6)|ไม่มีข้อจำกัด (F-2/4/5/6)
유학생 (D-2)|International student (D-2)|留学生（D-2）|留学生（D-2）|Du học sinh (D-2)|นักศึกษาต่างชาติ (D-2)
어학연수생 (D-4)|Language trainee (D-4)|语言研修生（D-4）|語学研修生（D-4）|Học viên tiếng (D-4)|นักเรียนภาษา (D-4)
그 외 체류자격|Other visa type|其他滞留资格|その他の在留資格|Loại visa khác|วีซ่าประเภทอื่น
과정·학년|Program / year|课程·年级|課程・学年|Chương trình / năm học|หลักสูตร / ชั้นปี
전문학사 (D-2)|Associate degree (D-2)|专科（D-2）|短期大学（D-2）|Cao đẳng (D-2)|อนุปริญญา (D-2)
학사 1~2학년 (D-2)|Bachelor's, year 1–2 (D-2)|本科1~2年级（D-2）|学士1~2年（D-2）|Đại học năm 1–2 (D-2)|ปริญญาตรีปี 1–2 (D-2)
학사 3~4학년 (D-2)|Bachelor's, year 3–4 (D-2)|本科3~4年级（D-2）|学士3~4年（D-2）|Đại học năm 3–4 (D-2)|ปริญญาตรีปี 3–4 (D-2)
석사·박사 (D-2)|Master's / PhD (D-2)|硕士·博士（D-2）|修士・博士（D-2）|Thạc sĩ / Tiến sĩ (D-2)|ปริญญาโท / เอก (D-2)
어학연수 (D-4)|Language trainee (D-4)|语言研修（D-4）|語学研修（D-4）|Học tiếng (D-4)|เรียนภาษา (D-4)
TOPIK 급수|TOPIK level|TOPIK等级|TOPIK級|Cấp TOPIK|ระดับ TOPIK
{n}급|Level {n}|{n}级|{n}級|Cấp {n}|ระดับ {n}
TOPIK {n}급|TOPIK level {n}|TOPIK {n}级|TOPIK {n}級|TOPIK cấp {n}|TOPIK ระดับ {n}
TOPIK 없음|No TOPIK|无TOPIK|TOPIKなし|Không có TOPIK|ไม่มี TOPIK
사회통합프로그램(KIIP) 단계도 같은 숫자로 골라 주세요.|If you have KIIP, choose the same level number.|如有社会融合项目（KIIP）阶段，请选择相同数字。|社会統合プログラム（KIIP）の段階も同じ数字で選んでください。|Nếu có KIIP, hãy chọn cùng số cấp.|หากมี KIIP ให้เลือกระดับตัวเลขเดียวกัน
인증대학 재학 또는 성적 우수 (주 5시간 추가)|Certified university or high GPA (+5 hours/week)|认证大学在读或成绩优秀（每周增加5小时）|認証大学在学または成績優秀（週5時間追加）|Trường được chứng nhận hoặc điểm cao (+5 giờ/tuần)|มหาวิทยาลัยที่ได้รับการรับรองหรือเกรดดี (+5 ชม./สัปดาห์)
시간제취업 허가|Part-time work permit|兼职就业许可|資格外活動（アルバイト）許可|Giấy phép làm thêm|ใบอนุญาตทำงานพาร์ทไทม์
아직 안 받았어요|Not yet|尚未获得|まだです|Chưa có|ยังไม่ได้รับ
받았어요|Approved|已获得|取得済み|Đã được cấp|ได้รับแล้ว
지금 허가받고 일하는 곳|Places you work now with a permit|目前持许可工作的地方|現在許可を受けて働いている店|Nơi đang làm có giấy phép|สถานที่ทำงานที่มีใบอนุญาตตอนนี้
한국어 실력|Korean level|韩语水平|韓国語力|Trình độ tiếng Hàn|ระดับภาษาเกาหลี
잘해요|Fluent|流利|上手|Thành thạo|คล่อง
일상 대화 가능|Conversational|日常会话|日常会話レベル|Giao tiếp hằng ngày|สนทนาในชีวิตประจำวันได้
조금 해요|Basic|一点点|少しできる|Cơ bản|พื้นฐาน
할 수 있는 언어 (여러 개)|Languages you speak|会说的语言（可多选）|話せる言語（複数可）|Ngôn ngữ bạn nói được|ภาษาที่พูดได้
영어|English|英语|英語|Tiếng Anh|ภาษาอังกฤษ
중국어|Chinese|中文|中国語|Tiếng Trung|ภาษาจีน
일본어|Japanese|日语|日本語|Tiếng Nhật|ภาษาญี่ปุ่น
베트남어|Vietnamese|越南语|ベトナム語|Tiếng Việt|ภาษาเวียดนาม
러시아어|Russian|俄语|ロシア語|Tiếng Nga|ภาษารัสเซีย
몽골어|Mongolian|蒙古语|モンゴル語|Tiếng Mông Cổ|ภาษามองโกเลีย
우즈베크어|Uzbek|乌兹别克语|ウズベク語|Tiếng Uzbek|ภาษาอุซเบก
태국어|Thai|泰语|タイ語|Tiếng Thái|ภาษาไทย
외국인등록번호·여권번호는 받지 않아요. 사장님에게는 체류 구분과 한국어·언어만 보여요.|We never ask for your ARC or passport number. Employers only see your visa type and languages.|我们不收集外国人登录号和护照号。雇主只能看到滞留资格和语言。|外国人登録番号・パスポート番号は受け取りません。店長には在留資格と言語のみ表示されます。|Chúng tôi không thu số thẻ cư trú hay hộ chiếu. Chủ chỉ thấy loại visa và ngôn ngữ.|เราไม่เก็บเลขบัตรต่างด้าวหรือหนังสือเดินทาง นายจ้างเห็นเพียงประเภทวีซ่าและภาษา
체류 구분을 골라 주세요.|Please choose your visa status.|请选择滞留资格。|在留資格を選んでください。|Vui lòng chọn loại visa.|กรุณาเลือกสถานะวีซ่า
과정·학년을 골라 주세요.|Please choose your program.|请选择课程·年级。|課程・学年を選んでください。|Vui lòng chọn chương trình học.|กรุณาเลือกหลักสูตร
한국어 실력을 골라 주세요.|Please choose your Korean level.|请选择韩语水平。|韓国語力を選んでください。|Vui lòng chọn trình độ tiếng Hàn.|กรุณาเลือกระดับภาษาเกาหลี
평일 주 {n}시간까지 일할 수 있어요.|You can work up to {n} hours a week on weekdays.|工作日每周最多可工作{n}小时。|平日は週{n}時間まで働けます。|Ngày thường bạn được làm tối đa {n} giờ/tuần.|วันธรรมดาทำงานได้สูงสุด {n} ชม./สัปดาห์
주말·공휴일·방학은 시간 제한이 없어요.|No limit on weekends, holidays and vacations.|周末、公休日和假期不限时间。|週末・祝日・長期休暇は時間制限がありません。|Cuối tuần, ngày lễ và kỳ nghỉ không giới hạn giờ.|วันหยุดสุดสัปดาห์ วันหยุดราชการ และช่วงปิดเทอมไม่จำกัดเวลา
주말·방학에도 같은 한도예요.|Same limit on weekends and vacations.|周末和假期也是同样的上限。|週末・長期休暇も同じ上限です。|Cuối tuần và kỳ nghỉ cũng cùng giới hạn.|วันหยุดและช่วงปิดเทอมใช้ขีดจำกัดเดียวกัน
주말·방학 기준은 하이코리아에서 확인해 주세요.|Check HiKorea for weekend and vacation rules.|周末和假期的标准请在HiKorea确认。|週末・長期休暇の基準はHiKoreaで確認してください。|Kiểm tra quy định cuối tuần/kỳ nghỉ trên HiKorea.|ตรวจสอบกฎวันหยุดและปิดเทอมได้ที่ HiKorea
이 공고는 평일 {n}시간이에요.|This shift is {n} hours on a weekday.|这份工作是工作日{n}小时。|この求人は平日{n}時間です。|Ca này là {n} giờ vào ngày thường.|งานนี้เป็นวันธรรมดา {n} ชั่วโมง
가입과 지원은 지금 할 수 있지만, 근무는 출입국 허가가 나온 뒤부터 할 수 있어요.|You can sign up and apply now, but you may start work only after the permit is approved.|现在可以注册和申请，但需在出入境许可批准后才能开始工作。|登録と応募は今できますが、勤務は出入国の許可が出てからです。|Bạn có thể đăng ký và ứng tuyển ngay, nhưng chỉ được đi làm sau khi có giấy phép.|สมัครสมาชิกและสมัครงานได้เลย แต่เริ่มงานได้หลังได้รับใบอนุญาตแล้วเท่านั้น
출입국 시간제취업 허가를 받은 뒤부터 일할 수 있어요. 지원은 먼저 해도 돼요.|You can start working only after your part-time work permit is approved. You may apply now.|获得出入境兼职许可后才能开始工作。可以先申请。|出入国の資格外活動許可を受けてから働けます。応募は先にしても大丈夫です。|Bạn chỉ được làm sau khi có giấy phép làm thêm. Có thể ứng tuyển trước.|เริ่มงานได้หลังได้รับใบอนุญาตทำงานพาร์ทไทม์ สมัครงานล่วงหน้าได้
이미 2곳에서 일하고 있으면, 새 매장에서 일하려면 허가를 다시 받아야 해요.|You already work at 2 places. You need a new permit to work here.|如果已在2处工作，要在新店工作需要重新获得许可。|すでに2か所で働いている場合、新しい店で働くには許可を取り直す必要があります。|Bạn đã làm ở 2 nơi. Cần xin giấy phép mới để làm ở đây.|หากทำงานอยู่ 2 แห่งแล้ว ต้องขอใบอนุญาตใหม่จึงจะทำงานที่นี่ได้
배달 대행 라이더 일은 할 수 없어요.|Delivery rider work is not allowed.|不能从事配送代理骑手工作。|配達代行ライダーの仕事はできません。|Không được làm tài xế giao hàng.|ไม่อนุญาตให้ทำงานไรเดอร์ส่งของ
과외·학원 강사 일은 할 수 없어요.|Private tutoring / teaching is not allowed.|不能从事家教或补习班讲师工作。|家庭教師・塾講師の仕事はできません。|Không được dạy kèm hay dạy ở trung tâm.|ไม่อนุญาตให้สอนพิเศษหรือเป็นครูสถาบันกวดวิชา
파견·도급 형태라면 일할 수 없어요. 사장님께 직접 고용인지 꼭 물어보세요.|Not allowed if it is dispatch or subcontract work. Ask the employer if you are hired directly.|如果是派遣或承包形式则不能工作。请务必向雇主确认是否为直接雇用。|派遣・請負の形態なら働けません。直接雇用か必ず店長に確認してください。|Không được làm nếu là phái cử hoặc thầu phụ. Hãy hỏi chủ có thuê trực tiếp không.|หากเป็นงานผ่านเอเจนซีหรือรับเหมาช่วงจะทำไม่ได้ ถามนายจ้างว่าจ้างโดยตรงหรือไม่
제조업 공장이라면 TOPIK 4급 이상만 일할 수 있어요.|In manufacturing, TOPIK level 4 or higher is required.|如果是制造业工厂，需TOPIK 4级以上才能工作。|製造業の工場ならTOPIK 4級以上のみ働けます。|Nếu là nhà máy sản xuất, cần TOPIK cấp 4 trở lên.|หากเป็นโรงงานผลิต ต้องมี TOPIK ระดับ 4 ขึ้นไป
체류자격에 따라 일할 수 있는 업종·시간이 달라요. 지원 전에 하이코리아에서 확인해 주세요.|What you can do depends on your visa. Please check HiKorea before applying.|可从事的行业和时间因滞留资格而异，申请前请在HiKorea确认。|在留資格によって働ける業種・時間が異なります。応募前にHiKoreaで確認してください。|Công việc được phép tùy theo visa. Hãy kiểm tra trên HiKorea trước khi ứng tuyển.|งานที่ทำได้ขึ้นอยู่กับวีซ่า กรุณาตรวจสอบที่ HiKorea ก่อนสมัคร
유학생 D-2|Student D-2|留学生 D-2|留学生 D-2|Du học sinh D-2|นักศึกษา D-2
어학연수생 D-4|Trainee D-4|语言研修生 D-4|語学研修生 D-4|Học viên D-4|นักเรียนภาษา D-4
취업 제한 없음|No restrictions|无就业限制|就労制限なし|Không hạn chế|ไม่มีข้อจำกัด
시간제취업 허가 받음|Permit approved|已获兼职许可|資格外活動許可あり|Đã có giấy phép|ได้รับใบอนุญาตแล้ว
시간제취업 허가 전|Permit pending|尚未获兼职许可|資格外活動許可前|Chưa có giấy phép|ยังไม่ได้รับใบอนุญาต
학사 1~2학년|Bachelor's, year 1–2|本科1~2年级|学士1~2年|Đại học năm 1–2|ปริญญาตรีปี 1–2
학사 3~4학년|Bachelor's, year 3–4|本科3~4年级|学士3~4年|Đại học năm 3–4|ปริญญาตรีปี 3–4
전문학사|Associate degree|专科|短期大学|Cao đẳng|อนุปริญญา
석사·박사|Master's / PhD|硕士·博士|修士・博士|Thạc sĩ / Tiến sĩ|ปริญญาโท / เอก
한국어 잘해요|Korean: fluent|韩语流利|韓国語上手|Tiếng Hàn: thành thạo|ภาษาเกาหลี: คล่อง
한국어 일상 대화 가능|Korean: conversational|韩语日常会话|韓国語日常会話|Tiếng Hàn: giao tiếp|ภาษาเกาหลี: สนทนาได้
한국어 조금 해요|Korean: basic|韩语一点点|韓国語少し|Tiếng Hàn: cơ bản|ภาษาเกาหลี: พื้นฐาน
{x} 가능자 우대|{x} speakers preferred|会{x}者优先|{x}ができる方優遇|Ưu tiên người nói {x}|ยินดีรับผู้พูด{x}เป็นพิเศษ
법제처 생활법령정보 · 2026-11-15 기준 ·|Korea Law Information Center, as of 2026-11-15 ·|法制处生活法令信息 · 2026-11-15 ·|法制処 生活法令情報 · 2026-11-15時点 ·|Theo Bộ Pháp chế Hàn Quốc, 15/11/2026 ·|ข้อมูลกฎหมาย ณ 15 พ.ย. 2026 ·
언어|Language|语言|言語|Ngôn ngữ|ภาษา
OJOb — 일이 필요할 때, 사람이 필요할 때.|OJOb — Short-term jobs near you|OJOb — 附近的短期兼职|OJOb — 近くの短期バイト|OJOb — Việc làm ngắn hạn gần bạn|OJOb — งานระยะสั้นใกล้คุณ
OJOb — 로그인|OJOb — Log in|OJOb — 登录|OJOb — ログイン|OJOb — Đăng nhập|OJOb — เข้าสู่ระบบ
OJOb — 회원가입|OJOb — Sign up|OJOb — 注册|OJOb — 新規登録|OJOb — Đăng ký|OJOb — สมัครสมาชิก
내 홈 · OJOb|My home · OJOb|我的主页 · OJOb|マイホーム · OJOb|Trang của tôi · OJOb|หน้าของฉัน · OJOb
페이지를 찾지 못했어요 · OJOb|Page not found · OJOb|找不到页面 · OJOb|ページが見つかりません · OJOb|Không tìm thấy trang · OJOb|ไม่พบหน้านี้ · OJOb
인터넷 연결 확인 · OJOb|You're offline · OJOb|网络未连接 · OJOb|オフライン · OJOb|Mất kết nối · OJOb|ออฟไลน์ · OJOb
로그인이 필요해요|Please log in|请先登录|ログインが必要です|Vui lòng đăng nhập|กรุณาเข้าสู่ระบบ
로그인이 만료됐어요|Your login has expired|登录已过期|ログインの有効期限が切れました|Phiên đăng nhập đã hết hạn|การเข้าสู่ระบบหมดอายุ
모집이 끝난 공고예요|This job is closed|该招聘已结束|募集が終了した求人です|Việc này đã đóng|งานนี้ปิดรับแล้ว
회원가입을 끝낸 뒤 지원할 수 있어요|Finish signing up to apply|完成注册后才能申请|登録を完了してから応募できます|Hoàn tất đăng ký để ứng tuyển|สมัครสมาชิกให้เสร็จก่อนจึงจะสมัครงานได้
알바로 가입한 뒤 지원할 수 있어요|Sign up as a worker to apply|注册为求职者后才能申请|アルバイトとして登録してから応募できます|Đăng ký làm người làm để ứng tuyển|สมัครเป็นผู้หางานก่อนจึงจะสมัครงานได้
저장하지 못했어요|Couldn't save|保存失败|保存できませんでした|Không lưu được|บันทึกไม่ได้
카페 바리스타|Cafe barista|咖啡师|カフェバリスタ|Pha chế cà phê|บาริสต้า
음식점 홀서빙|Restaurant serving|餐厅服务|飲食店ホール|Phục vụ nhà hàng|เสิร์ฟร้านอาหาร
계산|Cashier|收银|レジ|Thu ngân|แคชเชียร์
알바생 {x}|Worker {x}|求职者 {x}|アルバイト {x}|Người làm {x}|ผู้หางาน {x}
OJOb, 일이 필요할 때 사람이 필요할 때 동네 단기 알바 구인구직|OJOb — short-term jobs in your neighborhood|OJOb — 附近的短期兼职招聘|OJOb — 近所の短期バイト求人|OJOb — việc làm ngắn hạn gần bạn|OJOb — งานระยะสั้นใกล้บ้าน
© 2026 씨드 아카이브 (Seed Archive) ·|© 2026 Seed Archive ·|© 2026 Seed Archive ·|© 2026 Seed Archive ·|© 2026 Seed Archive ·|© 2026 Seed Archive ·
홈 화면에 OJOb 앱 추가|Add OJOb to your home screen|将OJOb添加到主屏幕|ホーム画面にOJObを追加|Thêm OJOb vào màn hình chính|เพิ่ม OJOb ไปที่หน้าจอหลัก
아래 공유 버튼|Tap the share button|点击下方分享按钮|下の共有ボタン|Nhấn nút chia sẻ|แตะปุ่มแชร์ด้านล่าง
홈 화면에 추가|Add to Home Screen|添加到主屏幕|ホーム画面に追加|Thêm vào MH chính|เพิ่มไปยังหน้าจอโฮม
OJOb 앱 설치|Install OJOb app|安装OJOb应用|OJObアプリをインストール|Cài ứng dụng OJOb|ติดตั้งแอป OJOb
홈 화면에서 바로 열 수 있어요.|Open it right from your home screen.|可直接从主屏幕打开。|ホーム画面からすぐ開けます。|Mở ngay từ màn hình chính.|เปิดได้จากหน้าจอหลักทันที
설치|Install|安装|インストール|Cài đặt|ติดตั้ง
닫기|Close|关闭|閉じる|Đóng|ปิด
OJOb 앱으로 설치하려면|To install the OJOb app|要安装OJOb应用|OJObアプリをインストールするには|Để cài ứng dụng OJOb|หากต้องการติดตั้งแอป OJOb
오른쪽 아래 공유(⋯) →|Bottom-right share (⋯) →|右下分享(⋯) →|右下の共有(⋯) →|Chia sẻ (⋯) góc dưới phải →|แชร์ (⋯) มุมขวาล่าง →
Safari로 열기|Open in Safari|用Safari打开|Safariで開く|Mở bằng Safari|เปิดใน Safari
오른쪽 위 ⋮ →|Top-right ⋮ →|右上 ⋮ →|右上の ⋮ →|⋮ góc trên phải →|⋮ มุมขวาบน →
다른 브라우저로 열기|Open in another browser|用其他浏览器打开|別のブラウザで開く|Mở bằng trình duyệt khác|เปิดในเบราว์เซอร์อื่น
후 설치해 주세요.|then install.|然后安装。|してからインストールしてください。|rồi cài đặt.|แล้วติดตั้ง
`;
  const COL = CODES.indexOf(lang);
  const D = new Map(), T = [];
  if (COL > 0) {
    RAW.split('\n').forEach(line => {
      const p = line.split('|'); if (p.length < 6) return;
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
    const sel = document.createElement('select'); sel.id = 'lang-sel'; sel.className = 'lang-sel notranslate'; sel.setAttribute('aria-label', 'Language / 언어');
    const SHORT = { ko: '한국어', en: 'EN', zh: '中文', ja: '日本語', vi: 'VI', th: 'TH' };
    const narrow = window.matchMedia && matchMedia('(max-width:520px)').matches;
    sel.innerHTML = LANGS.map(([c, n]) => `<option value="${c}"${c === lang ? ' selected' : ''}>${narrow ? SHORT[c] : n}</option>`).join('');
    sel.onchange = () => { try { localStorage.setItem('ojob_lang', sel.value); } catch (e) {} const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); };
    const host = nav.querySelector('.r, .nav-right, .nav-actions, .nav-r') || nav.lastElementChild || nav;
    host.insertBefore(sel, host.firstChild);
  }
  const css = `.lang-sel{font:inherit;font-size:.82rem;color:#4E5968;background:#fff;border:1px solid #D1D6DB;border-radius:8px;padding:6px 8px;margin-right:8px;max-width:110px;cursor:pointer}
  html.i18n .fx-en{display:none!important}
  html.i18n nav a,html.i18n nav button{white-space:nowrap}
  html.i18n body,html.i18n body *{word-break:normal!important;overflow-wrap:break-word}
  @media(max-width:520px){.lang-sel{max-width:64px;font-size:.76rem;padding:5px 4px;margin-right:4px}html.i18n nav a,html.i18n nav button{font-size:.8rem!important;padding-left:8px!important;padding-right:8px!important}}`;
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

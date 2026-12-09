// Builds the landing page (GitHub Pages serves /docs from main).
//   node scripts/build-site.mjs
// Writes docs/index.html (Arabic, the main page) and docs/en/index.html (English).
// All copy lives in the COPY object below; the markup is shared. No dependencies.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const V = JSON.parse(readFileSync(join(root, 'extension/manifest.json'), 'utf8')).version;

const REPO = 'https://github.com/MahmoudMaher2/testing-community-extension';
const SITE = 'https://mahmoudmaher2.github.io/testing-community-extension/';
const ZIP = `${REPO}/releases/download/v${V}/test-genius-extension-v${V}.zip`;
const SUPPORT = 'https://istqb.top/support';

const DEMO_LABELS = { send: 'Send to', sending: 'Send to', pending: 'Pending on', on: 'On', rejected: 'Rejected by' };

const COPY = {
  ar: {
    lang: 'ar', dir: 'rtl', other: { href: 'en/', text: 'English', code: 'en' },
    title: 'Test Genius للينكدإن: ابعت بوستات الاختبار للمجتمع',
    desc: 'إضافة كروم لمختبري البرمجيات: زرار تحت بوستات لينكدإن بيبعت البوست لطابور مراجعة مجتمع Test Genius على istqb.top. مجانية، وبتبعت لما تضغط بس.',
    skip: 'تخطّى للمحتوى',
    nav: [['what', 'إيه هي'], ['states', 'الزرار'], ['screens', 'الشاشات'], ['install', 'التثبيت'], ['privacy', 'الخصوصية'], ['faq', 'أسئلة']],
    github: 'GitHub',
    h1: 'شفت بوست اختبار مفيد؟ ابعته للمجتمع بضغطة واحدة.',
    lede: 'إضافة كروم لمختبري البرمجيات. بتحط زرار تحت بوستات لينكدإن، وبضغطة البوست بيروح لطابور مراجعة مجتمع Test Genius على istqb.top. وبيظهر هناك بس بعد ما مراجع يوافق عليه.',
    dl: 'نزّل الإضافة', dlSub: `الإصدار ${V}، ملف zip، مجانية`,
    code: 'الكود على GitHub',
    heroNote: 'الإضافة مش على متجر كروم لسه، فبتحمّلها بنفسك من الملف. الخطوات في الصفحة وكلها بالصور.',
    demoLabel: 'مثال على بوست في لينكدإن',
    demoText: 'Sample post: boundary value analysis in three steps.',
    bar: ['Like', 'Comment', 'Repost', 'Send'],
    hint: 'ده رسم توضيحي: اضغط الزرار وشوف حالاته. مش بيبعت حاجة.',
    demoSay: {
      send: '<b>Send to</b> البوست لسه ما اتبعتش. اضغط عليه.',
      sending: 'بيستنى رد الموقع…',
      pending: '<b>Pending on</b> البوست اتبعت ومستني مراجع. اضغط تاني.',
      on: '<b>On</b> البوست موجود في المجتمع على الموقع. اضغط تاني.',
      rejected: '<b>Rejected by</b> البوست اترفض لأنه نسخة من بوست تاني. اضغط تاني ويرجع من الأول.',
    },
    what: {
      h: 'بدل ما تحفظ اللينك وتنساه، ابعت البوست من مكانه',
      sub: 'لو بتتابع مختبرين على لينكدإن، أكيد قابلت بوست يستاهل يتحفظ. الإضافة بتوصّله لمجتمع Test Genius عشان غيرك يتعلم منه كمان.',
      items: [
        ['للمختبرين اللي بيمشوا على لينكدإن', 'اللي بيجاوب أسئلة ISTQB أو بيدوّر على أمثلة اختبار حقيقية، وعايز يضيف اللي يلاقيه للمجتمع.'],
        ['كل بوست بيتراجع قبل ما يظهر', 'البوست بيروح لطابور المراجعة، وبيظهر على الموقع بعد موافقة مراجع بس.'],
        ['بتعرف البوست وصل لفين', 'الزرار بيقولك: لسه ما اتبعتش، مستني مراجعة، موجود على الموقع، أو اترفض كنسخة.'],
        ['تقدر تبعت من غير الزرار', 'الصق لينك البوست في البوب أب. ولو مش عايز الزرار تحت البوستات، سويتش واحد بيشيله وبيسيب لينكدإن زي ما هي.'],
        ['كود مفتوح للقراءة وبدون بناء', 'الكود اللي بتقراه هو اللي بيشتغل. مفيش build ولا حاجة مخفية.'],
      ],
    },
    states: {
      h: 'الزرار بيقولك البوست وصل لفين',
      sub: 'بيظهر تحت البوست في الفيد، وفي صفحة البوست نفسها، وفي نتايج البحث.',
      list: [
        ['send', 'Send to', 'لسه ما اتبعتش', 'اضغط وهيتبعت للمراجعة.'],
        ['sending', 'Send to', 'بيبعت', 'بيستنى رد الموقع.'],
        ['pending', 'Pending on', 'مستني مراجعة', 'البوست اتبعت ولسه ما اتراجعش.'],
        ['on', 'On', 'موجود في المجتمع', 'البوست على الموقع بالفعل.'],
        ['rejected', 'Rejected by', 'اترفض', 'نسخة من بوست تاني.'],
      ],
      note: 'في أغلب لينكدإن لينك البوست بيتعرف بعد الضغط بس، فالزرار بيبدأ <b>Send to</b> حتى لو البوست اتبعت قبل كده. اضغطه وهتتقال لك الحالة. عشان تجيب اللينك الإضافة بتفتح قايمة ⋯ بتاعة البوست وتقفلها، وفي نتايج البحث بتضغط <b>Copy link to post</b>، وده <b>بيستبدل اللي في الكليببورد عندك</b>.',
    },
    screens: {
      h: 'شاشات البوب أب والرسايل',
      sub: 'الصور دي من الإضافة نفسها. المحتوى المعروض مثال، مش بوستات لينكدإن حقيقية.',
      items: [
        ['popup-signed-out.png', 'تسجيل الدخول', 'بإيميل وباسورد حسابك على Test Genius.'],
        ['popup-signed-in.png', 'جاهز للإرسال', 'الصق لينك بوست، أو شغّل وقفّل الزرار.'],
        ['popup-sent.png', 'اتبعت للمراجعة', 'البوست دخل الطابور.'],
        ['popup-exists.png', 'موجود بالفعل', 'مع لينك للبوست على الموقع.'],
        ['popup-pending.png', 'مستني مراجعة', 'اتبعت قبل كده ولسه ما اتراجعش.'],
        ['popup-rejected.png', 'اترفض كنسخة', 'تقريبًا نفس بوست موجود.'],
        ['popup-error.png', 'ما اتبعتش', 'بيقولك السبب وإيه تعمل.'],
        ['popup-rules.png', 'قواعد الإرسال', 'اللي لازم تعرفه قبل ما تبعت.'],
        ['popup-button-off.png', 'الزرار مقفول', 'لينكدإن بتفضل زي ما هي، وتبعت باللينك.'],
      ],
      scroller: 'شاشات البوب أب، مرّر أفقيًا',
      msgH: 'ورسالة فوق الصفحة بعد كل إرسال',
      msgP: 'بعد ما تضغط الزرار تظهر رسالة بالعربي تقولك إيه اللي حصل. فيه تسع رسايل: اتبعت للمراجعة، اتبعت لكن شبه بوست موجود، موجود بالفعل، مستني مراجعة، اترفض كنسخة، خرجت من الحساب، محاولات كتير، الموقع مش متاح، ولينك البوست ما اتقراش.',
      msgAlt: 'الرسايل التسع اللي بتظهر فوق صفحة لينكدإن',
    },
    extras: {
      supH: 'ادعم الموقع',
      supP: 'كارت <b>ادعم الموقع</b> تحت كل شاشة في البوب أب بيفتح صفحة الدعم على istqb.top. ونفس اللينك بيظهر بعد لوجو TG في رسالة الإرسال. الموقع مجاني ومن غير إعلانات، والدعم اختياري، ومفيش حاجة في الإضافة بتعتمد عليه.',
      supBtn: 'صفحة الدعم',
      supAlt: 'كارت ادعم الموقع في أسفل البوب أب',
      updH: 'بتقولك لما يبقى فيه نسخة جديدة',
      updP: 'الإضافة المحمّلة يدوي مبتتحدّثش لوحدها، فالإضافة هي اللي بتقولك. بتسأل istqb.top مرة في اليوم على الأكتر. لما يبقى فيه نسخة أحدث تظهر ↑ على أيقونة الشريط، و«فيه تحديث جديد» في البوب أب. ولو نسختك أقدم من الحد الأدنى المدعوم، الأيقونة بتبقى عليها !، وزرار لينكدإن بيكتب <b>Update</b>، وبتحدّث قبل ما تبعت.',
      updItems: [
        ['popup-update-chip.png', 'فيه تحديث جديد'],
        ['popup-update.png', 'شاشة التحديث'],
        ['popup-update-required.png', 'لازم تحدّث'],
      ],
    },
    privacy: {
      h: 'بتبعت لما تضغط بس',
      sub: 'الإضافة بتكلّم <code>istqb.top</code> بس. صلاحياتها: <code>storage</code>، والوصول إلى <code>www.linkedin.com</code> و<code>istqb.top</code>، ومفيش حاجة تانية.',
      list: [
        ['مفيش scraping', 'الإضافة مش بتتصفح ولا بتجمع بوستات لوحدها. بتشتغل على صفحة لينكدإن اللي فاتحها، وبتبعت محتوى البوست لما تضغط الزرار.'],
        ['الباسورد عمره ما بيتخزن', 'اللي بيتخزن عندك توكن محدود بيشتغل مع الإضافة بس (مش جلسة الموقع)، واسمك ولينك صورتك ومفتاح الإزالة وحالة السويتش.'],
        ['الحساب العادي: اللينك بس', 'الموقع بيخزّن لينك البوست بس، من غير النص ولا الكاتب ولا الصور. حسابات المحررين والأدمن المسموح لها بنشر بوستات المجتمع، الزرار بيخزّن كمان المحتوى للمراجعة.'],
        ['بدون حساب مفيش زرار', 'وانت مسجّل خروج مفيش زرار على لينكدإن والبوب أب بيخفي سويتشه، وبيرجعوا لما تسجّل.'],
      ],
      th: ['وقت', 'اللي بيروح إلى Test Genius'],
      rows: [
        ['تسجّل دخول', 'الإيميل والباسورد واسم الجهاز، زي «Chrome on macOS»'],
        ['تضغط الزرار على بوست', 'لينك البوست وما تعرضه الصفحة منه: النص، اسم الكاتب ووصفه، لينك البروفايل والصورة، لينكات الصور، التاريخ'],
        ['تلصق لينك في البوب أب', 'اللينك بس'],
        ['صفحة فيها بوست لينكه ظاهر في كودها، وانت مسجّل والزرار شغال', 'اللينك ده، عشان يسأل لو البوست موجود على الموقع'],
        ['تشيل الإضافة', 'مفتاح عشوائي بيلغي التوكن'],
        ['مرة في اليوم على الأكتر، للبحث عن نسخة جديدة', 'طلب من غير حساب ولا توكن. السيرفر بيشوف اللي بيشوفه أي طلب ويب، زي عنوان IP'],
      ],
      table: 'إيه اللي بيروح وإمتى',
    },
    install: {
      h: 'التثبيت خطوة بخطوة',
      sub: 'محتاج Google Chrome على كمبيوتر. الإضافة مش على متجر كروم لسه، فبتحمّلها من الملف.',
      steps: [
        { h: 'نزّل الملف وفك الضغط', p: `اضغط زرار التحميل ونزّل <code>test-genius-extension-v${V}.zip</code> (مش «Source code») وفك ضغطه. هتلاقي فولدر اسمه <code>test-genius-extension</code>. سيبه في مكان ثابت: كروم بيشغّل الإضافة منه، ولو نقلته أو مسحته الإضافة بتتشال.`, btn: true },
        { h: 'افتح صفحة الإضافات وشغّل Developer mode', p: 'اكتب <code>chrome://extensions</code> في شريط العنوان، وشغّل <b>Developer mode</b> من فوق على اليمين.', img: ['step-2-developer-mode.png', 'مفتاح Developer mode في chrome://extensions'] },
        { h: 'اضغط Load unpacked واختار الفولدر', p: 'اضغط <b>Load unpacked</b>، واختار فولدر <code>test-genius-extension</code>، اللي فيه ملف <code>manifest.json</code> مباشرة.', img: ['step-3-load-unpacked.png', 'زرار Load unpacked'], img2: ['step-3-pick-folder.png', 'رسم لاختيار الفولدر test-genius-extension'] },
        { h: 'ثبّتها في شريط كروم', p: 'اضغط أيقونة الإضافات (القطعة اللي شكلها بازل)، وبعدين الدبوس جنب Test Genius، عشان الأيقونة تفضل قدامك.', img: ['step-5-pin.png', 'رسم لقايمة الإضافات: أيقونة البازل ثم الدبوس'], narrow: true },
        { h: 'سجّل دخول', p: 'اضغط أيقونة TG وسجّل بإيميل وباسورد حسابك على <a href="https://istqb.top">Test Genius</a>، واعمل Refresh لأي تبويب لينكدإن كان مفتوح قبل التثبيت. بتفضل مسجّل لحد ما تضغط «تسجيل خروج»، أو تشيل الإضافة، أو تغيّر باسوردك، أو تتلغي الجلسة من <a href="https://istqb.top/profile">بروفايلك</a>.', img: ['popup-signed-out.png', 'شاشة تسجيل الدخول'], narrow: true },
      ],
      updH: 'التحديث لنسخة جديدة',
      updP: 'نزّل ملف zip الجديد وفك ضغطه، وبعدين:',
      updSteps: ['فك الضغط فوق نفس فولدر <code>test-genius-extension</code>.', 'اضغط سهم Reload على كارت الإضافة في <code>chrome://extensions</code>، وبعدين اعمل Refresh لتبويبات لينكدإن.'],
      updNote: `النسخ قبل 1.1.0 مبتقولكش: حدّثها مرة بإيدك. وتقدر تتابع الإصدارات من <a href="${REPO}">صفحة GitHub</a> بـ Watch ثم Custom ثم Releases.`,
    },
    faq: {
      h: 'أسئلة وحلول',
      qa: [
        ['هي مجانية؟', 'أيوه.'],
        ['البوست بيظهر على طول؟', 'لأ. كل بوست بيتراجع الأول.'],
        ['سجلت في Test Genius بجوجل، الباسورد إيه؟', 'الباسورد اللي الموقع طلب منك تحطه وقت التسجيل.'],
        ['أقدر أبعت نفس البوست مرتين؟', 'لأ. هتتقال لك إنه موجود بالفعل أو مستني مراجعة.'],
        ['ليه كروم بيحذّرني من إضافات Developer mode؟', 'كروم بيعرض التحذير ده لأي إضافة متحمّلة من برا المتجر.'],
        ['بتشتغل على Edge أو Brave؟', 'مبنية لكروم ومتجرّبتش على متصفحات تانية.'],
        ['هي تابعة للينكدإن؟', 'لأ. مش تابعة لشركة LinkedIn ولا معتمدة منها.'],
      ],
      trH: 'لو حصلت مشكلة',
      tr: [
        ['ظهرت «Manifest file is missing or unreadable»', 'اخترت فولدر غلط. اختار الفولدر اللي فيه <code>manifest.json</code> مباشرة.'],
        ['مفيش زرار على لينكدإن', 'اعمل Refresh للتبويب، واتأكد إن السويتش شغال في البوب أب، وإنك على <code>www.linkedin.com</code>، وإنك مسجّل دخول.'],
        ['الزرار اختفى بعد تغيير في تصميم لينكدإن', `ابعت باللينك من البوب أب، وافتح <a href="${REPO}/issues">Issue</a> على GitHub.`],
        ['«لينك البوست ما اتقراش»', 'من ⋯ اختار <b>Copy link to post</b> والصقه في البوب أب.'],
        ['خرجت من حسابك لوحدك', 'سجّل دخول تاني. تغيير الباسورد أو إلغاء الجلسة بيعمل كده.'],
        ['«محاولات كتير»', 'استنى دقيقة.'],
        ['«مش قادر أوصل للموقع»', 'اتأكد من النت ومن إن istqb.top بيفتح.'],
        ['الإضافة اختفت من كروم', 'الفولدر اتنقل أو اتمسح. فك الضغط تاني وحمّلها.'],
      ],
    },
    foot: {
      about: 'إضافة كروم من مجتمع Test Genius على istqb.top، موقع مجاني لتدريب <bdi>ISTQB</bdi>.',
      links: [['موقع Test Genius', 'https://istqb.top'], ['ادعم الموقع', SUPPORT], ['الكود على GitHub', REPO], ['كل الإصدارات', `${REPO}/releases`], ['سجل التغييرات', `${REPO}/blob/main/CHANGELOG.md`], ['بلّغ عن مشكلة', `${REPO}/issues`]],
      fine: 'مش تابعة لشركة <bdi>LinkedIn</bdi> ولا معتمدة منها. © 2026 Mahmoud Maher، كل الحقوق محفوظة: تقدر تقرا الكود وتثبّت الإضافة، لكن مش تعيد توزيعها. خط <bdi>Cairo</bdi> تحت رخصة <bdi>SIL Open Font</bdi>.',
    },
  },

  en: {
    lang: 'en', dir: 'ltr', other: { href: '../', text: 'العربية', code: 'ar' },
    title: 'Test Genius for LinkedIn: send testing posts to the community',
    desc: 'A Chrome extension for software testers: a button under LinkedIn posts that sends the post to the Test Genius community review queue on istqb.top. Free, and it only sends when you press it.',
    skip: 'Skip to content',
    nav: [['what', 'What it is'], ['states', 'The button'], ['screens', 'Screens'], ['install', 'Install'], ['privacy', 'Privacy'], ['faq', 'FAQ']],
    github: 'GitHub',
    h1: 'Saw a useful testing post? Send it to the community in one press.',
    lede: 'A Chrome extension for software testers. It adds a button under LinkedIn posts. One press puts the post in the review queue of the Test Genius community on istqb.top, and it appears there only after a reviewer approves it.',
    dl: 'Download the extension', dlSub: `Version ${V}, zip file, free`,
    code: 'Code on GitHub',
    heroNote: 'It is not in the Chrome Web Store yet, so you load it from the file. The steps below all have pictures.',
    demoLabel: 'Example of a LinkedIn post',
    demoText: 'Sample post: boundary value analysis in three steps.',
    bar: ['Like', 'Comment', 'Repost', 'Send'],
    hint: 'This is a drawing: press the button to see its states. It sends nothing.',
    demoSay: {
      send: '<b>Send to</b> The post has not been sent yet. Press it.',
      sending: 'Waiting for the site to answer…',
      pending: '<b>Pending on</b> The post was sent and waits for a reviewer. Press again.',
      on: '<b>On</b> The post is already in the community on the site. Press again.',
      rejected: '<b>Rejected by</b> The post was rejected as a copy of another one. Press again to start over.',
    },
    what: {
      h: 'Instead of saving a link and forgetting it, send the post from where you found it',
      sub: 'If you follow testers on LinkedIn you have met a post worth keeping. The extension puts it in front of the Test Genius community, where others can learn from it.',
      items: [
        ['For testers who read LinkedIn', 'People who practise ISTQB questions or look for real testing examples, and want to add what they find to the community.'],
        ['Every post is reviewed before it appears', 'The post goes to the review queue and shows on the site only after a reviewer approves it.'],
        ['You see where a post stands', 'The button tells you: not sent, waiting for review, already on the site, or rejected as a copy.'],
        ['You can send without the button', 'Paste a post link into the popup. If you do not want the button under posts, one switch removes it and leaves LinkedIn untouched.'],
        ['Readable code, no build step', 'The code you read is the code that runs. Nothing is compiled or hidden.'],
      ],
    },
    states: {
      h: 'The button shows where a post stands',
      sub: 'It appears under a post in the feed, on a post\'s own page and in search results.',
      list: [
        ['send', 'Send to', 'Not sent yet', 'Press it to send the post for review.'],
        ['sending', 'Send to', 'Sending', 'Waiting for the site\'s answer.'],
        ['pending', 'Pending on', 'Waiting for review', 'The post was sent and is not reviewed yet.'],
        ['on', 'On', 'In the community', 'The post is already on the site.'],
        ['rejected', 'Rejected by', 'Rejected', 'A copy of another post.'],
      ],
      note: 'On much of LinkedIn a post\'s link is only known after you click, so the button starts as <b>Send to</b> even for a post that was sent before. Press it and you are told. To get the link, the extension opens the post\'s ⋯ menu and closes it again. In search results it presses <b>Copy link to post</b>, which <b>replaces what is in your clipboard</b>.',
    },
    screens: {
      h: 'The popup and the on-page messages',
      sub: 'These are pictures of the extension itself. The content shown is sample content, not real LinkedIn posts. The popup is in Arabic.',
      items: [
        ['popup-signed-out.png', 'Sign in', 'With the email and password of your Test Genius account.'],
        ['popup-signed-in.png', 'Ready to send', 'Paste a post link, or switch the button off.'],
        ['popup-sent.png', 'Sent for review', 'The post is in the queue.'],
        ['popup-exists.png', 'Already there', 'With a link to the post on the site.'],
        ['popup-pending.png', 'Waiting for review', 'Sent before, not reviewed yet.'],
        ['popup-rejected.png', 'Rejected as a copy', 'Nearly the same as an existing post.'],
        ['popup-error.png', 'Not sent', 'It tells you why and what to do.'],
        ['popup-rules.png', 'Sending rules', 'What to know before you send.'],
        ['popup-button-off.png', 'Button off', 'LinkedIn stays as it is; you send by link.'],
      ],
      scroller: 'Popup screens, scroll sideways',
      msgH: 'And a message at the top of the page after each send',
      msgP: 'After you press the button, a message in Arabic says what happened. There are nine: sent for review; sent but similar to an existing post; already on the site; waiting for review; rejected as a copy; you were signed out; too many attempts; the site cannot be reached; and the post\'s link could not be read.',
      msgAlt: 'The nine on-page messages shown over a LinkedIn page',
    },
    extras: {
      supH: 'Support the site',
      supP: 'The <b>ادعم الموقع</b> (support the site) card at the bottom of every popup screen opens the Support page on istqb.top. The same link follows the TG logo on the message after a post is sent. The site is free and has no ads. Giving is optional, and nothing in the extension depends on it.',
      supBtn: 'Support page',
      supAlt: 'The support card at the bottom of the popup',
      updH: 'It tells you when there is a new version',
      updP: 'An extension loaded by hand never updates by itself, so this one tells you. It asks istqb.top at most once a day. When a newer version exists the toolbar icon shows ↑ and the popup says <b>فيه تحديث جديد</b> (new update). If your version is older than the supported minimum, the icon shows !, the button on LinkedIn reads <b>Update</b>, and you update before you can send.',
      updItems: [
        ['popup-update-chip.png', 'New update chip'],
        ['popup-update.png', 'The update screen'],
        ['popup-update-required.png', 'Update required'],
      ],
    },
    privacy: {
      h: 'It only sends when you press',
      sub: 'The extension talks to <code>istqb.top</code> only. Its permissions are <code>storage</code> and access to <code>www.linkedin.com</code> and <code>istqb.top</code>, and nothing else.',
      list: [
        ['No scraping', 'The extension does not browse, crawl or collect posts on its own. It works on the LinkedIn page you have open, and sends a post\'s content only when you press the button.'],
        ['The password is never stored', 'What is kept on your computer is a token limited to the extension (not your website session), your name and photo link, the removal key and the button switch.'],
        ['A normal account: the link only', 'The site stores only the link of what you send, not the text, author or images. For editors and admins, who may publish community posts, the button also stores that content for review.'],
        ['Signed out, no button', 'While you are signed out, LinkedIn posts show no button and the popup hides its switch. They return when you sign in.'],
      ],
      th: ['When', 'What goes to Test Genius'],
      rows: [
        ['You sign in', 'Email, password and a device name such as "Chrome on macOS"'],
        ['You press the button on a post', 'The post\'s link, and what the page shows of that post: text, author name, headline, profile link and photo link, image links, date'],
        ['You paste a link in the popup', 'The link only'],
        ['A page shows a post whose link is already in its markup, while you are signed in and the button is on', 'That link, to ask whether it is already on the site'],
        ['You remove the extension', 'A random key that revokes its token'],
        ['At most once a day, to look for a new version', 'A request with no account or token; the server sees what any web request shows, such as your IP address'],
      ],
      table: 'What is sent, and when',
    },
    install: {
      h: 'Install, step by step',
      sub: 'You need Google Chrome on a computer. The extension is not in the Chrome Web Store yet, so you load it from the file.',
      steps: [
        { h: 'Download and unzip', p: `Press the download button and get <code>test-genius-extension-v${V}.zip</code> (not "Source code"), then unzip it. You get a folder named <code>test-genius-extension</code>. Keep it somewhere permanent: Chrome runs the extension from it, so moving or deleting it removes the extension.`, btn: true },
        { h: 'Open the extensions page and turn on Developer mode', p: 'Type <code>chrome://extensions</code> in the address bar, then switch on <b>Developer mode</b> at the top right.', img: ['step-2-developer-mode.png', 'The Developer mode switch on chrome://extensions'] },
        { h: 'Click Load unpacked and pick the folder', p: 'Click <b>Load unpacked</b>, then choose the <code>test-genius-extension</code> folder, the one with <code>manifest.json</code> directly inside it.', img: ['step-3-load-unpacked.png', 'The Load unpacked button'], img2: ['step-3-pick-folder.png', 'Drawing of the folder picker with test-genius-extension selected'] },
        { h: 'Pin it to the toolbar', p: 'Click the Extensions icon (the puzzle piece), then the pin next to Test Genius, so the icon stays in view.', img: ['step-5-pin.png', 'Drawing of the Extensions menu: the puzzle icon, then the pin'], narrow: true },
        { h: 'Sign in', p: 'Click the TG icon and sign in with the email and password of your <a href="https://istqb.top">Test Genius</a> account. Refresh any LinkedIn tab that was open before you installed. You stay signed in until you press <b>تسجيل خروج</b> (sign out), remove the extension, change your password, or the session is revoked from your <a href="https://istqb.top/profile">profile</a>.', img: ['popup-signed-out.png', 'The sign-in screen'], narrow: true },
      ],
      updH: 'Update to a new version',
      updP: 'Download the new zip and unzip it, then:',
      updSteps: ['Unzip it over the same <code>test-genius-extension</code> folder.', 'Press the reload arrow on the extension\'s card in <code>chrome://extensions</code>, then refresh open LinkedIn tabs.'],
      updNote: `Versions before 1.1.0 cannot tell you: update them once by hand. You can also use Watch, Custom, Releases on the <a href="${REPO}">GitHub page</a>.`,
    },
    faq: {
      h: 'Questions and fixes',
      qa: [
        ['Is it free?', 'Yes.'],
        ['Does my post appear immediately?', 'No. Every post is reviewed first.'],
        ['I joined Test Genius with Google. Which password?', 'The one the site asked you to set when you registered.'],
        ['Can I send the same post twice?', 'No. You are told it is already there or waiting.'],
        ['Why does Chrome warn me about developer mode extensions?', 'Chrome shows this for any extension loaded outside the Web Store.'],
        ['Does it work in Edge or Brave?', 'It is built for Chrome and has not been tested in other browsers.'],
        ['Is it made by LinkedIn?', 'No. It is not affiliated with or endorsed by LinkedIn.'],
      ],
      trH: 'If something goes wrong',
      tr: [
        ['"Manifest file is missing or unreadable"', 'You picked the wrong folder. Pick the one with <code>manifest.json</code> directly inside it.'],
        ['No button on LinkedIn', 'Refresh the tab, check the popup switch is on, that you are on <code>www.linkedin.com</code>, and that you are signed in.'],
        ['The button disappeared after a LinkedIn redesign', `Send by pasting the link in the popup, and <a href="${REPO}/issues">open an issue</a> on GitHub.`],
        ['"The post\'s link could not be read"', 'Use ⋯ then <b>Copy link to post</b> and paste it in the popup.'],
        ['Signed out unexpectedly', 'Sign in again. A password change or a revoked session does this.'],
        ['"Too many attempts"', 'Wait a minute.'],
        ['"Cannot reach the site"', 'Check your connection and that istqb.top opens.'],
        ['The extension vanished from Chrome', 'The folder was moved or deleted. Unzip again and load it.'],
      ],
    },
    foot: {
      about: 'A Chrome extension from the Test Genius community on istqb.top, a free ISTQB practice site.',
      links: [['Test Genius site', 'https://istqb.top'], ['Support the site', SUPPORT], ['Code on GitHub', REPO], ['All releases', `${REPO}/releases`], ['Changelog', `${REPO}/blob/main/CHANGELOG.md`], ['Report a problem', `${REPO}/issues`]],
      fine: 'Not affiliated with or endorsed by LinkedIn. © 2026 Mahmoud Maher, all rights reserved: you may read the code and install the extension, but not redistribute it. The Cairo font is under the SIL Open Font License.',
    },
  },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const attr = (o) => esc(JSON.stringify(o));

function chip(state, label, asset) {
  return `<span class="tg" data-s="${state}"><span>${label}</span><i><img src="${asset}mark.png" alt="" width="19" height="12"></i></span>`;
}

function page(L) {
  const c = COPY[L];
  const up = L === 'ar' ? '' : '../';
  const asset = `${up}assets/`;
  const img = (f, alt, extra = '') => `<img src="${up}images/${f}" alt="${esc(alt)}" loading="lazy" ${extra}>`;
  const url = L === 'ar' ? SITE : `${SITE}en/`;
  const alt = L === 'ar' ? `${SITE}en/` : SITE;

  const steps = c.install.steps.map((s) => `
        <li>
          <h3>${s.h}</h3>
          <p>${s.p}</p>
          ${s.btn ? `<a class="btn" href="${ZIP}" style="margin-block-start:20px;align-self:start;width:fit-content">${c.dl}<small>${c.dlSub}</small></a>` : ''}
          ${s.img ? `<div class="frame${s.narrow ? ' narrow' : ''}">${img(s.img[0], s.img[1])}</div>` : ''}
          ${s.img2 ? `<div class="frame">${img(s.img2[0], s.img2[1])}</div>` : ''}
        </li>`).join('');

  return `<!doctype html>
<html lang="${c.lang}" dir="${c.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.desc)}">
<meta name="theme-color" content="#0f2947">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ar" href="${SITE}">
<link rel="alternate" hreflang="en" href="${SITE}en/">
<link rel="alternate" hreflang="x-default" href="${SITE}">
<link rel="icon" href="${asset}favicon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}images/banner.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${asset}fonts/Cairo-Black.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="${asset}site.css">
</head>
<body>
<a class="skip" href="#main">${c.skip}</a>

<header class="hero">
  <div class="wrap">
    <div class="top">
      <a class="brand" href="${L === 'ar' ? './' : './'}"><span><img src="${asset}mark.png" alt="" width="30" height="19"></span>Test Genius</a>
      <nav class="nav" aria-label="${c.nav.map((n) => n[1]).join(', ')}">
        ${c.nav.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('\n        ')}
        <a href="${REPO}">${c.github}</a>
      </nav>
      <a class="lang" href="${c.other.href}" hreflang="${c.other.code}" lang="${c.other.code}">${c.other.text}</a>
    </div>

    <div class="hero-grid" id="main">
      <div>
        <h1>${c.h1}</h1>
        <p class="lede">${c.lede}</p>
        <div class="cta">
          <a class="btn" href="${ZIP}">${c.dl}<small>${c.dlSub}</small></a>
          <a class="ghost" href="${REPO}">${c.code}</a>
        </div>
        <p class="hero-note">${c.heroNote}</p>
      </div>

      <div>
        <div class="demo" role="group" aria-label="${esc(c.demoLabel)}">
          <div class="post-head" aria-hidden="true"><span class="avatar"></span><span class="lines"><i></i><i></i></span></div>
          <p class="post-text" lang="en">${c.demoText}</p>
          <div class="post-bar">
            ${c.bar.map((b) => `<span aria-hidden="true">${b}</span>`).join('\n            ')}
            <button class="tg tg-big" id="demo-btn" type="button" data-s="send" data-labels="${attr(DEMO_LABELS)}" data-texts="${attr(c.demoSay)}"><span>Send to</span><i><img src="${asset}mark.png" alt="" width="24" height="15"></i></button>
          </div>
          <p class="demo-say" id="demo-say" aria-live="polite">${c.demoSay.send}</p>
        </div>
        <p class="demo-hint">${c.hint}</p>
      </div>
    </div>
  </div>
</header>

<main>
<section class="white" id="what">
  <div class="wrap what">
    <div class="stack">
      <h2>${c.what.h}</h2>
      <p class="sub">${c.what.sub}</p>
    </div>
    <ul>
      ${c.what.items.map(([b, t]) => `<li><b>${b}</b><span>${t}</span></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="light" id="states">
  <div class="wrap">
    <h2>${c.states.h}</h2>
    <p class="sub">${c.states.sub}</p>
    <div class="states">
      ${c.states.list.map(([s, label, name, text]) => `<div class="state">${chip(s, label, asset)}<p><b>${name}</b><br>${text}</p></div>`).join('\n      ')}
    </div>
    <p class="note">${c.states.note}</p>
  </div>
</section>

<section class="white" id="screens">
  <div class="wrap">
    <h2>${c.screens.h}</h2>
    <p class="sub">${c.screens.sub}</p>
    <div class="shots" role="region" aria-label="${esc(c.screens.scroller)}" tabindex="0">
      ${c.screens.items.map(([f, t, d]) => `<figure><div class="frame">${img(f, `${t}`, 'width="640" height="1164"')}</div><figcaption><b>${t}</b>${d}</figcaption></figure>`).join('\n      ')}
    </div>
    <div class="wide">
      <div class="stack"><h3>${c.screens.msgH}</h3><p class="sub" style="margin:0">${c.screens.msgP}</p></div>
      <div class="frame">${img('linkedin-messages.png', c.screens.msgAlt)}</div>
    </div>
  </div>
</section>

<section class="light" id="extras">
  <div class="wrap two">
    <div class="stack">
      <h2>${c.extras.supH}</h2>
      <div class="frame crop" style="max-width:320px">${img('popup-signed-in.png', c.extras.supAlt)}</div>
      <p>${c.extras.supP}</p>
      <a class="link-btn" href="${SUPPORT}">${c.extras.supBtn}</a>
    </div>
    <div class="stack">
      <h2>${c.extras.updH}</h2>
      <p>${c.extras.updP}</p>
      <div class="updates">
        ${c.extras.updItems.map(([f, t]) => `<figure><div class="frame">${img(f, t)}</div><figcaption>${t}</figcaption></figure>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>

<section class="white" id="privacy">
  <div class="wrap">
    <h2>${c.privacy.h}</h2>
    <p class="sub">${c.privacy.sub}</p>
    <ul class="promises">
      ${c.privacy.list.map(([b, t]) => `<li><b>${b}</b><span>${t}</span></li>`).join('\n      ')}
    </ul>
    <div class="table-wrap" role="region" aria-label="${esc(c.privacy.table)}" tabindex="0">
      <table>
        <caption class="sr">${c.privacy.table}</caption>
        <thead><tr><th scope="col">${c.privacy.th[0]}</th><th scope="col">${c.privacy.th[1]}</th></tr></thead>
        <tbody>
          ${c.privacy.rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="dark" id="install">
  <div class="wrap">
    <h2>${c.install.h}</h2>
    <p class="sub">${c.install.sub}</p>
    <ol class="steps">${steps}
    </ol>
    <div class="update-steps">
      <h3>${c.install.updH}</h3>
      <p style="margin-block-start:8px">${c.install.updP}</p>
      <ol class="mini">${c.install.updSteps.map((s) => `<li><span>${s}</span></li>`).join('')}</ol>
      <p style="margin-block-start:14px;font-size:16px">${c.install.updNote}</p>
    </div>
  </div>
</section>

<section class="white" id="faq">
  <div class="wrap">
    <h2>${c.faq.h}</h2>
    <div style="margin-block-start:32px">
      ${c.faq.qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n      ')}
    </div>
    <h3 class="faq-h">${c.faq.trH}</h3>
    <div style="margin-block-start:16px">
      ${c.faq.tr.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n      ')}
    </div>
  </div>
</section>
</main>

<footer>
  <div class="wrap">
    <div>
      <a class="brand" href="./"><span><img src="${asset}mark.png" alt="" width="30" height="19"></span>Test Genius</a>
      <p>${c.foot.about}</p>
    </div>
    <ul>
      ${c.foot.links.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('\n      ')}
    </ul>
    <p class="fine">${c.foot.fine}</p>
  </div>
</footer>

<script src="${asset}site.js" defer></script>
</body>
</html>
`;
}

mkdirSync(join(root, 'docs/en'), { recursive: true });
writeFileSync(join(root, 'docs/index.html'), page('ar'));
writeFileSync(join(root, 'docs/en/index.html'), page('en'));
console.log(`Built docs/index.html and docs/en/index.html for version ${V}`);

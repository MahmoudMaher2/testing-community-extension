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
    title: 'Test Genius للينكدإن: أرسل منشورات الاختبار إلى المجتمع',
    desc: 'إضافة كروم لمختبري البرمجيات: زر تحت منشورات لينكدإن يرسل المنشور إلى طابور مراجعة مجتمع Test Genius على istqb.top. مجانية، ولا ترسل شيئًا إلا حين تضغط الزر.',
    skip: 'انتقل إلى المحتوى',
    nav: [['what', 'عن الإضافة'], ['states', 'الزر'], ['screens', 'الشاشات'], ['install', 'التثبيت'], ['privacy', 'الخصوصية'], ['faq', 'أسئلة']],
    github: 'GitHub',
    h1: 'من لينكدإن<br>إلى <em>المجتمع.</em><br>بضغطة.',
    lede: 'إضافة صغيرة لمتصفح كروم تضع زرًّا تحت منشورات لينكدإن. وجدت منشورًا مفيدًا في الاختبار؟ اضغط الزر ليصل إلى طابور مراجعة <bdi>Test Genius</bdi>، ولن يظهر للناس إلا بعد أن يوافق عليه مراجع.',
    dl: 'حمّل الإضافة', dlSub: `الإصدار ${V} · ملف zip · مجانية`,
    code: 'الكود على GitHub',
    heroNote: 'الإضافة ليست في متجر كروم بعد، فتُثبَّت من الملف. الخطوات بالصور أسفل الصفحة.',
    demoLabel: 'مثال على منشور في لينكدإن',
    demoText: 'Sample post: boundary value analysis in three steps.',
    bar: ['Like', 'Comment', 'Repost', 'Send'],
    hint: 'هذا رسم تجريبي: اضغط الزر وشاهد حالاته. لن يُرسَل شيء.',
    demoSay: {
      send: '<b>Send to</b> المنشور لم يُرسَل بعد. اضغط الزر لإرساله.',
      sending: 'لحظة، ننتظر رد الموقع…',
      pending: '<b>Pending on</b> وصل المنشور وينتظر مراجعًا. اضغط لتكمل.',
      on: '<b>On</b> المنشور موجود في المجتمع بالفعل. اضغط لتكمل.',
      rejected: '<b>Rejected by</b> رُفض المنشور لأنه مكرر. اضغط لتبدأ من جديد.',
    },
    what: {
      h: 'لا تحفظ الرابط وتنساه، أرسل المنشور من مكانه',
      sub: 'إن كنت تتابع مختبرين على لينكدإن فقد مرّ بك منشور يستحق الحفظ. هذه الإضافة توصله إلى مجتمع <bdi>Test Genius</bdi> ليستفيد منه غيرك أيضًا.',
      items: [
        ['لمن هذه الإضافة؟', 'للمختبرين الذين يقرؤون لينكدإن، ويتدرّبون على أسئلة ISTQB أو يبحثون عن أمثلة اختبار حقيقية، ويريدون مشاركة ما يجدونه مع المجتمع.'],
        ['كل منشور يمرّ على مراجع', 'يدخل المنشور طابور المراجعة أولًا، ولا يظهر في الموقع إلا بعد موافقة مراجع.'],
        ['تعرف أين وصل منشورك', 'الزر يخبرك هل أُرسل المنشور، أم ينتظر المراجعة، أم صار في الموقع، أم رُفض لأنه مكرر.'],
        ['وتستطيع الإرسال بدون الزر', 'ألصق رابط المنشور في نافذة الإضافة. وإن لم يعجبك الزر تحت المنشورات فأوقفه بمفتاح واحد، وتبقى لينكدإن كما هي.'],
        ['كود مفتوح للقراءة', 'الكود الذي تقرؤه هو الذي يعمل فعلًا، بلا خطوة بناء ولا شيء مخفي.'],
      ],
    },
    states: {
      h: 'الزر يخبرك أين وصل المنشور',
      sub: 'يظهر تحت المنشور في الصفحة الرئيسية، وفي صفحة المنشور نفسه، وفي نتائج البحث. جرّب الزر هنا بنفسك.',
      list: [
        ['send', 'Send to', 'لم يُرسَل بعد', 'اضغطه لإرسال المنشور للمراجعة.'],
        ['sending', 'Send to', 'جارٍ الإرسال', 'ننتظر رد الموقع.'],
        ['pending', 'Pending on', 'ينتظر المراجعة', 'وصل المنشور ولم يُراجَع بعد.'],
        ['on', 'On', 'موجود في المجتمع', 'المنشور موجود في الموقع بالفعل.'],
        ['rejected', 'Rejected by', 'مرفوض', 'نسخة مكررة من منشور آخر.'],
      ],
      note: 'في أغلب صفحات لينكدإن لا يظهر رابط المنشور إلا بعد الضغط، فيبدأ الزر بعبارة <b>Send to</b> حتى لو أُرسل المنشور من قبل. اضغطه وسيخبرك بحاله. ولمعرفة الرابط تفتح الإضافة قائمة ⋯ الخاصة بالمنشور ثم تغلقها. وفي نتائج البحث تضغط <b>Copy link to post</b>، وهذا <b>يستبدل ما في الحافظة عندك</b>.',
    },
    screens: {
      h: 'شاشات الإضافة',
      sub: 'هذه لقطات من الإضافة نفسها كما تظهر في كروم. المحتوى أمثلة، وليس منشورات حقيقية من لينكدإن.',
      items: [
        ['popup-signed-out.png', 'تسجيل الدخول', 'بالبريد وكلمة مرور حسابك في Test Genius.'],
        ['popup-signed-in.png', 'جاهزة للإرسال', 'ألصق رابط منشور، أو أوقف الزر.'],
        ['popup-sent.png', 'أُرسل للمراجعة', 'دخل المنشور إلى الطابور.'],
        ['popup-exists.png', 'موجود من قبل', 'مع رابط المنشور في الموقع.'],
        ['popup-pending.png', 'ينتظر المراجعة', 'أُرسل سابقًا ولم يُراجَع بعد.'],
        ['popup-rejected.png', 'مرفوض لأنه مكرر', 'يطابق منشورًا موجودًا تقريبًا.'],
        ['popup-error.png', 'تعذّر الإرسال', 'تشرح لك السبب وما عليك فعله.'],
        ['popup-rules.png', 'قواعد الإرسال', 'ما يجب أن تعرفه قبل أن ترسل.'],
        ['popup-button-off.png', 'الزر متوقف', 'تبقى لينكدإن كما هي، وترسل بالرابط.'],
      ],
      list: 'قائمة شاشات الإضافة',
      url: 'www.linkedin.com/feed',
      msgH: 'ورسالة تظهر أعلى الصفحة بعد كل إرسال',
      msgP: 'بعد أن تضغط الزر تظهر لك رسالة بالعربية تخبرك بما حدث. وعددها تسع: أُرسل للمراجعة، أُرسل لكنه يشبه منشورًا موجودًا، موجود بالفعل، ينتظر المراجعة، رُفض لأنه مكرر، سُجّل خروجك، محاولات كثيرة، تعذّر الوصول إلى الموقع، وتعذّرت قراءة رابط المنشور.',
      msgAlt: 'الرسائل التسع التي تظهر فوق صفحة لينكدإن',
    },
    support: {
      h: 'الموقع مجاني، ودعمك يغطي التطوير والخادم فقط',
      p: '<bdi>Test Genius</bdi> مجاني وبلا إعلانات. إن أحببت أن تدعمه فكل ما يصلنا يذهب إلى تكلفة التطوير والخادم، ولا شيء غيرهما.',
      btn: 'ادعم الموقع',
    },
    updates: {
      h: 'تنبّهك الإضافة عند صدور نسخة جديدة',
      p: 'الإضافة المثبّتة يدويًا لا تتحدّث وحدها، لذلك تسأل istqb.top مرة في اليوم على الأكثر. إن وُجدت نسخة أحدث ظهر سهم ↑ على أيقونة الشريط، وعبارة «فيه تحديث جديد» داخل نافذة الإضافة. وإن كانت نسختك أقدم من الحد الأدنى المدعوم ظهرت علامة ! على الأيقونة، وصار الزر على لينكدإن <b>Update</b>، وعليك أن تحدّث قبل الإرسال.',
      items: [
        ['popup-update-chip.png', 'تنبيه بنسخة جديدة'],
        ['popup-update.png', 'شاشة التحديث'],
        ['popup-update-required.png', 'التحديث مطلوب'],
      ],
    },
    privacy: {
      h: 'لا ترسل الإضافة شيئًا إلا إذا ضغطت',
      sub: 'تتواصل الإضافة مع <code>istqb.top</code> فقط. صلاحياتها: <code>storage</code>، والوصول إلى <code>www.linkedin.com</code> و<code>istqb.top</code>، ولا شيء غير ذلك.',
      list: [
        ['لا جمع تلقائي', 'الإضافة لا تتصفح ولا تجمع منشورات وحدها. تعمل على صفحة لينكدإن المفتوحة أمامك، ولا ترسل محتوى المنشور إلا حين تضغط الزر.'],
        ['كلمة المرور لا تُخزَّن أبدًا', 'الذي يُحفظ على جهازك رمز (توكن) محدود لا يعمل إلا مع الإضافة وليس جلسة الموقع، مع اسمك ورابط صورتك ومفتاح الإزالة وحالة مفتاح الزر.'],
        ['الحساب العادي: الرابط فقط', 'يحفظ الموقع رابط المنشور فقط، بلا النص ولا الكاتب ولا الصور. أما المحررون والمشرفون المسموح لهم بنشر منشورات المجتمع فيحفظ الزر معه المحتوى للمراجعة.'],
        ['بدون تسجيل دخول لا يظهر الزر', 'عند تسجيل الخروج يختفي الزر من لينكدإن، وتخفي نافذة الإضافة مفتاحه، ويعودان عند تسجيل الدخول.'],
      ],
      th: ['عندما', 'ما يصل إلى <bdi>Test Genius</bdi>'],
      rows: [
        ['تسجّل الدخول', 'البريد وكلمة المرور واسم الجهاز، مثل «Chrome on macOS»'],
        ['تضغط الزر على منشور', 'رابط المنشور وما تعرضه الصفحة منه: النص، واسم الكاتب ووصفه، ورابط ملفه الشخصي ورابط صورته، وروابط الصور، والتاريخ'],
        ['تلصق رابطًا في نافذة الإضافة', 'الرابط فقط'],
        ['تعرض الصفحة منشورًا يظهر رابطه في شيفرتها وأنت مسجّل الدخول والزر مفعّل', 'هذا الرابط، ليعرف الموقع هل المنشور موجود لديه'],
        ['تحذف الإضافة', 'مفتاح عشوائي يُبطل الرمز'],
        ['مرة في اليوم على الأكثر، للبحث عن نسخة جديدة', 'طلب بلا حساب ولا رمز. ويرى الخادم ما يراه في أي طلب ويب، مثل عنوان IP'],
      ],
      table: 'ما الذي يُرسَل ومتى',
    },
    install: {
      h: 'التثبيت خطوة بخطوة',
      sub: 'تحتاج متصفح Google Chrome على الحاسوب. الإضافة ليست في متجر كروم بعد، لذلك تُحمَّل من الملف.',
      steps: [
        { h: 'حمّل الملف وفُكّ ضغطه', p: `اضغط زر التحميل لتنزيل <code>test-genius-extension-v${V}.zip</code> (وليس «Source code»)، ثم فُكّ ضغطه لتحصل على مجلد اسمه <code>test-genius-extension</code>. ضعه في مكان ثابت، فكروم يشغّل الإضافة من هذا المجلد، وإن نقلته أو حذفته اختفت الإضافة.`, btn: true },
        { h: 'افتح صفحة الإضافات وشغّل Developer mode', p: 'اكتب <code>chrome://extensions</code> في شريط العنوان، ثم شغّل <b>Developer mode</b> من أعلى الصفحة.', img: ['step-2-developer-mode.png', 'مفتاح Developer mode في صفحة chrome://extensions'] },
        { h: 'اضغط Load unpacked واختر المجلد', p: 'اضغط <b>Load unpacked</b> ثم اختر مجلد <code>test-genius-extension</code>، وهو الذي يحتوي على ملف <code>manifest.json</code> مباشرة.', img: ['step-3-load-unpacked.png', 'زر Load unpacked'], img2: ['step-3-pick-folder.png', 'رسم توضيحي لاختيار مجلد test-genius-extension'] },
        { h: 'ثبّتها في شريط كروم', p: 'اضغط أيقونة الإضافات (قطعة الأحجية) ثم الدبوس بجانب Test Genius، لتبقى الأيقونة أمامك.', img: ['step-5-pin.png', 'رسم توضيحي لقائمة الإضافات: أيقونة الأحجية ثم الدبوس'], narrow: true },
        { h: 'سجّل الدخول', p: 'اضغط أيقونة TG وسجّل الدخول بالبريد وكلمة المرور الخاصين بحسابك في <a href="https://istqb.top">Test Genius</a>، ثم حدّث أي تبويب لينكدإن كان مفتوحًا قبل التثبيت. تبقى مسجّلًا حتى تضغط «تسجيل خروج»، أو تحذف الإضافة، أو تغيّر كلمة المرور، أو تُلغي الجلسة من <a href="https://istqb.top/profile">ملفك الشخصي</a>.', img: ['popup-signed-out.png', 'شاشة تسجيل الدخول'], narrow: true },
      ],
      updH: 'تحديث الإضافة',
      updP: 'حمّل ملف zip الجديد وفُكّ ضغطه، ثم:',
      updSteps: ['فُكّ الضغط فوق المجلد نفسه <code>test-genius-extension</code>.', 'اضغط سهم Reload على بطاقة الإضافة في <code>chrome://extensions</code>، ثم حدّث تبويبات لينكدإن.'],
      updNote: `النسخ الأقدم من 1.1.0 لا تنبّهك، فحدّثها يدويًا مرة واحدة. ويمكنك أيضًا متابعة الإصدارات من <a href="${REPO}">صفحة GitHub</a> عبر Watch ثم Custom ثم Releases.`,
    },
    faq: {
      h: 'أسئلة وحلول',
      qa: [
        ['هل الإضافة مجانية؟', 'نعم.'],
        ['هل يظهر المنشور فورًا؟', 'لا، كل منشور يُراجَع أولًا.'],
        ['سجّلت في Test Genius عبر جوجل، فما كلمة المرور؟', 'الكلمة التي طلب منك الموقع تعيينها عند التسجيل.'],
        ['هل أستطيع إرسال المنشور نفسه مرتين؟', 'لا، سيخبرك الزر أنه موجود بالفعل أو ينتظر المراجعة.'],
        ['لماذا يحذّرني كروم من إضافات وضع المطوّر؟', 'كروم يعرض هذا التحذير لأي إضافة تُحمَّل من خارج المتجر.'],
        ['هل تعمل على Edge أو Brave؟', 'صُمّمت لكروم ولم تُجرَّب على غيره.'],
        ['هل هي من لينكدإن؟', 'لا، وليست تابعة لشركة LinkedIn ولا معتمدة منها.'],
      ],
      trH: 'إذا واجهتك مشكلة',
      tr: [
        ['ظهرت رسالة «Manifest file is missing or unreadable»', 'اخترت مجلدًا خطأ. اختر المجلد الذي يحتوي على <code>manifest.json</code> مباشرة.'],
        ['الزر لا يظهر على لينكدإن', 'حدّث التبويب، وتأكد أن المفتاح مفعّل في نافذة الإضافة، وأنك على <code>www.linkedin.com</code>، وأنك مسجّل الدخول.'],
        ['اختفى الزر بعد تغيير في تصميم لينكدإن', `أرسل برابط المنشور من نافذة الإضافة، و<a href="${REPO}/issues">افتح بلاغًا</a> على GitHub.`],
        ['«تعذّرت قراءة رابط المنشور»', 'من قائمة ⋯ اختر <b>Copy link to post</b> ثم ألصق الرابط في نافذة الإضافة.'],
        ['خرجت من حسابك دون قصد', 'سجّل الدخول من جديد. هذا يحدث عند تغيير كلمة المرور أو إلغاء الجلسة.'],
        ['«محاولات كثيرة»', 'انتظر دقيقة ثم حاول مرة أخرى.'],
        ['«تعذّر الوصول إلى الموقع»', 'تأكد من اتصال الإنترنت ومن أن <code>istqb.top</code> يفتح.'],
        ['اختفت الإضافة من كروم', 'المجلد نُقل أو حُذف. فُكّ الضغط من جديد وحمّل الإضافة.'],
      ],
    },
    foot: {
      about: 'إضافة كروم من مجتمع Test Genius على istqb.top، موقع مجاني للتدرّب على اختبارات <bdi>ISTQB</bdi>.',
      links: [['موقع Test Genius', 'https://istqb.top'], ['ادعم الموقع', SUPPORT], ['الكود على GitHub', REPO], ['كل الإصدارات', `${REPO}/releases`], ['سجل التغييرات', `${REPO}/blob/main/CHANGELOG.md`], ['أبلغ عن مشكلة', `${REPO}/issues`]],
      fine: 'ليست تابعة لشركة <bdi>LinkedIn</bdi> ولا معتمدة منها. © 2026 Mahmoud Maher، جميع الحقوق محفوظة: يمكنك قراءة الكود وتثبيت الإضافة، دون إعادة توزيعها. خط <bdi>Tajawal</bdi> بترخيص <bdi>SIL Open Font</bdi>.',
    },
  },

  en: {
    lang: 'en', dir: 'ltr', other: { href: '../', text: 'العربية', code: 'ar' },
    title: 'Test Genius for LinkedIn: send testing posts to the community',
    desc: 'A Chrome extension for software testers: a button under LinkedIn posts that sends the post to the Test Genius community review queue on istqb.top. Free, and it only sends when you press it.',
    skip: 'Skip to content',
    nav: [['what', 'About'], ['states', 'The button'], ['screens', 'Screens'], ['install', 'Install'], ['privacy', 'Privacy'], ['faq', 'FAQ']],
    github: 'GitHub',
    h1: 'From LinkedIn<br>to <em>the community.</em><br>In one press.',
    lede: 'A Chrome extension for software testers. It adds a button under LinkedIn posts. One press puts the post in the review queue of the Test Genius community on istqb.top, and it appears there only after a reviewer approves it.',
    dl: 'Download the extension', dlSub: `Version ${V}, zip file, free`,
    code: 'Code on GitHub',
    heroNote: 'It is not in the Chrome Web Store yet, so you load it from the file. The steps below all come with pictures.',
    demoLabel: 'Example of a LinkedIn post',
    demoText: 'Sample post: boundary value analysis in three steps.',
    bar: ['Like', 'Comment', 'Repost', 'Send'],
    hint: 'This is a drawing: press the button to see its states. It sends nothing.',
    demoSay: {
      send: '<b>Send to</b> This post has not been sent yet. Press the button to send it.',
      sending: 'Waiting for the site to answer…',
      pending: '<b>Pending on</b> The post was sent and is waiting for a reviewer. Press to continue.',
      on: '<b>On</b> The post is already in the community on the site. Press to continue.',
      rejected: '<b>Rejected by</b> The post was rejected as a copy of another one. Press to start over.',
    },
    what: {
      h: 'Instead of saving a link and forgetting it, send the post from where you found it',
      sub: 'If you follow testers on LinkedIn, you have come across a post worth keeping. The extension puts it in front of the Test Genius community so others can learn from it too.',
      items: [
        ['Who it is for', 'Testers who read LinkedIn, practise ISTQB questions or look for real testing examples, and want to add what they find to the community.'],
        ['Every post is reviewed before it appears', 'The post goes to the review queue and shows on the site only after a reviewer approves it.'],
        ['You see where your post stands', 'The button tells you whether a post is not sent yet, waiting for review, already on the site, or rejected as a copy.'],
        ['You can send without the button', 'Paste a post link into the extension\'s popup. If you do not want the button under posts, one switch removes it and leaves LinkedIn untouched.'],
        ['Readable code, no build step', 'The code you read is the code that runs. Nothing is compiled or hidden.'],
      ],
    },
    states: {
      h: 'The button shows where a post stands',
      sub: 'It appears under a post in the feed, on a post\'s own page and in search results.',
      list: [
        ['send', 'Send to', 'Not sent yet', 'Press it to send the post for review.'],
        ['sending', 'Send to', 'Sending', 'Waiting for the site\'s answer.'],
        ['pending', 'Pending on', 'Waiting for review', 'The post was sent and has not been reviewed yet.'],
        ['on', 'On', 'In the community', 'The post is already on the site.'],
        ['rejected', 'Rejected by', 'Rejected', 'A copy of another post.'],
      ],
      note: 'On much of LinkedIn a post\'s link is only known after you click, so the button starts as <b>Send to</b> even for a post that was sent before. Press it and it tells you the status. To get the link, the extension opens the post\'s ⋯ menu and closes it again. In search results it presses <b>Copy link to post</b>, which <b>replaces what is in your clipboard</b>.',
    },
    screens: {
      h: 'The extension\'s screens',
      sub: 'These are pictures of the extension itself, shown the way Chrome displays it. The content is sample content, not real LinkedIn posts. The popup is in Arabic.',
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
      list: 'List of extension screens',
      url: 'www.linkedin.com/feed',
      msgH: 'And a message at the top of the page after each send',
      msgP: 'After you press the button, a message in Arabic tells you what happened. There are nine: sent for review; sent but similar to an existing post; already on the site; waiting for review; rejected as a copy; you were signed out; too many attempts; the site cannot be reached; and the post\'s link could not be read.',
      msgAlt: 'The nine on-page messages shown over a LinkedIn page',
    },
    support: {
      h: 'The site is free. Your support only pays for development and the server.',
      p: 'Test Genius is free and has no ads. If you would like to support it, everything given goes to development and server costs, nothing else.',
      btn: 'Support the site',
    },
    updates: {
      h: 'It tells you when a new version is out',
      p: 'An extension loaded by hand never updates itself, so this one checks istqb.top, at most once a day. When a newer version exists, the toolbar icon shows ↑ and the popup says <b>فيه تحديث جديد</b> (a new update is available). If your version is older than the supported minimum, the icon shows !, the button on LinkedIn reads <b>Update</b>, and you update before you can send.',
      items: [
        ['popup-update-chip.png', 'New version notice'],
        ['popup-update.png', 'The update screen'],
        ['popup-update-required.png', 'Update required'],
      ],
    },
    privacy: {
      h: 'It only sends when you press the button',
      sub: 'The extension talks to <code>istqb.top</code> only. Its permissions are <code>storage</code> and access to <code>www.linkedin.com</code> and <code>istqb.top</code>, and nothing else.',
      list: [
        ['No scraping', 'The extension does not browse, crawl or collect posts on its own. It works on the LinkedIn page you have open, and sends a post\'s content only when you press the button.'],
        ['Your password is never stored', 'What stays on your computer is a token limited to the extension (not your website session), your name and photo link, the removal key and the button switch.'],
        ['A normal account: the link only', 'The site stores only the link of what you send, not the text, author or images. For editors and admins, who may publish community posts, the button also stores that content for review.'],
        ['Signed out, no button', 'While you are signed out, LinkedIn posts show no button and the popup hides its switch. Both return when you sign in.'],
      ],
      th: ['When', 'What goes to Test Genius'],
      rows: [
        ['You sign in', 'Email, password and a device name such as "Chrome on macOS"'],
        ['You press the button on a post', 'The post\'s link, and what the page shows of that post: text, author name, headline, profile link and photo link, image links, date'],
        ['You paste a link in the popup', 'The link only'],
        ['A page shows a post whose link is already in its markup, while you are signed in and the button is on', 'That link, to ask whether the post is already on the site'],
        ['You remove the extension', 'A random key that revokes its token'],
        ['At most once a day, to look for a new version', 'A request with no account or token; the server sees what any web request shows, such as your IP address'],
      ],
      table: 'What is sent, and when',
    },
    install: {
      h: 'Install, step by step',
      sub: 'You need Google Chrome on a computer. The extension is not in the Chrome Web Store yet, so you load it from the file.',
      steps: [
        { h: 'Download and unzip', p: `Press the download button to get <code>test-genius-extension-v${V}.zip</code> (not "Source code"), then unzip it. You get a folder named <code>test-genius-extension</code>. Keep it somewhere permanent: Chrome runs the extension from it, so moving or deleting it removes the extension.`, btn: true },
        { h: 'Open the extensions page and turn on Developer mode', p: 'Type <code>chrome://extensions</code> in the address bar, then switch on <b>Developer mode</b> at the top of the page.', img: ['step-2-developer-mode.png', 'The Developer mode switch on chrome://extensions'] },
        { h: 'Click Load unpacked and pick the folder', p: 'Click <b>Load unpacked</b>, then choose the <code>test-genius-extension</code> folder, the one with <code>manifest.json</code> directly inside it.', img: ['step-3-load-unpacked.png', 'The Load unpacked button'], img2: ['step-3-pick-folder.png', 'Drawing of the folder picker with test-genius-extension selected'] },
        { h: 'Pin it to the toolbar', p: 'Click the Extensions icon (the puzzle piece), then the pin next to Test Genius, so the icon stays in view.', img: ['step-5-pin.png', 'Drawing of the Extensions menu: the puzzle icon, then the pin'], narrow: true },
        { h: 'Sign in', p: 'Click the TG icon and sign in with the email and password of your <a href="https://istqb.top">Test Genius</a> account, then refresh any LinkedIn tab that was open before you installed. You stay signed in until you press <b>تسجيل خروج</b> (sign out), remove the extension, change your password, or the session is revoked from your <a href="https://istqb.top/profile">profile</a>.', img: ['popup-signed-out.png', 'The sign-in screen'], narrow: true },
      ],
      updH: 'Update to a new version',
      updP: 'Download the new zip and unzip it, then:',
      updSteps: ['Unzip it over the same <code>test-genius-extension</code> folder.', 'Press the reload arrow on the extension\'s card in <code>chrome://extensions</code>, then refresh open LinkedIn tabs.'],
      updNote: `Versions before 1.1.0 cannot tell you, so update them by hand once. You can also follow releases on the <a href="${REPO}">GitHub page</a> with Watch, Custom, Releases.`,
    },
    faq: {
      h: 'Questions and fixes',
      qa: [
        ['Is it free?', 'Yes.'],
        ['Does my post appear immediately?', 'No. Every post is reviewed first.'],
        ['I joined Test Genius with Google. Which password do I use?', 'The one the site asked you to set when you registered.'],
        ['Can I send the same post twice?', 'No. You are told it is already there or waiting.'],
        ['Why does Chrome warn me about developer mode extensions?', 'Chrome shows this for any extension loaded from outside the Web Store.'],
        ['Does it work in Edge or Brave?', 'It is built for Chrome and has not been tested in other browsers.'],
        ['Is it made by LinkedIn?', 'No. It is not affiliated with or endorsed by LinkedIn.'],
      ],
      trH: 'If something goes wrong',
      tr: [
        ['"Manifest file is missing or unreadable"', 'You picked the wrong folder. Pick the one with <code>manifest.json</code> directly inside it.'],
        ['No button on LinkedIn', 'Refresh the tab, check that the popup switch is on, that you are on <code>www.linkedin.com</code>, and that you are signed in.'],
        ['The button disappeared after a LinkedIn redesign', `Send by pasting the link in the popup, and <a href="${REPO}/issues">open an issue</a> on GitHub.`],
        ['"The post\'s link could not be read"', 'Use ⋯, then <b>Copy link to post</b>, and paste it in the popup.'],
        ['Signed out unexpectedly', 'Sign in again. A password change or a revoked session does this.'],
        ['"Too many attempts"', 'Wait a minute, then try again.'],
        ['"Cannot reach the site"', 'Check your connection and that <code>istqb.top</code> opens.'],
        ['The extension vanished from Chrome', 'The folder was moved or deleted. Unzip it again and load it.'],
      ],
    },
    foot: {
      about: 'A Chrome extension from the Test Genius community on istqb.top, a free ISTQB practice site.',
      links: [['Test Genius site', 'https://istqb.top'], ['Support the site', SUPPORT], ['Code on GitHub', REPO], ['All releases', `${REPO}/releases`], ['Changelog', `${REPO}/blob/main/CHANGELOG.md`], ['Report a problem', `${REPO}/issues`]],
      fine: 'Not affiliated with or endorsed by LinkedIn. © 2026 Mahmoud Maher, all rights reserved: you may read the code and install the extension, but not redistribute it. The Tajawal font is under the SIL Open Font License.',
    },
  },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const attr = (o) => esc(JSON.stringify(o));

function chip(state, label, asset) {
  return `<span class="tg" data-s="${state}"><span>${label}</span><i><img src="${asset}mark.png" alt="" width="19" height="12"></i></span>`;
}

const HEART = `<svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0f2947" d="M12 21.2l-1.45-1.32C5.4 15.2 2 12.1 2 8.3 2 5.2 4.4 3 7.4 3c1.7 0 3.4.8 4.6 2.1C13.2 3.8 14.9 3 16.6 3 19.6 3 22 5.2 22 8.3c0 3.8-3.4 6.9-8.55 11.58L12 21.2z"/></svg>`;

function page(L) {
  const c = COPY[L];
  const up = L === 'ar' ? '' : '../';
  const asset = `${up}assets/`;
  const img = (f, alt, extra = '') => `<img src="${up}images/${f}" alt="${esc(alt)}" loading="lazy" ${extra}>`;
  const url = L === 'ar' ? SITE : `${SITE}en/`;

  const steps = c.install.steps.map((s) => `
        <li data-r>
          <h3>${s.h}</h3>
          <p>${s.p}</p>
          ${s.btn ? `<a class="btn" href="${ZIP}">${c.dl}<small>${c.dlSub}</small></a>` : ''}
          ${s.img ? `<div class="frame${s.narrow ? ' narrow' : ''}">${img(s.img[0], s.img[1])}</div>` : ''}
          ${s.img2 ? `<div class="frame">${img(s.img2[0], s.img2[1])}</div>` : ''}
        </li>`).join('');

  const tabs = c.screens.items.map(([, t, d], i) => `<button type="button" role="tab" id="tab-${i}" aria-selected="${i === 0}" aria-controls="pane-${i}" tabindex="${i === 0 ? 0 : -1}"><b>${t}</b><span>${d}</span></button>`).join('\n        ');
  const panes = c.screens.items.map(([f, t], i) => `<div class="pop${i === 0 ? ' on' : ''}" role="tabpanel" id="pane-${i}" aria-labelledby="tab-${i}">${img(f, t, 'width="640" height="1164"')}</div>`).join('\n          ');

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
<script>document.documentElement.className += ' js';</script>
<link rel="stylesheet" href="${asset}site.css">
</head>
<body>
<a class="skip" href="#main">${c.skip}</a>

<header class="hero">
  <div class="wrap">
    <div class="top rise">
      <a class="brand" href="./"><span><img src="${asset}mark.png" alt="" width="30" height="19"></span>Test Genius</a>
      <nav class="nav" aria-label="${c.nav.map((n) => n[1]).join(', ')}">
        ${c.nav.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('\n        ')}
        <a href="${REPO}">${c.github}</a>
      </nav>
      <a class="lang" href="${c.other.href}" hreflang="${c.other.code}" lang="${c.other.code}">${c.other.text}</a>
    </div>

    <div class="hero-grid" id="main">
      <div>
        <h1 class="rise" style="--d:120ms">${c.h1}</h1>
        <p class="lede rise" style="--d:300ms">${c.lede}</p>
        <div class="cta rise" style="--d:440ms">
          <a class="btn" href="${ZIP}">${c.dl}<small>${c.dlSub}</small></a>
          <a class="ghost" href="${REPO}">${c.code}</a>
        </div>
        <p class="hero-note rise" style="--d:560ms">${c.heroNote}</p>
      </div>

      <div class="fan" aria-hidden="true">
        <img class="f1" src="${up}images/popup-pending.png" alt="" width="640" height="1164">
        <img class="f3" src="${up}images/popup-exists.png" alt="" width="640" height="1164">
        <img class="f2" src="${up}images/popup-signed-in.png" alt="" width="640" height="1164">
      </div>
    </div>
  </div>
</header>

<main>
<section class="white" id="what">
  <div class="wrap what">
    <div class="stack">
      <h2 data-r>${c.what.h}</h2>
      <p class="sub" data-r>${c.what.sub}</p>
    </div>
    <ul>
      ${c.what.items.map(([b, t]) => `<li data-r><b>${b}</b><span>${t}</span></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="light" id="states">
  <div class="wrap">
    <div class="try">
      <div class="stack">
        <h2 data-r>${c.states.h}</h2>
        <p class="sub" data-r>${c.states.sub}</p>
      </div>
      <div class="demo-wrap">
        <div class="demo" role="group" aria-label="${esc(c.demoLabel)}">
          <div class="post-head" aria-hidden="true"><span class="avatar"></span><span class="lines"><i></i><i></i></span></div>
          <p class="post-text" lang="en">${c.demoText}</p>
          <div class="post-bar">
            ${c.bar.map((b) => `<span aria-hidden="true">${b}</span>`).join('\n            ')}
            <button class="tg tg-big call" id="demo-btn" type="button" data-s="send" data-labels="${attr(DEMO_LABELS)}" data-texts="${attr(c.demoSay)}"><span>Send to</span><i><img src="${asset}mark.png" alt="" width="24" height="15"></i></button>
          </div>
          <p class="demo-say" id="demo-say" aria-live="polite">${c.demoSay.send}</p>
        </div>
        <p class="demo-hint">${c.hint}</p>
      </div>
    </div>
    <div class="states">
      ${c.states.list.map(([s, label, name, text]) => `<div class="state" data-r>${chip(s, label, asset)}<p><b>${name}</b><br>${text}</p></div>`).join('\n      ')}
    </div>
    <p class="note" data-r>${c.states.note}</p>
  </div>
</section>

<section class="white" id="screens">
  <div class="wrap">
    <h2 data-r>${c.screens.h}</h2>
    <p class="sub" data-r>${c.screens.sub}</p>
    <div class="showcase" data-r>
      <div class="tabs" role="tablist" aria-orientation="vertical" aria-label="${esc(c.screens.list)}">
        ${tabs}
      </div>
      <div class="browser">
        <div class="bar"><i></i><i></i><i></i><span class="url">${c.screens.url}</span><span class="ext"><img src="${asset}mark.png" alt="" width="20" height="13"></span></div>
        <div class="page">
          <div class="skel" aria-hidden="true">
            <div><div class="head"><b></b><span><i></i><i></i></span></div><i></i><i></i><i></i></div>
            <div><div class="head"><b></b><span><i></i><i></i></span></div><i></i><i></i></div>
            <div><div class="head"><b></b><span><i></i><i></i></span></div><i></i><i></i><i></i></div>
          </div>
          <div class="pops">
          ${panes}
          </div>
        </div>
      </div>
    </div>
    <div class="wide">
      <div class="stack" data-r><h3>${c.screens.msgH}</h3><p class="sub" style="margin:0">${c.screens.msgP}</p></div>
      <div class="browser mini" data-r>
        <div class="bar"><i></i><i></i><i></i><span class="url">${c.screens.url}</span></div>
        <div class="page">${img('linkedin-messages.png', c.screens.msgAlt)}</div>
      </div>
    </div>
  </div>
</section>

<section class="band" id="support">
  <div class="wrap band-in" data-r>
    ${HEART}
    <div>
      <h2>${c.support.h}</h2>
      <p>${c.support.p}</p>
    </div>
    <a class="btn-dark" href="${SUPPORT}">${c.support.btn}</a>
  </div>
</section>

<section class="light" id="updates">
  <div class="wrap two">
    <div class="stack">
      <h2 data-r>${c.updates.h}</h2>
      <p data-r>${c.updates.p}</p>
    </div>
    <div class="updates">
      ${c.updates.items.map(([f, t]) => `<figure data-r><div class="frame">${img(f, t)}</div><figcaption>${t}</figcaption></figure>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="white" id="privacy">
  <div class="wrap">
    <h2 data-r>${c.privacy.h}</h2>
    <p class="sub" data-r>${c.privacy.sub}</p>
    <ul class="promises">
      ${c.privacy.list.map(([b, t]) => `<li data-r><b>${b}</b><span>${t}</span></li>`).join('\n      ')}
    </ul>
    <div class="table-wrap" role="region" aria-label="${esc(c.privacy.table)}" tabindex="0" data-r>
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
    <h2 data-r>${c.install.h}</h2>
    <p class="sub" data-r>${c.install.sub}</p>
    <ol class="steps">${steps}
    </ol>
    <div class="update-steps" data-r>
      <h3>${c.install.updH}</h3>
      <p style="margin-block-start:8px">${c.install.updP}</p>
      <ol class="mini">${c.install.updSteps.map((s) => `<li><span>${s}</span></li>`).join('')}</ol>
      <p style="margin-block-start:14px;font-size:16px">${c.install.updNote}</p>
    </div>
  </div>
</section>

<section class="white" id="faq">
  <div class="wrap">
    <h2 data-r>${c.faq.h}</h2>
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

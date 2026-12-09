# رفع الإضافة على Microsoft Edge Add-ons (Partner Center)

الدليل ده بيمشي معاك خطوة خطوة جوه Partner Center. كل حقل جنبه الملف اللي تنسخ منه. أسماء الحقول في Partner Center ممكن تتغير شوية بين وقت وآخر، فلو لقيت اسم مختلف شوية دوّر على أقرب واحد ليه.

> مهم: ما تكتبش باسورد حساب الاختبار في أي ملف أو في الريبو. تكتبه بنفسك في Partner Center بس.

## 0. قبل ما تبدأ (مرة واحدة)

1. **ادمج الـ PR** بتاع الإضافة (فيه سكريبت بناء نسخة المتجر وصفحة الخصوصية وملفات `store/edge/`). الأمر بيتعطيلك في رد الـ PR.
2. **فعّل GitHub Pages** عشان رابط سياسة الخصوصية يشتغل (دلوقتي بيدي 404). لازم تنفّذه بنفسك لأنه إعداد في الريبو:
   ```bash
   gh api -X POST repos/MahmoudMaher2/testing-community-extension/pages -f 'source[branch]=main' -f 'source[path]=/docs'
   ```
   أو من GitHub: Settings → Pages → Source: *Deploy from a branch* → Branch: `main` → Folder: `/docs` → Save. استنى دقيقة أو اتنين وبعدين افتح:
   `https://mahmoudmaher2.github.io/testing-community-extension/privacy.html`
   لازم يفتح قبل ما تبعت الإضافة للمراجعة.
3. **اعمل حساب اختبار عادي** (مش أدمن) على istqb.top بباسورد مش بتستخدمه في أي مكان تاني. هتكتبه في خطوة Properties.
4. **ابني ملف الإضافة** من جذر الريبو:
   ```bash
   scripts/package-store.sh
   ```
   الناتج: `dist/test-genius-extension-edge-v1.1.0.zip`. الملف ده فيه `manifest.json` في الجذر مباشرة (من غير فولدر بره)، وفيه اسم المتجر وبيطفّي زر التحديث من GitHub.
   - لما يبقى عندك رابط الإضافة في المتجر، ابني تاني بيه عشان رسالة "حدّث من المتجر" تفتح الصفحة الصح:
     ```bash
     EDGE_STORE_URL='https://microsoftedge.microsoft.com/addons/detail/...' scripts/package-store.sh
     ```

## 1. Create new extension

في Partner Center → **Edge** → **Overview** → **Create new extension**. ده الشاشة اللي إنت فيها دلوقتي.

## 2. Packages

| الحقل | تكتب/ترفع إيه |
| --- | --- |
| Upload your extension package | ارفع `dist/test-genius-extension-edge-v1.1.0.zip` |

استنى لحد ما يخلّص التحقق. لو ظهر خطأ في الـ manifest، ابعتلي نصه.

## 3. Availability

| الحقل | القيمة |
| --- | --- |
| Visibility | **Public** |
| Markets | كل الأسواق (أو اللي تحبها) |
| Publishing | **Publish as soon as certification completes** |

## 4. Properties

| الحقل | القيمة |
| --- | --- |
| Category | `store/edge/listing.en.md` → قسم Category (Productivity، أو Social لو أنسب) |
| Privacy policy URL | `https://mahmoudmaher2.github.io/testing-community-extension/privacy.html` |
| Website URL | `https://istqb.top` |
| Support contact details | `https://github.com/MahmoudMaher2/testing-community-extension/issues` أو إيميلك العام (راجع الإيميل في `listing.en.md` وغيّره لو عايز) |
| Does your extension access, collect, or transmit personal info / sensitive data? | **نعم**: بيرسل إيميل وباسورد تسجيل الدخول لـ istqb.top، وبيحفظ توكن محلي. الشرح كله في صفحة الخصوصية |
| Mature content | لا |
| Notes for certification | انسخ الكتلة من `store/edge/certification-notes.md`، واستبدل مكان الإيميل والباسورد بحساب الاختبار **بإيدك هنا** |

## 5. Store listings (لكل لغة)

ابدأ بالإنجليزي (en-US)، وبعدين اضغط **Add language** وأضف العربية.

| الحقل | من فين |
| --- | --- |
| Name | `Test Genius – Community Sender` (من نفس الملف: قسم Name) |
| Description | `store/edge/listing.en.md` (للإنجليزي) و`store/edge/listing.ar.md` (للعربي): الكتلة تحت Description |
| Extension logo (300×300) | `store/edge/images/store-logo-300x300.png` |
| Screenshots (1280×800، حتى 6) | `store/edge/images/screenshot-1-1280x800.png` … `screenshot-5-1280x800.png` |
| Small promotional tile (440×280) | `store/edge/images/promo-small-440x280.png` |
| Large promotional tile (1400×560) | `store/edge/images/promo-large-1400x560.png` |
| Search terms (حتى 7) | قسم Search terms في ملف اللغة، واحدة في كل خانة |
| YouTube video URL | سيبه فاضي |

الصور مشتركة بين اللغتين: ارفعها في كل لغة.

## 6. Submit

1. راجع كل التبويبات (فيه علامة صح جنب كل واحد).
2. اضغط **Publish** / **Submit**.
3. المراجعة بتاخد عادة من أيام لحد حوالي أسبوعين. هيجيلك إيميل بالنتيجة.

## بعد الموافقة

1. انسخ رابط الإضافة من المتجر.
2. ابني النسخة الجاية بالرابط (`EDGE_STORE_URL=... scripts/package-store.sh`).
3. غيّر باسورد حساب الاختبار أو احذفه.
4. ضيف زر "Get it from Microsoft Edge" في الـ README وصفحة الموقع (قول لي وأعملها).

## لو اتقفلت المراجعة (Rejected)

الإيميل بيقول السبب. أشهر أسباب الرفض: حساب الاختبار مش شغال، صفحة الخصوصية 404، أو وصف مش مطابق للسلوك. ابعتلي نص الرفض وأظبطه.

<p align="center">
  <img src="docs/images/banner.png" alt="إضافة Test Genius للينكدإن" width="100%">
</p>

<p align="center">
  <a href="https://github.com/MahmoudMaher2/testing-community-extension/releases/latest"><b>نزّل آخر إصدار</b></a>
  &nbsp;|&nbsp; <a href="README.md"><b>English</b></a>
</p>

<div dir="rtl">

# إضافة Test Genius للينكدإن

إضافة كروم لمختبري البرمجيات. لما تلاقي بوست مفيد عن التيستنج على لينكدإن، دوس **Send to Test Genius** تحته. البوست بيروح لطابور مراجعة مجتمع [istqb.top](https://istqb.top)، موقع مجاني للتدريب على ISTQB، ومش بينزل غير بعد الموافقة.

## المميزات

- زرار تحت البوستات في الفيد وفي صفحة البوست وفي نتايج البحث.
- الزرار بيوريك حالة البوست: لسه متبعتش، مستني، موجود، أو مرفوض.
- ممكن تبعت بلصق اللينك في نافذة الإضافة.
- مفتاح يخفي الزرار، ووقتها الإضافة لا بتقرا ولا بتغيّر صفحة لينكدإن.

## التثبيت

الإضافة لسه مش على Chrome Web Store، فبتحمّلها بنفسك على جوجل كروم على الكمبيوتر.

### ١. نزّل وفك الضغط

من [آخر إصدار](https://github.com/MahmoudMaher2/testing-community-extension/releases/latest) نزّل ملف <bdi>test-genius-extension-vX.Y.Z.zip</bdi> (مش Source code) وفك ضغطه. هيطلعلك فولدر اسمه <bdi>test-genius-extension</bdi>. سيبه في مكان ثابت؛ كروم بيشغّل الإضافة منه.

### ٢. افتح صفحة الإضافات وفعّل Developer mode

اكتب `chrome://extensions` في شريط العنوان، وشغّل **Developer mode** فوق على اليمين.

<img src="docs/images/step-2-developer-mode.png" alt="مفتاح Developer mode" width="720">

### ٣. دوس Load unpacked

<img src="docs/images/step-3-load-unpacked.png" alt="زرار Load unpacked" width="720">

اختار فولدر <bdi>test-genius-extension</bdi> اللي فيه <bdi>manifest.json</bdi> مباشرة.

<img src="docs/images/step-3-pick-folder.png" alt="رسمة لاختيار الفولدر" width="620">

كده الإضافة ظهرت في القايمة.

<img src="docs/images/step-4-loaded.png" alt="الإضافة بعد التحميل" width="720">

### ٤. ثبّتها في الشريط

دوس أيقونة البازل، وبعدين الدبوس جنب Test Genius.

<img src="docs/images/step-5-pin.png" alt="رسمة لتثبيت الإضافة" width="620">

### التحديث

نزّل الملف الجديد، استبدل محتوى نفس الفولدر، ودوس سهم الـ reload على كارت الإضافة. الإضافة مش بتتحدث لوحدها.

## تسجيل الدخول

دوس أيقونة TG وادخل بإيميل وباسورد حسابك على Test Genius. لو كان عندك تبويب لينكدإن مفتوح من قبل التثبيت، اعمله refresh.

| قبل الدخول | بيانات غلط | بعد الدخول |
| :---: | :---: | :---: |
| <img src="docs/images/popup-signed-out.png" alt="شاشة الدخول" width="240"> | <img src="docs/images/popup-wrong-password.png" alt="خطأ في الدخول" width="240"> | <img src="docs/images/popup-signed-in.png" alt="بعد الدخول" width="240"> |

هتفضل مسجّل لحد ما تدوس **تسجيل خروج**، أو تمسح الإضافة، أو تغيّر الباسورد، أو الجلسة تتلغي من [البروفايل](https://istqb.top/profile) أو من الأدمن.

## الاستخدام

### من الزرار على البوست

دوس **Send to**، ورسالة فوق الصفحة هتقولك حصل إيه.

> الصور دي بمحتوى تجريبي، مش بوستات حقيقية.

<img src="docs/images/linkedin-button-states.png" alt="حالات الزرار" width="720">

في أغلب صفحات لينكدإن لينك البوست مش بيتعرف غير لما تدوس، فالزرار بيبدأ **Send to** حتى لو البوست اتبعت قبل كده، ولما تدوس هنقولك.

علشان تجيب اللينك، الإضافة بتفتح قايمة <bdi>⋯</bdi> بتاعة البوست وتقفلها. وفي صفحة البحث بتدوس **Copy link to post**، وده **بيستبدل اللي في الكليببورد**.

<img src="docs/images/linkedin-messages.png" alt="الرسائل اللي بتظهر على الصفحة" width="480">

### من نافذة الإضافة

انسخ لينك البوست (<bdi>⋯ ← Copy link to post</bdi>)، الصقه ودوس **ابعت**.

| اتبعت | موجود | مستني |
| :---: | :---: | :---: |
| <img src="docs/images/popup-sent.png" alt="اتبعت" width="240"> | <img src="docs/images/popup-exists.png" alt="موجود" width="240"> | <img src="docs/images/popup-pending.png" alt="مستني" width="240"> |

| منسوخ | ما وصلش | قواعد الإرسال |
| :---: | :---: | :---: |
| <img src="docs/images/popup-rejected.png" alt="منسوخ" width="240"> | <img src="docs/images/popup-error.png" alt="خطأ" width="240"> | <img src="docs/images/popup-rules.png" alt="القواعد" width="240"> |

### إخفاء الزرار

اقفل مفتاح **الزرار على لينكدإن**.

<img src="docs/images/popup-button-off.png" alt="الزرار مقفول" width="240">

## الخصوصية

الإضافة بتكلم <bdi>istqb.top</bdi>، وصلاحياتها: التخزين، و<bdi>www.linkedin.com</bdi>، و<bdi>istqb.top</bdi> بس.

| إمتى | إيه اللي بيتبعت |
| --- | --- |
| وقت الدخول | الإيميل والباسورد واسم الجهاز (زي Chrome on macOS) |
| لما تدوس الزرار على بوست | اللينك، واللي ظاهر من البوست: النص، اسم الكاتب ووظيفته ولينك بروفايله وصورته، لينكات الصور، التاريخ |
| لما تلصق لينك في النافذة | اللينك بس |
| صفحة فيها بوست لينكه موجود في الصفحة نفسها، وأنت مسجّل والزرار شغال | اللينك ده، علشان نعرف لو موجود عندنا |
| لما تمسح الإضافة | مفتاح عشوائي بيلغي التوكن |

للحساب العادي الموقع **بيخزن اللينك بس**. للحسابات اللي ليها صلاحية نشر بوستات المجتمع، المحتوى كمان بيتخزن للمراجعة.

**على جهازك:** التوكن، اسمك ولينك صورتك، مفتاح الإلغاء، صلاحية حسابك، ووضع مفتاح الزرار. **الباسورد مش بيتخزن أبداً.** التوكن بيشتغل لأفعال الإضافة بس.

**مفيش scraping:** الإضافة مش بتلف على صفحات ولا بتجمع بوستات لوحدها، ومحتوى البوست بيتبعت لما أنت تدوس بس.

لازم تكون مسجّل عشان تبعت. لو مش مسجّل، الزرار مش بيظهر على بوستات لينكدإن ومفتاحه مش بيظهر في الإضافة، وبيرجعوا أول ما تسجّل دخول. ولو صورة حسابك من جوجل، الإضافة بتحمّلها من جوجل.

## حل المشاكل

| المشكلة | الحل |
| --- | --- |
| Manifest file is missing | اخترت فولدر غلط؛ اختار اللي فيه <bdi>manifest.json</bdi> مباشرة |
| مفيش زرار على لينكدإن | اعمل refresh، واتأكد إن المفتاح شغال وإنك على <bdi>www.linkedin.com</bdi> |
| الزرار اختفى بعد تغيير في لينكدإن | ابعت بلصق اللينك و[افتح issue](https://github.com/MahmoudMaher2/testing-community-extension/issues) |
| مقدرناش نجيب الرابط | <bdi>⋯ ← Copy link to post</bdi> والصقه في النافذة |
| خرجت من الحساب | ادخل تاني |
| محاولات كتير | استنى دقيقة |
| الإضافة اختفت من كروم | الفولدر اتنقل أو اتمسح؛ فك الضغط وحمّلها تاني |

## أسئلة شائعة

**مجانية؟** أيوه.

**البوست بينزل على طول؟** لأ، لازم مراجعة وموافقة.

**سجلت بجوجل، أنهي باسورد؟** اللي الموقع طلب منك تعمله وقت التسجيل.

**ليه كروم بيحذرني من Developer mode؟** كروم بيعمل كده مع أي إضافة من برّه المتجر.

**تابعة للينكدإن؟** لأ، ملهاش أي علاقة رسمية بلينكدإن.

## المساهمة

المشاكل والاقتراحات في [Issues](https://github.com/MahmoudMaher2/testing-community-extension/issues). أي تعديل في الكود بيكون بـ pull request ومحتاج موافقة صاحب المشروع. التفاصيل في [CONTRIBUTING.md](CONTRIBUTING.md).

## الرخصة

كل الحقوق محفوظة © 2026 Mahmoud Maher. تقدر تقرا الكود وتسطّب الإضافة، من غير إعادة توزيع. شوف [LICENSE](LICENSE).

</div>

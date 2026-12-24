<div align="center">

<img src="icons/icon-192.png" width="96" alt="Study Space logo">

# مساحتي الدراسية · Study Space

**الجدول، المواد، المهام، الامتحانات، والمساعد الذكي، كلها بمكان واحد**
<br><sub>طالب هندسة حاسوب · الجامعة الهاشمية · الأردن</sub>

<br>

[![Open the app](https://img.shields.io/badge/Open_the_app-m08ij.github.io-8b5cf6?style=for-the-badge&logo=googlechrome&logoColor=white)](https://m08ij.github.io/my-study-space/)
[![Live demo](https://img.shields.io/badge/Live_demo-sample_data-22c3ee?style=for-the-badge&logo=rocket&logoColor=white)](https://m08ij.github.io/my-study-space/?demo=1)
[![Watch video](https://img.shields.io/badge/Watch-1_min_video-f43f5e?style=for-the-badge&logo=youtube&logoColor=white)](https://m08ij.github.io/my-study-space/docs/media/study-space-promo.mp4)

[![Test & Deploy](https://github.com/m08ij/my-study-space/actions/workflows/deploy.yml/badge.svg)](https://github.com/m08ij/my-study-space/actions/workflows/deploy.yml)
![Vanilla JS](https://img.shields.io/badge/Vanilla-JS-f7df1e?logo=javascript&logoColor=000)
![PWA](https://img.shields.io/badge/PWA-offline--first-5a0fc8?logo=pwa&logoColor=white)
![AI backend](https://img.shields.io/badge/AI_backend-Supabase_Edge_Functions-3ecf8e?logo=supabase&logoColor=fff)
![Android](https://img.shields.io/badge/Android-APK_+_widgets-3ddc84?logo=android&logoColor=fff)
![Windows](https://img.shields.io/badge/Windows-1_MB_EXE-0078d4?logo=windows&logoColor=fff)

<br>

<a href="https://m08ij.github.io/my-study-space/docs/media/study-space-promo.mp4"><img src="docs/media/preview.gif" width="720" alt="Study Space preview: click to watch the full video"></a>
<br><sub>▶ اضغط على الصورة لتشوف الفيديو كامل (دقيقة، مع صوت)</sub>

</div>

> [!TIP]
> بدك تشوفه مليان؟ افتح [**النسخة التجريبية**](https://m08ij.github.io/my-study-space/?demo=1): طالب وهمي بمواد وجدول ومهام، وما في إشي بينرفع لقاعدة البيانات.

---

## ✨ شو فيه

<table>
<tr>
<td width="50%" valign="top">

### 📅 اليوم والجدول
المحاضرة الجاية، جدول أسبوعي بكشف التعارضات، واستيراد الجدول **من صورة**.

</td>
<td width="50%" valign="top">

### 📝 مهام وامتحانات
إضافة سريعة بنص طبيعي («واجب برمجة بكرة»)، عدّاد للامتحانات، واستيراد الامتحانات والعلامات من صورة.

</td>
</tr>
<tr>
<td valign="top">

### 🎓 المواد والخطة
خطة شجرية بالمتطلبات، GPA، الحضور، العلامات، وورقة لكل مادة.

</td>
<td valign="top">

### ✦ مساعد دراسي ذكي
بيجاوب من بياناتك الحقيقية وبيقترح إجراءات (إضافة مهمة/امتحان…) بعد موافقتك.

</td>
</tr>
<tr>
<td valign="top">

### 🗺️ خريطة الجامعة 3D
مباني مرفوعة بألوان الكليات، «وين أروح؟» لمحاضرتك الجاية، ومسار اليوم.

</td>
<td valign="top">

### ⏱️ التركيز
مؤقت تركيز، خطة اليوم، وسلسلة أيام.

</td>
</tr>
<tr>
<td valign="top">

### ☁️ مزامنة اختيارية
برمز (Supabase)، والأساس محلي ويشتغل بدون إنترنت.

</td>
<td valign="top">

### 📱💻 تطبيقات
PWA قابل للتثبيت، تطبيق أندرويد بخمس ودجتات، وتطبيق ويندوز بملف واحد (تذكيرات جنب الساعة وعدّاد تركيز فوق البرامج).

</td>
</tr>
</table>

---

## 🧩 خادم الذكاء الاصطناعي

الموقع ستاتيك على GitHub Pages وما فيه أي مفتاح. طلبات المساعد وقراءة الصور بتروح لـ **Supabase Edge Function** وحدة ([`supabase/functions/ai/index.ts`](supabase/functions/ai/index.ts))، وهي اللي بتحمل المفاتيح وبتختار مزوّد شغّال.

```mermaid
flowchart LR
  U["🧑‍🎓 الموقع"] -- "POST /ai/assistant<br/>{question, history, context}" --> F
  U -- "POST /ai/gemini<br/>{model, request + صورة}" --> F
  F["Supabase Edge Function · ai"] --> P{"أول مزوّد بيرد"}
  P --> GQ[("Groq")]
  P --> GM[("Google Gemini")]
  P --> OR[("OpenRouter · مجاني")]
```

| المسار | بيستقبل | بيرجّع | وين بالموقع |
|---|---|---|---|
| `POST /ai/assistant` | `{ question, history[], context }` | `{ answer }` (Markdown + `<actions>[…]</actions>` اختياري) | زر ✦ «المساعد»: [`assistant.js`](js/assistant.js) |
| `POST /ai/gemini` | `{ model, request }` (طلب `generateContent`) | رد بشكل Gemini | استيراد الجدول/الامتحانات/العلامات من صورة: [`ocr-import.js`](js/ocr-import.js) |

- المفاتيح **Secrets بـSupabase فقط**، مش بالكود ولا بالمتصفح.
- لو مزوّد مضغوط (429/503) بيجرّب اللي بعده لحاله، والنماذج بتنكتشف من الخدمات نفسها فما بيتعطّل لما ينشال نموذج قديم.
- بيقبل الطلبات من `https://m08ij.github.io` (وlocalhost للتطوير)، وبحدود حجم: سؤال ≤800 حرف، آخر 8 رسائل، سياق ≤14KB، صورة ≤9MB.
- الموقع بيطلب موافقة الطالب مرة وحدة قبل ما يبعت بياناته أو صورته.

النسخة الأولى كانت workflow على **n8n Cloud** بنفس المسارات. الـworkflow لسا موجود بـ[`n8n/workflow.json`](n8n/workflow.json) ([صورة](docs/n8n-workflow.png))، و[`tools/n8n-mock.js`](tools/n8n-mock.js) بيشغّل نفس كوده محلياً للتطوير.

---

## 🚀 CI/CD — GitHub Actions

كل `push` على `main` ← [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. **Tests** — مجموعة الاختبارات السريعة (jsdom، ~500 فحص).
2. **Build** — [`tools/build-site.js`](tools/build-site.js): بينسخ ملفات التشغيل وبيجمّعها ويصغّرها (`app.bundle.js` + `app.bundle.css`).
3. **Deploy** — GitHub Pages.

وفي [`supabase-keepalive.yml`](.github/workflows/supabase-keepalive.yml): طلب قراءة وهمي مرة باليوم عشان مشروع Supabase المجاني ما يوقف.

---

## 🛠️ التشغيل محلياً

```bash
git clone https://github.com/m08ij/my-study-space.git && cd my-study-space
node tools/compare-server.js . 8773          # http://127.0.0.1:8773  (و /__seed = بيانات طالب تجريبي)
node tools/n8n-mock.js 8791                  # خادم ذكاء مُحاكى
# بالـConsole: localStorage.setItem('ss_n8n_base','http://127.0.0.1:8791/webhook')
```

```bash
cd tests && npm ci && node run-all.js quick   # الاختبارات
cd tools && npm ci && node build-site.js       # نسخة النشر بـ _site/
```

---

## 📁 البنية

```text
├── index.html · sw.js · manifest.json   الصفحة + Service Worker (لازم بالجذر) + PWA
├── js/                 السكربتات (Vanilla JS بأسلوب ES5، IIFE + window.X) — ترتيب التحميل بـindex.html
│   ├── core.js · data.js · supabase.js …   الأساس، قاعدة المواد، المزامنة
│   ├── focus.js                             الواجهة (الشاشات والتنقل)
│   ├── n8n.js · assistant.js                عميل خادم الذكاء والمساعد
│   └── ocr-import.js · gemini-lab.js …      قراءة الصور، الخريطة، الميزات
├── css/                التنسيقات بالترتيب 01 … 16
├── fonts/ · icons/     خط Tajawal (OFL) والأيقونات
├── apk/                تطبيق أندرويد + version.json للتحديث من داخله
├── win/                تطبيق ويندوز + version.json
├── n8n/workflow.json   النسخة الأولى من الخادم (n8n)
├── supabase/           SQL للمزامنة (RLS + دوال RPC) + functions/ai خادم الذكاء
├── tests/              اختبارات jsdom (+ Supabase وهمي) — node run-all.js quick
├── tools/              البناء والنشر وأدوات الفحص (شوف tools/README.md)
├── docs/               صورة الـworkflow وفيديو العرض
└── .github/workflows/  Test & Deploy + Supabase keep-alive
```

**التقنيات:** HTML5 · CSS3 · Vanilla JavaScript · PWA / Service Worker · LocalStorage + IndexedDB · Supabase (قاعدة بيانات + Edge Functions) · Google Gemini · Groq · OpenRouter · GitHub Actions + Pages · Capacitor (Android)

---

<details>
<summary><b>English summary</b></summary>

**Study Space** is a personal university-life web app I built for myself (Computer Engineering, The Hashemite University, Jordan). It is an offline-first vanilla-JS PWA hosted on GitHub Pages.

**AI backend.** The static site holds no API keys. One Supabase Edge Function ([`supabase/functions/ai`](supabase/functions/ai/index.ts)) serves both the study assistant (`/ai/assistant`) and photo reading for timetables, exams and grades (`/ai/gemini`). It falls back across Groq, Google Gemini and OpenRouter free models, and discovers the available models at runtime. Keys are Supabase secrets and requests are limited to the site's origin. The first version ran on n8n Cloud; its workflow is kept in [`n8n/workflow.json`](n8n/workflow.json).

**Apps.** Installable PWA, a Capacitor Android app with five native home-screen widgets, and a 1 MB single-file Windows app (WebView2) with tray reminders and an always-on-top focus timer.

**CI/CD.** Every push to `main` runs the jsdom test suite, builds a minified bundle and deploys to GitHub Pages via GitHub Actions.

</details>

---

<div align="center">

<br>

**جرّبه هلّق 👇**

[![Live demo](https://img.shields.io/badge/Try_the_live_demo-sample_data-8b5cf6?style=for-the-badge&logo=rocket&logoColor=white)](https://m08ij.github.io/my-study-space/?demo=1)

<sub>مشروعي الخاص · بنيته بـ 💜 عشان يرتّب دراستي ويساعدني بمستقبلي</sub>

</div>

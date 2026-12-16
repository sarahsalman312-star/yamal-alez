# مبادرة «يا مال العز» — الثانوية الثامنة بالرياض

## هيكل المجلد
- `public/index.html`  الموقع
- `public/video.mp4`   فيديو الإهداء (مضاف)
- `public/music.mp3`   الموسيقى (ضعيها هنا إن أردتِ تشغيلها)
- `netlify/functions/messages.mjs`  دالة حفظ الرسائل (Netlify Blobs)
- `netlify.toml`  إعدادات النشر والمسارات

## النشر (عبر Netlify CLI)
1. `npm install`
2. `npx netlify-cli login`
3. `npx netlify-cli deploy --prod`   (اتركي مجلد النشر كما هو)

مهم: السحب والإفلات في موقع Netlify لا يشغّل الدوال. إن نشرتِ هكذا سيعمل الموقع
بوضع احتياطي يحفظ الرسائل على الجهاز نفسه فقط، ولن تصل رسائل الزائرات لبعضهن.

## الاختبار
افتحي `رابطك/api/messages` فإذا ظهر `{"total":0,"messages":[]}` فالدالة وقاعدة البيانات تعملان.
لحذف رسالة: Netlify ← موقعك ← Blobs ← wafaa-messages.

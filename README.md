# שנת בדק: אפליקציה עצמאית

קובץ HTML אחד, בלי שלב בנייה, עם Firebase (Auth, Firestore, Storage) ופריסה ב-GitHub Pages.

## מה יש בפנים
- `index.html`: האפליקציה. בראש הקובץ: `FIREBASE_CONFIG` ו-`VERSION` (מתחיל ב-1.000).
- `manifest.webmanifest`, `sw.js` וקבצי `icon-*.png`: התקנה באנדרואיד. בכל שינוי של `VERSION` לעדכן גם את `CACHE` ב-`sw.js`.
- `firestore.rules`: חוקי הגישה לנתונים.
- `storage.rules`: חוקי הגישה לתמונות ולהקלטות.

## כניסה והרשאות
- כניסה עם Google, או עם קישור שנשלח למייל.
- המנהל הראשי מוגדר רק בשני קבצי ה-rules (בפונקציה `isMainOwner`), כדי שהמייל לא יופיע בקובץ הציבורי. הוא לא צריך הזמנה.
- כל השאר נכנסים רק אחרי שמנהל הוסיף את המייל שלהם במסך "החשבון שלי":
  - **מנהל**: הכל, כולל ניהול משתמשים.
  - **עורך**: מוסיף, עורך, מסמן כתוקן ומוחק תקלות.
  - **צופה**: רואה בלבד.
  - **לפי דירה**: לכל דירה ולבניין בנפרד: עורך, צופה או ללא גישה. מקום ללא גישה לא מוצג ולא נקרא מהשרת. דורש את גרסת ה-rules שמכירה את `custom`.
- ההרשאות נאכפות בשרת דרך ה-rules, לא רק בממשק.

## נתונים
- `members/{email}`: `{role, addedBy, addedAt}`, וב-`role: custom` גם `edit:[...]` ו-`view:[...]` עם מספרי המקומות
- מקום 1 הוא "בניין" (אין דירה 1), ודירות 2 עד 10 לפי המספר.
- `apts/{1..10}`: `{name, areas:[...], resps:[...]}`. `areas` קיים רק אחרי שערכו את רשימת האזורים של הדירה
- `defects/{id}`: `{apt, text, loc, resp, photos:[{p,u}], audio:{p,u,t}|null, createdAt, createdBy, updatedAt, updatedBy, done, fixedOn, fixedBy, fixNote}`
- קבצים ב-Storage תחת `media/`. תמונות מוקטנות ל-1600 פיקסלים JPEG לפני העלאה.
- סרטונים נשמרים גם הם במערך `photos`, ומזוהים לפי סיומת הקובץ (mp4, webm, mov ועוד). צילום באפליקציה: עד 2 דקות ב-720p. סרטון מהגלריה מוקטן בטלפון ל-720p לפני ההעלאה (ספריית Mediabunny, נטענת מ-jsDelivr רק כשצריך). אם אי אפשר להקטין אותו, המקור עולה עד 100 מגה. חוקי ה-Storage צריכים לאפשר `video/*` בגודל הזה.
- "באחריות" (`resp`): הרשימה של כל מקום היא `resps`. אם אין, ברירת המחדל (`RESPS`) ועוד כל שם שמופיע בתקלות. בעריכת הרשימה אפשר לשמור לכל המקומות יחד.
- רשימת האזורים בכל דירה: `areas` של הדירה. אם אין, רשימת ברירת המחדל (`LOCS`) ועוד האזורים שמופיעים בתקלות של אותה דירה.

## הקמה
1. **פרויקט Firebase**: פרויקט קיים (למשל זה של Soundcheck) או חדש. ב-Storage, פרויקט חדש צריך תוכנית Blaze (תשלום לפי שימוש, עם מכסה חינמית).
2. **Authentication > Sign-in method**: להפעיל Google, ו-Email/Password עם האפשרות Email link (passwordless sign-in).
3. **Authentication > Settings > Authorized domains**: להוסיף את `<username>.github.io`.
4. **Firestore** ו-**Storage**: ליצור אם עוד לא קיימים, ולהדביק את קבצי ה-rules. ב-Storage המסוף יבקש אישור לקרוא מ-Firestore: לאשר.
5. **Project settings > Your apps**: להוסיף Web app ולהעתיק את ה-config ל-`FIREBASE_CONFIG`.
6. **GitHub**: ריפו (למשל `shnat-bedek`), להעלות את כל הקבצים חוץ מקבצי ה-rules, ולהפעיל Pages מה-branch הראשי.

מפתח ה-API של Firebase בקובץ ציבורי זה תקין: האבטחה היא ב-rules.

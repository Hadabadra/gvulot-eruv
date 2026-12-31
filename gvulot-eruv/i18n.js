// תרגום ממשק לאנגלית + בחירת שפה: לפי אוצריא (ברירת מחדל) / עברית / English.
// עובד בהחלפת טקסט מדויק אחרי כל ציור (MutationObserver), בלי לגעת בלוגיקה של app.js.
// תוכן (שכונות, אחראים, חוברות, הסברים ארוכים, שמות ערים במקור) נשאר בעברית.
//
// כללי הבחירה (כמו בכל התוספים):
//   'auto' — ברירת מחדל: לפי שפת אפליקציית אוצריא (plugin.boot, אחר כך app.getLocale).
//   'he' / 'en' — בחירה ידנית.
// אין location.reload() בזיהוי או בהחלה: זה מה שיצר לולאת רענון אינסופית במקוואות.
// מעבר לאנגלית חל במקום. חזרה לעברית מחליפה טקסט שאי אפשר להחזיר, ולכן עוברת
// רענון אחד — עם דגל ב-sessionStorage ובלבד שהדף מתורגם כרגע, כדי שלא יחזור.
(function () {
  'use strict';
  const KEY = 'eruv-lang';
  const RELOAD_FLAG = 'eruv-lang-reloading';
  const CHOICES = ['auto', 'he', 'en'];
  const W = Object.assign({}, (window.MapUI && window.MapUI.EN) || {}, {
    // ── בחירת שפה ──
    'שפת ממשק': 'Interface language', 'לפי אוצריא (ברירת מחדל)': 'Follow Otzaria (default)',
    'בחירת שפת ממשק': 'Choose interface language', 'English': 'English',
    // ── מסגרת וכפתורים ──
    'גבולות עירוב': 'Eruv Borders', 'טהרת כהנים': 'Taharat Kohanim', 'כל הארץ': 'All Israel', 'ישראל': 'Israel', 'חו"ל': 'Abroad', 'בתי חולים': 'Hospitals',
    'ערים': 'Cities', 'ארצות': 'Countries', 'חיפוש': 'Search', 'כל הערים': 'All cities', 'המיקום שלי': 'My location',
    'אודות': 'About', 'מיקום': 'Location', 'הדפסה': 'Print', 'הלכות': 'Halacha', 'מידע הלכתי': 'Halachic info',
    'ניווט ראשי': 'Main navigation', 'תחום שבת וחוברות': 'Techum & booklets',
    'סגירה': 'Close', 'הגדלה': 'Zoom in', 'הקטנה': 'Zoom out', 'התאמה למסך': 'Fit', 'סיבוב': 'Rotate', 'ייצוא': 'Export',
    'אחראים': 'Contacts', 'העמוד הבא': 'Next page', 'העמוד הקודם': 'Previous page', 'מספר עמוד': 'Page number',
    'אודות גבולות עירוב': 'About Eruv Borders', 'אודות התוסף': 'About', 'הדפסה / שמירה כ-PDF': 'Print / save as PDF',
    'שמירה כתמונה JPG': 'Save as JPG', 'שמירה כתמונה PNG': 'Save as PNG', 'שליחה': 'Send', 'שליחת תגובה': 'Send feedback',
    'עיר, שכונה, רחוב או שם האחראי': 'City, neighborhood, street or contact name',
    'כל הערים — דף הבית': 'All cities', 'אודות ומקור הנתונים': 'About and data source', 'מידע הלכתי ומקורות': 'Halachic info and sources',
    'תחום שבת, חוברות וספרייה': 'Techum, booklets and library', 'המיקום שלי — פתיחת העיר הקרובה': 'My location — open the nearest city',
    'ייצוא: תמונה או הדפסה': 'Export: image or print', 'אחראים במפה זו': 'Contacts for this map',
    'המפות להתמצאות בלבד. עירוב יכול להיפסל בכל שבוע, ולכן לפני שבת יש לוודא מול האחראי המקומי.':
      'Maps are for orientation only. An eruv can become invalid any week — before Shabbat, confirm with the local contact.',
    'מוקד העירוב · 054-8483320': 'Eruv Hotline · 054-8483320', 'מוקד העירוב': 'Eruv Hotline (hiruv.com)',
    'גלגלת או צביטה להגדלה · גרירה להזזה · לחיצה כפולה להגדלה מהירה': 'Scroll or pinch to zoom · drag to pan · double-click to zoom',
    'הגדלה (+)': 'Zoom in (+)', 'הקטנה (-)': 'Zoom out (-)', 'התאמה למסך (0)': 'Fit (0)', 'סיבוב (R)': 'Rotate (R)',
    'העמוד הבא (PageDown)': 'Next page (PageDown)', 'העמוד הקודם (PageUp)': 'Previous page (PageUp)', 'סגירה (Esc)': 'Close (Esc)',
    'החוברת כולה — PDF': 'Whole booklet — PDF', 'החוברת כולה — ZIP (תמונות)': 'Whole booklet — ZIP (images)', 'החלק הזה בלבד — PDF': 'This part only — PDF',
    // ── כותרות מקטעים ──
    'אחראים לפי שכונה': 'Contacts by neighborhood', 'ארגונים': 'Organizations', 'חוברות': 'Booklets', 'מפות': 'Maps',
    'נצפו לאחרונה': 'Recently viewed', 'ספריית העירובין': 'Eruv library', 'ספריית העירובין של המוקד': "The hotline's eruv library",
    'עירוב בתוך המתחם': 'Eruv on the campus', 'עירובין בחו"ל': 'Eruvin abroad', 'רב בית החולים ושירותי הדת': 'Hospital rabbi and religious services',
    'תחום שבת': 'Techum Shabbat', 'תחום שבת ועירוב תחומין': 'Techum Shabbat and eruv techumin', 'תחום שבת לפי עיר': 'Techum by city',
    'בתי חולים נוספים — עמודי שירותי הדת הרשמיים': 'More hospitals — official religious-services pages',
    'בתי חולים בשבת': 'Hospitals on Shabbat', 'בתי חולים בחו"ל': 'Hospitals abroad', 'גבולות העירובים השכונתיים': 'Neighborhood eruv borders',
    'בתכנון': 'Planned', 'יומן שינויים': 'Changelog', 'מידע לשבת': 'Shabbat info',
    'אתר': 'Website', 'אתר הארגון': 'Organization website', 'הוספת מפה משלי': 'Add my own map', 'רב בית החולים': 'Hospital rabbi',
    'עוזר הרב': "Rabbi's assistant", 'לא פורסם טלפון ישיר': 'No direct phone published', 'אחראים בלבד': 'Contacts only',
    'רשימת אחראים': 'Contacts', 'מפה כללית': 'General map', 'כל החוברת': 'Whole booklet', 'מקור:': 'Source:',
    'עברית': 'Hebrew', 'מפה': 'Map', 'רשימה': 'List', 'במפה': 'On the map', 'יצירת קשר עם המוקד': 'Contact the Eruv Hotline', 'לאתר המוקד': 'Hotline website',
    'Evanston (בבנייה, צפי 2028)': 'Evanston (under construction, due 2028)', 'מפות העירובין של שיקגו (cRc)': 'Chicago eruv maps (cRc)',
    'Chicago Mitzvah Campaign — ליווי רבני בבתי החולים': 'Chicago Mitzvah Campaign — rabbinic hospital support', 'קו סטטוס עירוב סקוקי (cRc)': 'Skokie eruv status line (cRc)',
    'ליווי רבני וחדרי אירוח לשבת בבתי החולים באזור שיקגו': 'Rabbinic support and Shabbat hospitality rooms in Chicago-area hospitals',
    'רשימת העירובין באזור שיקגו וקווי הסטטוס': 'Chicago-area eruvin and status lines', 'עירובין בחו"ל — מידע': 'Eruvin abroad',
    'סינון: עיר או מדינה, בעברית או באנגלית': 'Filter: city or state', 'עלון Chicago Mitzvah Campaign': 'Chicago Mitzvah Campaign brochure',
    // ── תצוגה כללית ──
    'תצוגה': 'View', 'דף הבית': 'Home page', 'בקרוב': 'Soon', 'במועדפים': 'In favorites', 'הוספה למועדפים': 'Add to favorites', 'הוסר מהמועדפים': 'Removed from favorites',
    'הסבר על המפה המשותפת': 'About the shared map', 'הקוד של המפה': 'Map code', 'שכונות': 'Neighborhoods', 'שכונות עם אחראי': 'Neighborhoods with a contact',
    'ערי עירוב': 'Eruv cities', 'עירובים ·': 'Eruvin ·', 'עירובין': 'Eruvin', 'ערים קרובות': 'Nearby cities', 'עמודים': 'Pages', 'עמוד': 'Page',
    'שם האחראי לא צוין': 'Contact name not given', 'שם לא צוין': 'Name not given', 'אחראי': 'Contact',
    'אפשרויות עתידיות מסומנות': 'Planned options are marked', 'המפה במסך מלא מתחת לסרגל העליון': 'The map fills the screen below the top bar',
    'שני עמודים זה לצד זה': 'Two pages side by side', 'שני עמודים': 'Two pages', 'גלילה': 'Scroll', 'גלילה רציפה': 'Continuous scroll', 'גלרית תמונות': 'Image gallery',
    'צפייה בחוברת': 'View booklet', 'פתיחת המפה': 'Open the map', 'פתיחת העיר': 'Open the city', 'הצגה בלשונית המפה': 'Show in the map tab',
    'השכונה מסומנת במפה הכללית של העיר': 'The neighborhood is marked on the general map of the city',
    'תיבת סינון בתוך דף הארץ': 'Filter box inside the country page',
    'התכנון והמשימות הפתוחות בתוך התוסף': 'The plan and open tasks are in the plugin',
    'המדריך לכהנים המעודכן': 'The updated kohanim guide', 'התאחדות טהרת הכהנים': 'Union for Taharat HaKohanim',
    'עירוב כהלכה': 'Eruv KeHalacha', 'אתרים שומרי שבת': 'Shabbat-observant websites', 'קו סטטוס העירוב': 'Eruv status line',
    'בית חולים': 'Hospital', 'רב': 'Rabbi', 'ראש שירותי הדת': 'Head of religious services', 'ראש הקשר הדתי': 'Religious liaison',
    'רב המרכז הרפואי': 'Rabbi of the medical center', 'רב המרכזים הרפואיים': 'Rabbi of the medical centers',
    'רב בית החולים ומשגיח הכשרות': 'Hospital rabbi and kashrut supervisor', 'עלון': 'Bulletin',
    'קו מידע לשירותי דת (בכל שעה)': 'Religious services information line (any hour)', 'קו מידע על אתרים שומרי שבת (לא עניין של עירוב — לנוחות)': 'Shabbat websites information line (not an eruv matter — for convenience)',
    'המועצה הדתית — עירוב': 'Religious council — eruv', 'המועצה הדתית — שבת ועירובין': 'Religious council — Shabbat and eruvin',
    'המועצה הדתית — מחלקת עירוב ושבת': 'Religious council — eruv and Shabbat department', 'המועצה הדתית — מחלקת שבת ועירובין': 'Religious council — Shabbat and eruvin department',
    'העירייה — המחלקה לשירותי דת': 'Municipality — religious services department', 'המחלקה לשירותי דת (אפשר להשאיר הודעה)': 'Religious services department (you can leave a message)',
    'בירורים על העירוב הפנימי': 'Questions about the inner eruv', 'אתר עזר מציון': 'Ezer Mizion website', 'אתר עירוב כהלכה (eruv.org.il)': 'Eruv KeHalacha website (eruv.org.il)',
    'בתי חולים: עירוב במתחם ותחום שבת, עזר מציון': 'Hospitals: eruv on campus and techum Shabbat, Ezer Mizion',
    // ── הודעות ──
    'אוצריא במצב מנותק: קישורים חיצוניים כבויים': 'Otzaria is in offline mode: external links are off',
    'אורז את הקובץ…': 'Packing the file…', 'אין הרשאה לבחירת קובץ': 'No permission to choose a file', 'אין עדיין מפה לעיר זו, אך יש אחראים מקומיים': 'No map for this city yet, but there are local contacts',
    'אין עירוב במאגר בקרבת המיקום': 'No eruv in the database near this location', 'אינו מותקן — דף החנות': 'is not installed — store page',
    'בכניסה הבאה יוצג מסך הבחירה': 'The choice screen will show on the next start', 'ההדפסה לא זמינה בגרסת אוצריא הזו': 'Printing is not available in this Otzaria version',
    'הכפתור הוסתר מסרגל העיון': 'The button is hidden from the study toolbar', 'הכפתור יוצג בסרגל העיון': 'The button will show in the study toolbar',
    'המפה הוסרה': 'The map was removed', 'המפה נוספה ל': 'The map was added to', 'המפה נשמרה:': 'The map was saved:', 'המפה עדיין נטענת': 'The map is still loading',
    'הקובץ חסר': 'The file is missing', 'השמירה נכשלה': 'Saving failed', 'התגובה נשלחה, תודה!': 'Your feedback was sent, thank you!',
    'התגובה תישלח כשיהיה חיבור': 'Your feedback will be sent when there is a connection', 'השליחה זמינה בתוך אוצריא': 'Sending works inside Otzaria',
    'העתקה': 'Copy', 'העתקת האימייל': 'Copy the email', 'העתקת המספר': 'Copy the number', 'הפניות ששלחתי': 'My sent reports',
    'הקישור הועתק ללוח': 'The link was copied', 'הקישור הועתק ללוח — הדביקו בדפדפן': 'The link was copied — paste it in a browser', 'הקישור מוביל אל': 'The link goes to',
    'הועתק': 'Copied', 'הורד מתוך תוסף': 'Downloaded from a plugin', 'הורדת חוברת כבר בעבודה': 'Booklet download is already in progress',
    'הוספת מפה משלי מהמחשב, עם קישור לשכונה ולאחראים': 'Add my own map from this computer, with a link to the neighborhood and contacts',
    'הוספת מפה זמינה בתוך אוצריא': 'Adding a map works inside Otzaria', 'בחירת תמונת מפת עירוב': 'Choose an eruv map image',
    'חיפוש, מציג עם הגדלה וסיבוב, ייצוא לתמונה ולהדפסה, מועדפים': 'Search, a viewer with zoom and rotate, image and print export, favorites',
    'חיפוש גם בחוברות, בספרייה ובחו"ל': 'Search also in booklets, the library and abroad', 'חוברת רציפה: כל העמודים בגלילה אחת, ולא רק עמוד אחר עמוד': 'Continuous booklet: all pages in one scroll, not page by page',
    'הדף מותאם לרוחב החלון, בלי גלילה אופקית': 'The page fits the window width, with no sideways scroll',
    'שמירה בשם': 'Save as', 'שמירת החוברת': 'Save the booklet', 'שמירת מפת העירוב': 'Save the eruv map',
    'פתיחה בדפדפן': 'Open in browser', 'קישור לאתר חיצוני': 'Link to an external website',
    'קישור חיצוני נפתח בדפדפן המערכת אחרי אישור': 'An external link opens in the system browser after approval',
    'קישורים חיצוניים יועתקו ללוח': 'External links will be copied', 'קישורים חיצוניים ייפתחו בדפדפן אחרי אישור': 'External links will open in a browser after approval',
    'קישורים נפתחים בדפדפן ומועתקים ללוח': 'Links open in a browser and are copied', 'קישורים לעמודי שירותי הדת של בתי חולים נוספים': 'Links to religious-services pages of more hospitals',
    'רכיב המפה לא נטען.': 'The map component did not load.', 'הערה, תיקון או שכונה חסרה — נשלח דרך אוצריא למפתחת': 'A note, a correction or a missing neighborhood — sent through Otzaria to the developer',
    'שליחת תגובה מתוך התוסף דרך אוצריא': 'Send feedback from the plugin through Otzaria', 'אנגלית: גם התוכן של שיקגו': 'English: includes the Chicago content',
    'עמוד הכניסה: עדיין אין ארגון שתומך בתוסף, ומקורות החומר.': 'Entry page: no organization supports the plugin yet, and the material sources.',
    'הממשק נכתב פעם אחת ומשותף לשני התוספים; כל גרסה יוצאת לשניהם יחד.': 'The UI is written once and shared by both plugins; each release goes to both together.',
    'בסיס משותף למפה ולחיפוש (map-core) עם מקוואות וכיוון תפילה': 'Shared base for the map and search (map-core) with Mikvaot and Prayer Direction',
    // ── עמוד הכניסה ──
    'מאת חד בדרא (Hadabadra)': 'By Chad Bedera (Hadabadra)', 'עדיין אין ארגון שתומך בתוסף.': 'No organization supports the plugin yet.',
    'החומר מאתר מוקד העירוב': 'Material from the Eruv Hotline website',
    '(ועוד: רשימת העירובין בחו"ל מוויקיפדיה, פרטי בתי חולים, מועצות דתיות וארגונים מהאתרים הרשמיים שלהם)': '(Also: the list of eruvin abroad from Wikipedia; hospital, religious council and organization details from their official websites)',
    'פיתוח: Hadabadra': 'Developed by Hadabadra', 'התוסף והחומר מוגשים על ידי התאחדות טהרת הכהנים': 'The plugin and material are presented by the Union for Taharat HaKohanim',
    // ── מסך בחירת הממשק ──
    'איך להציג?': 'How should it be shown?', 'ממשק התוסף': 'Plugin interface', 'ממשק האתר': 'Website interface',
    'ערים, מפות, חיפוש וחוברות — בממשק של אוצריא': 'Cities, maps, search and booklets — in the Otzaria interface',
    'לזכור את הבחירה (אפשר להחליף בכל רגע בכפתור למעלה, ובאודות)': 'Remember my choice (you can switch any time with the button at the top, or in About)',
    // ── הגדרות, אודות ודף הבית ──
    'קיצורי מקשים:': 'Keyboard shortcuts:',
    'חיפוש · במציג:': 'search · in the viewer:',
    'הגדלה,': 'zoom,',
    'התאמה,': 'fit,',
    'סיבוב,': 'rotate,',
    'דפדוף בחוברת,': 'booklet paging,',
    'פותח את התוסף (אפשר לשנות בהגדרות → קיצורי מקשים).': 'opens the plugin (can be changed in Settings → Keyboard shortcuts).',
    'סגירה.\n      בספר פתוח:': 'close.\n      In an open book:',
    'כפתור "גבולות עירוב" בסרגל העיון': '"Eruv Borders" button in the study toolbar',
    'כפתור "טהרת כהנים" בסרגל העיון': '"Taharat Kohanim" button in the study toolbar',
    'קישור חיצוני:': 'External link:',
    'המלצה': 'Recommendation',
    'הצג המלצות': 'Show recommendations',
    'שמור דף הסבר': 'Save the info page',
    'להורדה ↗': 'Download ↗',
    'להסבר בפורום ↗': 'Forum explanation ↗',
    'דיווח תקלות': 'Problem reports',
    'הצעת דיווח קריסה': 'Offer a crash report',
    'כשמשהו נתקע — הודעה קטנה, פעם אחת בכל הפעלה, שמציעה לשלוח דיווח דרך אוצריא (רק באישורכם)': 'When something gets stuck: a small notice, once per session, offering to send a report through Otzaria (only with your approval)',
    '📜 הפניות ששלחתי': '📜 My sent reports',
    'המפה המשותפת': 'The shared map',
    'כיוון תפילה בחנות': 'Prayer Direction in the store',
    'מקוואות בחנות': 'Mikvaot in the store',
    'עינים למקרא בחנות': 'Einayim LaMikra in the store',
    'התכנון המלא בגיטהאב': 'Full plan on GitHub',
    'כל הגרסאות': 'All versions',
    'התוסף בחנות אוצריא': 'The plugin in the Otzaria store',
    'שרשור הדיווחים בפורום אוצריא': 'Report thread on the Otzaria forum',
    '⭐ לדירוג התוסף בחנות': '⭐ Rate the plugin in the store',
    'מעוניינים לעזור בפיתוח?': 'Want to help develop it?',
    'קוד המקור': 'Source code',
    'כפתורים באוצריא': 'Buttons in Otzaria',
    'סרגל הקורא': 'Reader toolbar',
    'מה חדש': 'What\'s new',
    'אפשר לאשר את ההרשאות ולבחור רק חלק מהכפתורים. מתג דלוק — הכפתור מוצג; כיבוי מסתיר אותו מיד.': 'You can approve the permissions and keep only some of the buttons. Switch on: the button shows; switching off hides it at once.',
    'ממשק האתר:': 'Website interface:',
    'מעבר לממשק האתר': 'Go to the website interface',
    'מסך בחירה בכניסה הבאה': 'Show the choice screen next time',
    'בדיקת כתובת': 'Address check',
    'מפות ואחראים': 'Maps and contacts',
    'החומר בתוך התוסף': 'Material inside the plugin',
    'אזורים על המפה': 'Areas on the map',
    'כל מאמרי התחום והספרייה': 'All techum articles and the library',
    'עירובין בערים נוספות — מידע רשמי מהמועצות הדתיות': 'Eruvin in more cities — official information from the religious councils',
    'מענה הלכתי 054-8483320': 'Halachic answers 054-8483320',
    'קו המידע לכהנים · 08-313-2020': 'Kohanim information line · 08-313-2020',
    'טיסות': 'Flights',
    'חוברת': 'Booklet',
    'מפת האזורים': 'Areas map',
    'המדריך והמידע העיקרי': 'The guide and main information',
    'כל החוברות, העלונים והמצגות': 'All booklets, bulletins and presentations',
    'ערים ואתרים': 'Cities and sites',
    'כבישים ושטחים פתוחים': 'Roads and open areas',
    'לאתר המדריך לכהנים': 'Kohanim guide website',
    'קו המידע 08-3132020': 'Information line 08-3132020',
    // ── ערים ──
    'אופקים': 'Ofakim', 'אלעד': 'Elad', 'אשדוד': 'Ashdod', 'באר שבע': "Be'er Sheva", 'בית שמש': 'Beit Shemesh', 'ביתר': 'Beitar Illit',
    'בני ברק': 'Bnei Brak', 'בת ים': 'Bat Yam', 'גבעת זאב': "Giv'at Ze'ev", 'גני תקוה': 'Ganei Tikva', 'זכרון יעקב': "Zichron Ya'akov",
    'חדרה': 'Hadera', 'חזון יחזקאל': 'Chazon Yechezkel', 'חיפה': 'Haifa', 'חצור': 'Hatzor', 'טבריה': 'Tiberias', 'יסודות': 'Yesodot',
    'ירוחם': 'Yeruham', 'ירושלים': 'Jerusalem', 'כרמיאל': "Karmi'el", 'לוד (אחיסמך)': 'Lod (Achisamach)', 'מודיעין עילית': "Modi'in Illit",
    'מיצד': 'Meitzad', 'מירון': 'Meron', 'נוף הגליל': 'Nof HaGalil', 'נתיבות': 'Netivot', 'נתניה': 'Netanya', 'עמנואל': 'Emmanuel',
    'עפולה': 'Afula', 'פתח תקוה': 'Petah Tikva', 'צפת': 'Tzfat', 'קרית אתא': 'Kiryat Ata', 'קרית יערים (טלזסטון)': 'Kiryat Ye\'arim (Telz-Stone)',
    'קרית מלאכי': 'Kiryat Malachi', 'רחובות': 'Rehovot', 'רכסים': 'Rechasim', 'תל ציון': 'Tel Zion', 'תפרח': 'Tifrach', 'חריש': 'Harish',
    'תל אביב': 'Tel Aviv', 'ניו יורק': 'New York', 'ברוקלין': 'Brooklyn', 'בולטימור': 'Baltimore', 'שיקגו (אוונסטון)': 'Chicago (Evanston)', 'שיקגו (סקוקי)': 'Chicago (Skokie)', 'אתר העירוב': 'Eruv website', 'תחום': 'Techum', 'רמת גן': 'Ramat Gan', 'חולון': 'Holon',
    // ── בתי חולים ──
    'שערי צדק': 'Shaare Zedek', 'הדסה עין כרם': 'Hadassah Ein Kerem', 'מעיני הישועה': "Ma'ayanei HaYeshua", 'לניאדו': 'Laniado',
    'בילינסון (רבין)': 'Beilinson (Rabin)', 'שניידר': 'Schneider', 'איכילוב': 'Ichilov', 'תל השומר (שיבא)': 'Tel HaShomer (Sheba)', 'וולפסון': 'Wolfson'
  });
  // ── 3.4.x: השלמת תרגום הממשק (מחרוזות שנשארו בעברית במצב English) ──
  Object.assign(W, {
    'מפות עירוב': 'Eruv maps', 'כל השכונה': 'Whole neighborhood', 'יש מאמר תחום שבת': 'Has a Techum Shabbat article',
    '— אין עדיין מאמר תחומין לעיר זו במאגר. לבירור התחום ועירוב תחומין: מוקד העירוב': '— There is no techum article for this city yet. For questions about the techum and eruv techumin: the Eruv Hotline',
    'מאמרי התחומין של מוקד העירוב. החישוב תלוי בשיטות שונות — לשאלה למעשה יש לפנות לרב או למוקד.': 'The Eruv Hotline techum articles. The calculation depends on different opinions — for a practical question, ask a rabbi or the Hotline.',
    'אפשר לחפש שם עיר, שכונה, רחוב או שם האחראי. למקום שאינו ברשימה: מוקד העירוב, 054-8483320.': 'Search for a city, neighborhood, street or contact name. For a place not on the list: Eruv Hotline, 054-8483320.',
    'קווי עירוב (בקירוב — לפי מפת המוקד)': 'Eruv lines (approximate — based on the Hotline map)',
    'מפות העירובים והאחראים בכל עיר': 'Eruv maps and contacts in each city',
    'אזורים אסורים לכהנים, מפות, חוברות וטיסות': 'Prohibited areas for kohanim, maps, booklets and flights',
    'אזורים אסורים לכהנים': 'Prohibited areas for kohanim', 'שלי': 'Mine', 'קו במפה': 'Line on map',
    'יש קו עירוב בקירוב בלשונית המפה': 'An approximate eruv line is in the map tab',
    'הכתובת גם מועתקת': 'The address is also copied',
    'קישור מאתר העירוב (לפי דיווח משתמש)': 'Link from the eruv website (user report)',
    'הסרת מפה': 'Remove map', 'הסרת המפה שהוספתי': 'Remove the map I added',
    'פתיחת הדף באתר המוקד': 'Open the page on the Hotline website',
    'מפה שהוספת · להתמצאות בלבד': 'Added map · for orientation only',
    'לא מטעם מוקד העירוב. הפרטים כפי שפורסמו באתר הרשמי של כל מועצה; לפני שבת יש לוודא מול האחראי המקומי ולשאול רב.': 'Not affiliated with the Eruv Hotline. Details are as published on each council official website; before Shabbat, confirm with the local contact and ask a rabbi.',
    'אשקלון': 'Ashkelon', 'תל אביב–יפו': 'Tel Aviv–Yafo', 'מבשרת ציון': 'Mevaseret Zion', 'אזור': 'Azor',
    'נס ציונה': 'Ness Ziona', 'חריש': 'Harish',
    'אתר המועצה הדתית אשקלון': 'Ashkelon Religious Council website',
    'אתר המועצה הדתית תל אביב–יפו': 'Tel Aviv–Yafo Religious Council website',
    'אתר המועצה הדתית מבשרת ציון': 'Mevaseret Zion Religious Council website',
    'אתר המועצה המקומית אזור': 'Azor Local Council website',
    'אתר המועצה הדתית נס ציונה': 'Ness Ziona Religious Council website',
    'חוברת המידע לתושבי חריש': 'Information booklet for Harish residents',
    'אחריות הכשרות בכל מקום היא על האחראי המקומי, ולא על המוקד הארצי.': 'Kashrut responsibility everywhere is on the local contact, not on the national Hotline.',
    'עודכן': 'Updated', 'נשמר:': 'Saved:', 'הדפסה': 'Print',
    'מיקום': 'Location', 'מאתר מיקום…': 'Locating…',
    'לא ניתן לזהות מיקום. התקינו את הגשר "אחת שאלתי", בחרו עיר בלוח השנה של אוצריא, או בחרו עיר מהרשימה': 'Could not detect a location. Install the "Achat She\'elati" bridge, choose a city in the Otzaria calendar, or pick a city from the list',
    'אחת שאלתי': 'Achat She\'elati', 'מהגשר (Windows)': 'from the bridge (Windows)', 'מהמחשב': 'from this computer',
    'חלק א\'': 'Part A', 'חלק ב\'': 'Part B',
    'מותר ללכת בלי חשש': 'May walk without concern', 'רק ע"י עירוב תחומין': 'Only with eruv techumin',
    'אסור גם ע"י עירוב תחומין': 'Forbidden even with eruv techumin',
    'החומר אינו מעודכן: מאמר התחומין של בית שמש נערך לפני כ-6 שנים, ומאז נוספו שכונות רבות והיו שינויים רבים. ממתינים לחומר מעודכן ממוקד העירוב — יש לברר מולם לפני שסומכים על המאמר.': 'This material is not up to date: the Beit Shemesh techum article was written about 6 years ago, and since then many neighborhoods were added and much changed. We are waiting for updated material from the Eruv Hotline — ask them before relying on the article.',
    'בחוברת "דרך התחומין" מוזכר שאגודת עזר מציון מניחה עירוב תחומין ציבורי (ומבואר שם איזה מזון מניחים). לפני שבת יש לברר אם העירוב הונח ולמי הוא מועיל.': 'The booklet "Derech HaTechum" mentions that Ezer Mizion places a public eruv techumin (and explains what food is placed). Before Shabbat, check whether the eruv was placed and whom it helps.',
    'עדיין לא נמצאו טלפונים ממקור רשמי של בית החולים. לבירור: מוקד העירוב': 'No phone numbers from an official hospital source have been found yet. For questions: the Eruv Hotline',
    'בבתי החולים יש יחידת שירותי דת שאחראית על העירוב במתחם. לפני שבת יש לפנות אליה ולוודא שהעירוב תקין.': 'Hospitals have a religious-services unit responsible for the campus eruv. Before Shabbat, contact it and confirm the eruv is valid.',
    'לא נמצא מקור מוסמך לתחום השבת של בית חולים זה. לשאלה: מוקד העירוב או רב בית החולים.': 'No authoritative source was found for this hospital Shabbat boundary. For a question: the Eruv Hotline or the hospital rabbi.',
    '· נבדק בחשוון תשפ"ז. מספרים עשויים להשתנות.': '· Checked in Cheshvan 5787. Numbers may change.',
    'התוסף אינו פוסק הלכה. לשאלה למעשה יש לפנות לרב בית החולים או למוקד העירוב.': 'The plugin does not rule on halacha. For a practical question, ask the hospital rabbi or the Eruv Hotline.',
    'רב בית החולים, שירותי הדת, העירוב במתחם ותחום שבת — רק ממקורות רשמיים.': 'Hospital rabbi, religious services, the campus eruv and Shabbat boundary — from official sources only.',
    'טהרת כהנים — מדריכים ומפות (התאחדות טהרת הכהנים)': 'Taharat Kohanim — guides and maps (Union for Taharat HaKohanim)',
    'פתיחת התוסף "טהרת כהנים"': 'Open the "Taharat Kohanim" plugin',
    'כל החומר של ההתאחדות — המדריך לכהנים, מפות מירון, צפת, טבריה, חיפה, הר הזיתים ובתי החולים, החוברות, המצגות, האזורים האסורים על המפה ולוח הטיסות — נמצא בתוסף הנפרד "טהרת כהנים", בלי אינטרנט (באישור ההתאחדות). הקישורים כאן נפתחים בדפדפן כשיש אינטרנט.': 'All the Union material — the kohanim guide, maps of Meron, Tzfat, Tiberias, Haifa, Mount of Olives and hospitals, the booklets, presentations, prohibited areas on the map and the flight board — is in the separate "Taharat Kohanim" plugin, offline (with the Union approval). The links here open in a browser when there is internet.',
    'מפות, קונטרסים ועוד (תיקייה)': 'Maps, booklets and more (folder)',
    'מידע לבין הזמנים (כולל מפת טבריה)': 'Bein HaZmanim info (including Tiberias map)',
    'מידע על בתי חולים': 'Hospital information', 'ניווט לכהנים (אתר)': 'Kohanim navigation (website)',
    'ניווט לכהנים (אנדרואיד)': 'Kohanim navigation (Android)', 'מידע על טיסות': 'Flight information',
    'סורוקה — מחלקת דת וכשרות': 'Soroka — religious services and kashrut department',
    'העמק — שירותי דת וכשרות': 'HaEmek — religious and kashrut services',
    'גהה — שירותי דת וכשרות': 'Geha — religious and kashrut services', 'קפלן — שירותי דת': 'Kaplan — religious services',
    'לוינשטיין — דת וכשרות': 'Loewenstein — religious services and kashrut', 'רמב"ם — שירותי דת': 'Rambam — religious services',
    'הלל יפה — שירותי דת': 'Hillel Yaffe — religious services', 'רעות — שירותי דת': 'Reuth — religious services',
    'ספרים תורניים בעירובין': 'Torah books on eruvin', 'חוברות בהלכות אקטואליות': 'Booklets on current halachic topics',
    'מאמרי התחומין והחוברות של מוקד העירוב, בתוך התוסף ובלי אינטרנט: דפדוף, הגדלה, הדפסה ושמירה של עמוד.': 'The Eruv Hotline techum articles and booklets, inside the plugin and offline: paging, zoom, print and save a page.',
    'לרשימה המלאה': 'Full list',
    'לא נמצא. נסו שם אחר, או את החיפוש הכללי למעלה.': 'Not found. Try another name, or use the general search above.',
    'מקור הרשימה: ויקיפדיה, "List of places with eruvin" (CC BY-SA). מדריך עולמי נוסף: eruv.org.': 'Source of the list: Wikipedia, "List of places with eruvin" (CC BY-SA). Another global guide: eruv.org.',
    'המפות מסמנות את גבולות העירובים השכונתיים כפי שפורסמו על ידי': 'The maps show the neighborhood eruv borders as published by',
    'התוסף אינו פוסק הלכה ואינו קובע אם עירוב כשר. הוא מרכז את המידע כדי להקל על הבירור.': 'The plugin does not rule on halacha and does not decide whether an eruv is valid. It gathers the information to make checking easier.',
    'ללימוד: מקורות בספריית אוצריא': 'For study: sources in the Otzaria library',
    'שולחן ערוך — הלכות עירובין': 'Shulchan Aruch — laws of eruvin', 'משנה ברורה — הלכות עירובין': 'Mishnah Berurah — laws of eruvin',
    'שולחן ערוך — הלכות רשויות': 'Shulchan Aruch — laws of domains', 'רמב"ם — הלכות עירובין': 'Rambam — laws of eruvin',
    'גמרא — מסכת עירובין': 'Talmud — Tractate Eruvin'
  });
  Object.assign(W, {
    'איך להציג?': 'How should it be displayed?', 'איך להציג את התוסף?': 'How should the plugin be displayed?',
    'ממשק התוסף': 'Plugin interface', 'ממשק האתר': 'Website interface', 'דף הבית': 'Home', 'חזרה': 'Back',
    'ערים, מפות, חיפוש וחוברות — בממשק של אוצריא': 'Cities, maps, search and booklets — in the Otzaria interface',
    'העמודים של \u202A': 'The pages of',
    'לזכור את הבחירה (אפשר להחליף בכל רגע בכפתור למעלה, ובאודות)': 'Remember this choice (you can switch any time with the button above, and in About)',
    'ממשק האתר של': 'Website interface of', 'בכניסה הבאה יוצג מסך הבחירה': 'The choice screen will show on next launch',
    'מעבר לממשק האתר': 'Switch to website interface', 'מסך בחירה בכניסה הבאה': 'Choice screen on next launch',
    'עותק של האתר': 'A copy of the website', 'בתוך התוסף': 'inside the plugin', 'בלי אינטרנט. מפות וחוברות נפתחות במציג של התוסף; קישורים חיצוניים — רק כשיש אינטרנט.': 'offline. Maps and booklets open in the plugin viewer; external links — only when online.',
    'העמוד באתר עצמו': 'The page on the website itself',
    'אודות התוסף': 'About the plugin', 'מפות ואחראים': 'Maps and contacts', 'קווי עירוב על מפת רחובות': 'Eruv lines on the street map',
    'בדיקת כתובת': 'Address check', 'עדכונים מהמוקד': 'Updates from the Hotline',
    'קיצורי מקשים:': 'Keyboard shortcuts:', 'חיפוש': 'Search', 'במציג:': 'In the viewer:', 'הגדלה': 'Zoom in', 'התאמה': 'Fit', 'סיבוב': 'Rotate', 'דפדוף בחוברת': 'Page through booklet', 'סגירה': 'Close',
    'בספר פתוח:': 'In an open book:', 'פותח את התוסף (אפשר לשנות בהגדרות → קיצורי מקשים).': 'opens the plugin (can be changed in Settings → Keyboard shortcuts).',
    'בסרגל העיון': 'in the study toolbar', 'קישור חיצוני:': 'External link:', 'פתיחה בדפדפן': 'Open in browser', 'העתקה': 'Copy',
    'המלצה': 'Recommendation', 'דיווח תקלות': 'Crash reporting', 'הצעת דיווח קריסה': 'Offer to report a crash',
    'כשמשהו נתקע — הודעה קטנה, פעם אחת בכל הפעלה, שמציעה לשלוח דיווח דרך אוצריא (רק באישורכם)': 'When something gets stuck — a small message, once per launch, offering to send a report through Otzaria (only with your approval)',
    'שליחת תגובה': 'Send feedback', 'שליחה': 'Send', '📜 הפניות ששלחתי': '📜 My sent reports', 'בתכנון': 'Planned',
    'המפה המשותפת': 'The shared map',
    'לשונית המפה משותפת לארבעה תוספים: כיוון תפילה, מקוואות, גבולות עירוב ועינים למקרא. הקוד במקום אחד (Hadabadra/Mikvaot, תיקייה shared), וכל תיקון מגיע לכולם. בכפתור השכבות שעל המפה פותחים את השכבות של התוספים האחרים באותו מקום.': 'The map tab is shared by four plugins: Prayer Direction, Mikvaot, Eruv Borders and Einayim LaMikra. The code is in one place (Hadabadra/Mikvaot, shared folder), and every fix reaches all of them. The Layers button on the map opens the layers of the other plugins at the same place.',
    'הסבר על המפה המשותפת': 'About the shared map', 'הקוד של המפה': 'Map source code', 'כיוון תפילה בחנות': 'Prayer Direction in the store',
    'מקוואות בחנות': 'Mikvaot in the store', 'עינים למקרא בחנות': 'Einayim LaMikra in the store', 'יומן שינויים · גרסה': 'Changelog · version',
    'מפה': 'Map', 'התכנון המלא בגיטהאב': 'Full plan on GitHub', 'כל הגרסאות': 'All releases', 'התוסף בחנות אוצריא': 'The plugin in the Otzaria store',
    'שרשור הדיווחים בפורום אוצריא': 'Feedback thread on the Otzaria forum',
    'קישורים חיצוניים יועתקו ללוח': 'External links will be copied to the clipboard', 'קישורים חיצוניים ייפתחו בדפדפן אחרי אישור': 'External links will open in the browser after confirmation',
    '✔ הועתק': '✔ Copied', 'המספר הועתק': 'Number copied', 'הטלפון הועתק': 'Phone copied',
    'המאמר הועתק': 'Article copied', 'הקישור הועתק': 'Link copied', 'הכתובת הועתקה': 'Address copied',
    'הפנייה נשלחה': 'Report sent', 'הפנייה נשלחה. תודה!': 'Report sent. Thank you!', 'השליחה נכשלה': 'Sending failed',
    'הפנייה לא נשלחה': 'Report not sent', 'השליחה בוטלה': 'Sending cancelled', 'שולח...': 'Sending…',
    'כברירת מחדל, התוסף מוסיף לאוצריא כפתור "גבולות עירוב" בסרגל. אפשר להסתיר אותו בהגדרות.': 'By default, the plugin adds a "Eruv Borders" button to the Otzaria toolbar. You can hide it in Settings.',
    'התוסף לא מוסיף כפתורים מחוץ לדף שלו.': 'The plugin does not add buttons outside its own page.',
    'מה חדש ב': 'What\'s new in', 'מה חדש': 'What\'s new', 'הבנתי': 'Got it', 'כפתורים באוצריא…': 'Buttons in Otzaria…',
    'כפתורים באוצריא': 'Buttons in Otzaria',
    'חדש: בוחרים אילו כפתורים יופיעו.': 'New: choose which buttons appear.',
    'אפשר לאשר את ההרשאות ולהשאיר רק חלק מהכפתורים שהתוסף מוסיף לאוצריא — בהגדרות התוסף ← „כפתורים באוצריא“.': 'You can approve the permissions and keep only some of the buttons the plugin adds to Otzaria — in plugin settings → „Buttons in Otzaria“.',
    'מתג דלוק — הכפתור מוצג באוצריא. כיבוי מסתיר אותו מיד; ההרשאות נשארות כמו שהן.': 'Switch on — the button shows in Otzaria. Turning it off hides it immediately; permissions stay as they are.',
    'אפשר לאשר את ההרשאות ולבחור רק חלק מהכפתורים. מתג דלוק — הכפתור מוצג; כיבוי מסתיר אותו מיד.': 'You can approve the permissions and choose only some of the buttons. Switch on — the button shows; turning it off hides it immediately.',
    'אין פירוט נוסף.': 'No further details.', 'הפיתוח מושהה 🙏': 'Development is paused 🙏',
    'כוכב למפתח בגיטהאב': 'Star the developer on GitHub', '⭐ לדירוג התוסף בחנות': '⭐ Rate the plugin in the store',
    'מעוניינים לעזור בפיתוח?': 'Want to help with development?', 'קוד המקור': 'Source code', 'בקשת הצטרפות': 'Join request', 'קישור': 'Link',
    'הפיתוח מושהה': 'Development paused',
    'שמחתי לעזור לכלל ולהעמיד את התוסף לרשות הציבור (Hadabadra). פרשתי מהמשך הפיתוח כיוון שהוא גזל מזמן הלימוד, ותודה מיוחדת לחיים שנרתם להמשיך ולתחזק. מי שחפץ לסייע — יבורך, מצורפים הקישורים.': 'I was glad to help the public and make the plugin available to all (Hadabadra). I stepped back from further development because it took time from study, and special thanks to Chaim who stepped up to continue maintaining it. Whoever wishes to help — be blessed, links attached.',
    'חד בדרא, המפתח הראשי, השהה את עבודתו — הפיתוח ממשיך 🙏': 'Chad Bedera, the main developer, paused his work — development continues 🙏',
    'חד בדרא, המפתח הראשי של התוסף, השהה את עבודתו — הפיתוח ממשיך 🙏': 'Chad Bedera, the plugin\'s main developer, paused his work — development continues 🙏',
    '⭐ תנו כוכב לחיים אליעזר שלמה בגיטהאב': '⭐ Give a star to Chaim Eliezer Shlomo on GitHub',
    'לא ניתנים להסתרה כאן — אפשר להסתיר בהגדרות של אוצריא.': 'Cannot be hidden here — you can hide them in Otzaria settings.',
    'נפתח בגיט': 'Opened on GitHub', 'הועבר לאוצריא — נשלח כשאוצריא מחוברת לרשת (או נאסף ע״י תוכנת הגמ״ח), ומשם עובר לגיט': 'Passed to Otzaria — sent when Otzaria is online (or collected by the Gmach software), and from there goes to GitHub',
    'הפנייה ששלחתם': 'Your report', 'הפניות ששלחתם מהתוסף': 'Reports you sent from the plugin', '(בלי כותרת)': '(untitled)',
    'עדיין לא נשלחו פניות מהמכשיר הזה.': 'No reports have been sent from this device yet.',
    '↗ הפנייה והתגובות עליה בגיט': '↗ The report and its comments on GitHub',
    'לתשובה — הגיבו בגיט, או שלחו פנייה חדשה מתוקנת מהתוסף. מייל חוזר אינו מגיע לגיט.': 'To reply — comment on GitHub, or send a new corrected report from the plugin. A reply email does not reach GitHub.',
    'מספר הפנייה בגיט מתעדכן לבד כשיש רשת. פנייה שמחכה לשליחה נשלחת מאוצריא כשתתחבר לרשת, או נאספת ע״י תוכנת הגמ״ח.': 'The issue number on GitHub updates by itself when online. A report waiting to be sent is sent by Otzaria when it connects, or collected by the Gmach software.',
    '⏳ מחכה לשליחה': '⏳ Waiting to send', '✓ נשלחה מאוצריא': '✓ Sent from Otzaria', '— טופלה': '— handled',
    'אירעה תקלה ב': 'An error occurred in', 'שליחת דיווח למפתח': 'Send report to developer', 'לא עכשיו': 'Not now', 'לא להציע שוב': 'Do not offer again',
    'הדיווח נשמר וישלח כשיהיה חיבור לאינטרנט': 'The report was saved and will be sent when there is internet',
    'המלצה': 'Recommendation', 'להורדה ↗': 'Download ↗', 'להסבר בפורום ↗': 'Explanation on the forum ↗', 'שמור דף הסבר': 'Save explanation page',
    'שמור דף הסבר וקישורים': 'Save explanation page and links', 'אל תציג שוב': 'Do not show again',
    'לא יוצג שוב. אפשר להחזיר בהגדרות ← "הצג המלצות"': 'Will not show again. You can restore it in Settings → "Show recommendations"',
    'הופך את המחשב לאוצריא ו-Word בלבד, כדי ללמוד בלי להתפזר.': 'Turns the computer into Otzaria and Word only, to study without distractions.',
    'הצג המלצות': 'Show recommendations', 'הודעה קטנה על "אחת שאלתי", לכל היותר פעם בשבוע': 'A small notice about "Achat She\'elati", at most once a week',
    'אשריך! "אחת שאלתי" כבר מותקן במחשב הזה.': 'Well done! "Achat She\'elati" is already installed on this computer.',
    'אוצריא במצב "ללא גישה לאינטרנט" — אפשר לשמור קובץ קצר עם ההסבר והקישורים ולהעבירו למחשב מחובר.': 'Otzaria is in "No internet access" mode — you can save a short file with the explanation and links and move it to a connected computer.',
    'לא ניתן לפתוח את הקישור. הוא הועתק — אפשר להדביק בדפדפן.': 'Could not open the link. It was copied — you can paste it in a browser.',
    'הקובץ נשמר בתיקיית ההורדות. פתחו אותו במחשב מחובר — הקישורים לחיצים': 'The file was saved in Downloads. Open it on a connected computer — the links are clickable',
    'מאת': 'By', 'אחת שאלתי': 'Achat She\'elati',
    'אחת שאלתי - מחשב לימוד לאוצריא, בלי הסחות ומפריעים': 'Achat She\'elati — a study computer for Otzaria, without distractions',
    'אחת שאלתי – ללמוד בלי להתפזר': 'Achat She\'elati — study without distractions',
    'אחת שאלתי – הסבר והורדה': 'Achat She\'elati — explanation and download',
    'להורדת קובץ ההתקנה ↗': 'Download the installer ↗', 'לפוסט בפורום אוצריא ↗': 'Otzaria forum post ↗',
    'הורדת התוסף מ-GitHub': 'Download the plugin from GitHub', 'בחנות התוספים של אוצריא': 'In the Otzaria plugin store'
  });
  Object.assign(W, {
    'סביבה קרובה': 'Nearby area', 'כדור': 'Globe', 'נתמכים: MBTiles, PMTiles, sqlitedb, ZIP של אריחים, GeoJSON, KML/KMZ, GPX, CSV. מפות Windows מוצפנות ואי אפשר להציג אותן.': 'Supported: MBTiles, PMTiles, sqlitedb, ZIP of tiles, GeoJSON, KML/KMZ, GPX, CSV. Windows maps are encrypted and cannot be displayed.',
    'צבעוני': 'Colorful', 'ארצות בצבעים': 'Countries in colors', 'חום-לבן': 'Brown-white', 'יבשה חומה וים כחול, כמו עינים למקרא': 'Brown land and blue sea, like Einayim LaMikra', 'כל ארץ בצבע משלה': 'Each country in its own color',
    'כמו כיוון תפילה': 'Like Prayer Direction', 'שכבות בתוסף': 'Layers in this plugin', 'נקודות': 'Points', 'מתקרבים לעיר בזום': 'Zoom in near a city', 'נטענו': 'Loaded',
    'יבשות, ארצות, ערים ונהרות': 'Continents, countries, cities and rivers', 'מפת רקע מקובץ': 'Background map from a file', 'הסרת מפת הרקע': 'Remove background map',
    'טעינת קובץ מפות…': 'Load a map file…', 'הורדת מפת ישראל איכותית': 'Download a high-quality Israel map',
    'קובץ מפה איכותי של ישראל מ-OpenStreetMap (PMTiles/MBTiles), עם שמות בעברית — מורידים פעם אחת וטוענים כאן, ועובד בלי אינטרנט': 'A high-quality Israel map file from OpenStreetMap (PMTiles/MBTiles), with Hebrew names — download once, load here, and it works offline',
    'מחיקת השכבות ששרטטתי / טענתי': 'Remove layers I drew / loaded', 'שכבות מתוספים אחרים': 'Layers from other plugins', 'סגנון המפה': 'Map style',
    'השכבה של כל תוסף נפתחת בו, באותו מקום במפה.': 'Each plugin\'s layer opens in that plugin, at the same place on the map.',
    'כל תוסף מציג את השכבה שלו. הלחיצה פותחת אותו באותו מקום במפה.': 'Each plugin shows its own layer. Clicking opens it at the same place on the map.',
    'עט — שרטוט קו או שטח': 'Pen — draw a line or area', 'עט': 'Pen', 'קו': 'Line', 'שטח': 'Area', 'ביטול': 'Cancel', 'ביטול נקודה (Ctrl+Z)': 'Undo point (Ctrl+Z)', 'ניקוי': 'Clear', 'לחצו על המפה': 'Click on the map',
    'שמירה כשכבה וכקובץ (Enter)': 'Save as layer and file (Enter)', 'סגירת העט (Esc)': 'Close pen (Esc)', 'שרטוט קו או שטח (עט)': 'Draw a line or area (pen)',
    'טעינת קובץ מפות (כל הסוגים)': 'Load a map file (all types)', 'הורדת רחובות לאזור (דפדפן)': 'Download streets for the area (browser)',
    'הורדת רחובות (מתקרבים לעיר בזום)': 'Download streets (zoom in near a city)', 'הורדת רחובות:': 'Download streets:',
    'הורדת רחובות לעיר': 'Download city streets', 'מקור חלופי 1': 'Alternative source 1', 'מקור חלופי 2': 'Alternative source 2',
    'חיפוש: מקום, עיר, רחוב, פינה או כתובת עם מספר בית': 'Search: place, city, street, corner or address with number', 'מפה. חיצים להזזה, + ו- לזום, [ ו-] לסיבוב, N לצפון': 'Map. Arrows to pan, + and - to zoom, [ and ] to rotate, N for north', 'מצב תצוגה': 'Display mode',
    'הוספת קובץ: רחובות או שכבה': 'Add a file: streets or layer', 'הוספת קובץ': 'Add a file',
    'הדרכה שלב אחר שלב': 'Step-by-step guide', 'הדרכה': 'Guide', 'מפה': 'Map',
    'רחובות, נתונים ועזרה': 'Streets, data and help', 'שכבות': 'Layers', 'סגירה': 'Close', 'חיפוש': 'Search',
    'הרחובות של': 'The streets of', 'ערים מובנים בתוסף ונטענים לבד כשמתקרבים לעיר בזום, בלי אינטרנט. לעיר אחרת: טעינת קובץ רחובות.': 'cities are built into the plugin and load by themselves when you zoom in near the city, offline. For another city: load a streets file.',
    'אוצריא במצב "ללא גישה לאינטרנט": אפשר לטעון קובץ רחובות שכבר שמור במחשב.': 'Otzaria is in "No internet access" mode: you can load a streets file already saved on this computer.',
    'מורידים את קובץ העיר (נפתח בדפדפן), ואז "טעינת רחובות מקובץ".': 'Download the city file (opens in the browser), then "Load streets from a file".',
    'חיפוש כתובת עם מספר בית (למשל:': 'Address search with house number (for example:', 'רבי עקיבא 12, בני ברק': 'Rabbi Akiva 12, Bnei Brak',
    'במצב מנותק מוצג הרחוב.': 'In offline mode the street is shown.', 'המיקום המדויק נמצא ברשת (OpenStreetMap); בלי רשת מוצג הרחוב.': 'The exact location is found online (OpenStreetMap); offline the street is shown.', 'פינה:': 'Corner:', 'הרצל פינת בן יהודה': 'Herzl corner Ben Yehuda',
    'על המפה המשותפת': 'About the shared map',
    'אותה מפה בכיוון תפילה, מקוואות, גבולות עירוב ועינים למקרא: הקוד במקום אחד, וכל תיקון מגיע לכל התוספים. כל תוסף מציג את השכבה שלו, ובכפתור השכבות פותחים את השכבות של האחרים. גרסת המפה': 'The same map in Prayer Direction, Mikvaot, Eruv Borders and Einayim LaMikra: the code is in one place, and every fix reaches all plugins. Each plugin shows its own layer, and the Layers button opens the others\' layers. Map version',
    'הסבר': 'Explanation', 'הקוד של המפה': 'Map source code', 'הצטרפות': 'Join', 'הבקשה בגיטהאב': 'Request on GitHub', 'השרשור בפורום': 'Forum thread', 'בפיתוח': 'In development', 'מחכה לעזרה': 'Looking for help',
    '© OpenStreetMap contributors · Natural Earth. המיקומים להתמצאות בלבד.': '© OpenStreetMap contributors · Natural Earth. Locations are for orientation only.',
    'הצגה במפה': 'Show on map', 'הסתרת ההוראות': 'Hide directions', 'הוראות': 'Directions', 'הורדה': 'Download', 'הורדת הסבר המסלול': 'Download the route',
    'לפי רחובות OpenStreetMap, להתמצאות בלבד.': 'Based on OpenStreetMap streets, for orientation only.',
    'המסלול מחושב לפי רחובות OpenStreetMap, להתמצאות בלבד. יש לשים לב לתנועה ולשלטים בדרך.': 'The route is calculated from OpenStreetMap streets, for orientation only. Pay attention to traffic and signs on the way.',
    'הוראות שלב אחר שלב': 'Step-by-step directions', 'נקודת מוצא מכאן': 'Start from here', 'מסלול הליכה לכאן': 'Walk here', 'מסלול הליכה': 'Walking route',
    'לחיפוש מסלול: חפשו קודם את נקודת המוצא (רחוב, פינה או כתובת), לחצו על רחוב ← "נקודת מוצא מכאן", או "המיקום שלי".': 'To find a route: first search for the starting point (street, corner or address), click a street → "Start from here", or "My location".',
    'אין רחובות לאזור הזה. מתקרבים לעיר בזום (או טוענים קובץ רחובות) ומנסים שוב.': 'There are no streets for this area. Zoom in near a city (or load a streets file) and try again.',
    'לא נמצא מסלול ברחובות שבאזור. ייתכן שהנקודות רחוקות מהרחובות הטעונים.': 'No route was found on the streets in this area. The points may be far from the loaded streets.',
    'הסבר המסלול נשמר (מפה, הוראות וקישורי ההורדה של התוסף). אפשר להדפיס אותו מהדפדפן.': 'Route explanation saved (map, directions and plugin download links). You can print it from the browser.',
    'השמירה לא הצליחה': 'Saving failed', 'קרוב לכתובת': 'Near this address',
    'הקובץ לא נקרא': 'The file could not be read', 'בקובץ אין רחובות': 'The file has no streets',
    'בחירת קובץ רחובות (JSON מ-Overpass או קובץ אזור)': 'Choose a streets file (JSON from Overpass or an area file)', 'בחירת קובץ שכבה (GeoJSON: נקודות, קווים או פוליגונים)': 'Choose a layer file (GeoJSON: points, lines or polygons)',
    'שכבה מקובץ': 'Layer from a file', 'עיר': 'City', 'רחוב ·': 'Street ·', 'עיר בעולם': 'City in the world', 'ים / נהר': 'Sea / river', 'ארץ / אזור': 'Country / area', 'רחוב': 'Street',
    'השכבה נטענה ונשמרה — תיטען לבד גם בפתיחה הבאה.': 'The layer was loaded and saved — it will load by itself next time too.',
    'טוען את קובץ המפות…': 'Loading the map file…', 'טעינה מקובץ זמינה בתוך אוצריא.': 'Loading from a file works inside Otzaria.',
    'השרטוט נשמר כשכבה (תיטען לבד בפתיחה הבאה) וכקובץ GeoJSON.': 'The drawing was saved as a layer (it will load by itself next time) and as a GeoJSON file.',
    'שרטוט': 'Drawing', 'מספר בית מדויק נמצא בחיפוש ברשת': 'Exact house number found in the online search',
    'מוצג הרחוב; מספר בית מדויק דורש חיבור לאינטרנט': 'Street shown; an exact house number requires an internet connection',
    'הרחובות לא נפגשים באזור הזה': 'The streets do not meet in this area',
    'מאתר את המיקום…': 'Locating…', 'המיקום לא נמצא. בלי הגשר "אחת שאלתי" — חפשו את הכתובת בשורת החיפוש.': 'Location not found. Without the "Achat She\'elati" bridge — search for the address in the search box.',
    'מהגשר (Windows)': 'from the bridge (Windows)', 'מהמחשב': 'from this computer',
    'נקודת המוצא:': 'Start point:', 'מוצא:': 'Start:',
    '. עכשיו בחרו יעד ולחצו "מסלול הליכה".': '. Now choose a destination and press "Walking route".',
    'עט: לחצו על המפה נקודה אחר נקודה': 'Pen: click the map point by point',
    'השכבות שלי נמחקו.': 'My layers were removed.',
    'אין קובץ רחובות מוכן לעיר הזו. אפשר לנסות מקור חלופי.': 'There is no ready streets file for this city. You can try an alternative source.',
    'ההורדה נפתחה בדפדפן. אחריה: "טעינת רחובות מקובץ".': 'The download opened in the browser. After that: "Load streets from a file".',
    'נפתח בדפדפן. שומרים את הקובץ (Ctrl+S) ואז "טעינת רחובות מקובץ".': 'Opened in the browser. Save the file (Ctrl+S), then "Load streets from a file".',
    'בפיתוח: הפעולה הזו עדיין לא קיימת. מחכה לעזרה.': 'In development: this action does not exist yet. Looking for help.',
    'בפיתוח: מחכה לעזרה': 'In development: looking for help',
    'פתיחת התוסף': 'Open the plugin', 'בתוסף': 'In the plugin', 'לא נפתח. אם אינו מותקן, אפשר להתקין אותו מחנות התוספים.': 'did not open. If it is not installed, you can install it from the plugin store.', 'לחנות': 'To the store',
    'לפתוח את': 'Open', 'במקום הזה במפה?': 'at this place on the map?', 'פתיחה': 'Open',
    'הערך הזה לא נמצא': 'This value was not found',
    'במפה': 'on the map', 'במפה?': 'on the map?',
    'הכיוון לירושלים': 'Direction to Jerusalem', 'ירושלים': 'Jerusalem', 'מסלול הליכה': 'Walking route',
    'הזזה וזום': 'Pan and zoom', 'גוררים את המפה בעכבר (או באצבע). גלגלת, צביטה או כפתורי + ו-− לזום. במקלדת: חיצים, + ו-−.': 'Drag the map with the mouse (or finger). Scroll wheel, pinch or + and − buttons to zoom. Keyboard: arrows, + and −.',
    'סיבוב וצפון': 'Rotation and north', 'כפתורי החצים המעוגלים מסובבים את המפה. המצפן מחזיר את הצפון למעלה. במקלדת: [ ו-] לסיבוב, N לצפון.': 'The round arrow buttons rotate the map. The compass returns north to the top. Keyboard: [ and ] to rotate, N for north.',
    'בשורת החיפוש כותבים מקום, עיר, רחוב, פינה ("הרצל פינת בן יהודה") או כתובת עם מספר בית ("רבי עקיבא 12, בני ברק"). בוחרים מהצעות בחצים ו-Enter.': 'In the search box, type a place, city, street, corner ("Herzl corner Ben Yehuda") or address with house number ("Rabbi Akiva 12, Bnei Brak"). Choose from suggestions with arrows and Enter.',
    'לחיצה על נקודה פותחת כרטיס עם הפרטים': 'Clicking a point opens a card with the details', 'וכפתור': 'and a button', 'סוגר את הכרטיס.': 'closes the card.', 'וניווט ב-Waze או ב-Google Maps.': ', and navigation with Waze or Google Maps.',
    'מסלול הליכה (בלי אינטרנט)': 'Walking route (offline)', 'מחפשים קודם את נקודת המוצא (רחוב, פינה או כתובת) או "המיקום שלי", בוחרים נקודה ולוחצים "מסלול הליכה". המסלול מצויר על הרחובות עם מרחק וזמן משוער, ונשאר גם אחרי סגירת הכרטיס. "הוראות שלב אחר שלב" מראה לאן לפנות בכל רחוב, ו"הורדת הסבר המסלול" שומרת את המפה וההוראות לקובץ. אפשר גם ללחוץ על רחוב ← "נקודת מוצא מכאן" או "מסלול הליכה לכאן".': 'First search for the starting point (street, corner or address) or "My location", choose a point and press "Walking route". The route is drawn on the streets with distance and estimated time, and stays after closing the card. "Step-by-step directions" shows where to turn on each street, and "Download the route" saves the map and directions to a file. You can also click a street → "Start from here" or "Walk here".',
    'בחירת רחוב': 'Selecting a street', 'לחיצה על רחוב במפה מסמנת אותו ומראה את שמו ואורכו, עם "נקודת מוצא מכאן" ו"מסלול הליכה לכאן".': 'Clicking a street on the map marks it and shows its name and length, with "Start from here" and "Walk here".',
    'רחובות של ערים רבות מובנים בתוסף ונטענים לבד כשמתקרבים לעיר בזום. לעיר אחרת: "רחובות, נתונים ועזרה" ← טעינת רחובות מקובץ.': 'Streets of many cities are built into the plugin and load by themselves when you zoom in near a city. For another city: "Streets, data and help" → Load streets from a file.',
    'מתקרבים לעיר ומורידים את קובץ הרחובות שלה, ואז "טעינת רחובות מקובץ" (מתחת למפה).': 'Zoom in near a city and download its streets file, then "Load streets from a file" (below the map).',
    'הוספת קבצים ושרטוט': 'Adding files and drawing', 'כפתור + פותח טעינת קובץ רחובות לעיר שאינה מובנית, שכבה מקובץ GeoJSON (נקודות, קווים ופוליגונים — למשל קו עירוב), ו"שרטוט קו או שטח": לוחצים על המפה נקודה אחר נקודה, ושומרים כשכבה וכקובץ.': 'The + button opens loading a streets file for a city that is not built in, a layer from a GeoJSON file (points, lines and polygons — for example an eruv line), and "Draw a line or area": click the map point by point, and save as a layer and a file.',
    'שכבות ותוספים אחרים': 'Layers and other plugins', 'כפתור השכבות מדליק ומכבה שכבות (רחובות, בתי כנסת, מפת העולם, מפה צבעונית, המסלול), ופותח תוספים אחרים — כיוון תפילה, מקוואות, גבולות עירוב, עינים למקרא — באותו מקום במפה.': 'The Layers button turns layers on and off (streets, synagogues, world map, colored map, the route), and opens other plugins — Prayer Direction, Mikvaot, Eruv Borders, Einayim LaMikra — at the same place on the map.',
    'מסך מלא ומרכוז': 'Full screen and fit', 'כפתור המסך המלא מגדיל את המפה לכל החלון (Esc חוזר). כפתור המרכוז מראה שוב את כל הנקודות.': 'The full-screen button expands the map to the whole window (Esc returns). The Fit button shows all points again.',
    'שמירת ההדרכה': 'Saving the guide', 'הכפתור "הורדת ההדרכה" שומר קובץ עם כל השלבים, צילום של המפה כפי שהיא עכשיו וקישורי ההורדה של התוסף.': 'The "Download guide" button saves a file with all the steps, a snapshot of the map as it is now, and the plugin download links.',
    'הורדת ההדרכה': 'Download guide', 'הקודם': 'Previous', 'הבא': 'Next', 'סיום': 'Finish', 'הדרכה למפה': 'Map guide', 'הדרכה למפה ·': 'Map guide ·',
    'מפה משותפת לתוספי אוצריא (גרסת מפה': 'A shared map for Otzaria plugins (map version', 'עובדת בלי אינטרנט.': 'works offline.', 'המפה כפי שהייתה בזמן שמירת ההדרכה': 'The map as it was when the guide was saved',
    'להורדת התוסף': 'To download the plugin', 'התקנה: באוצריא ← כלים ← תוספים ← התקן תוסף חדש. © OpenStreetMap contributors · Natural Earth.': 'Installation: in Otzaria → Tools → Plugins → Install new plugin. © OpenStreetMap contributors · Natural Earth.',
    'ההדרכה נשמרה (קובץ HTML עם המפה וקישורי ההורדה).': 'The guide was saved (an HTML file with the map and download links).',
    'לדירוג התוסף בחנות': 'Rate the plugin in the store', 'כוכב למפתח בגיטהאב': 'Star the developer on GitHub',
    'נקודות — לחיצה מקרבת': 'Points — click to zoom in', 'קו עירוב בקירוב': 'Approximate eruv line',
    'קו עירוב בקירוב —': 'Approximate eruv line —', 'תחום שבת —': 'Techum Shabbat —', 'גבול עירוב —': 'Eruv border —'
  });
  Object.assign(W, {
    '— הופך את המחשב לאוצריא ו-Word בלבד, כדי ללמוד בלי להתפזר.': '— turns the computer into Otzaria and Word only, to study without distractions.',
    'לא ניתנים להסתרה כאן: כפתורים בשדות החיפוש; קיצורי מקלדת (אפשר לבטל בהגדרות אוצריא ← קיצורי מקשים)': 'Cannot be hidden here: buttons in search fields; keyboard shortcuts (can be disabled in Otzaria settings → Keyboard shortcuts)',
    'חד בדרא, המפתח הראשי של התוסף, השהה את עבודתו, כי היא גזלה מזמן הלימוד. הפיתוח לא נעצר: חיים אליעזר שלמה הצטרף להמשך הפיתוח. ברכות ותודה רבה לו! ומי שעוד רוצה לעזור בפיתוח — מוזמן, הקישורים כאן.': 'Chad Bedera, the plugin\'s main developer, paused his work because it took time from study. Development did not stop: Chaim Eliezer Shlomo joined to continue development. Blessings and many thanks to him! And whoever wants to help with development — you are welcome, links here.',
    'קווי עירוב לעוד ערים (לפי מפות המוקד)': 'Eruv lines for more cities (based on the Hotline maps)',
    'עדכון אוטומטי של הקווים כשהמוקד מעדכן מפה': 'Automatic update of lines when the Hotline updates a map',
    '): המיקום המדויק נמצא ברשת (OpenStreetMap); בלי רשת מוצג הרחוב. פינה:': '): the exact location is found online (OpenStreetMap); offline the street is shown. Corner:',
    'אתר הארגון': 'Organization website', 'אתר עזר מציון': 'Ezer Mizion website', 'אתר עירוב כהלכה (eruv.org.il)': 'Eruv KeHalacha website (eruv.org.il)',
    'דף יצירת קשר באתר מוקד העירוב': 'Contact page on the Eruv Hotline website',
    'מענה הלכתי בענייני עירוב, מפות ואחראים · a83320@gmail.com': 'Halachic answers on eruv, maps and contacts · a83320@gmail.com',
    'מאגר עירובין בארץ: רמת העירוב, מפות גבולות ותחום שבת לפי יישוב': 'Eruv database in Israel: eruv level, border maps and Shabbat boundary by locality',
    'קו המידע לעירובין השכונתיים בבני ברק': 'Information line for neighborhood eruvin in Bnei Brak',
    'עירובי תחומין ותחום שבת: מענה הלכתי טלפוני של רבני הוועד (א׳–ה׳ 14:00–14:30 ו-19:30–21:00), וסידור עירוב תחומין למי שמבקש': 'Eruv techumin and Shabbat boundary: phone halachic answers from the committee rabbis (Sun–Thu 14:00–14:30 and 19:30–21:00), and arranging eruv techumin for those who request',
    'טהרת כהנים: קו מידע (שלוחה * — בית ההוראה, פרטי בתי חולים; 9 ואז 6 — הרשמה לעדכונים). מפות מירון, צפת, חיפה והר הזיתים נשלחות במייל a083132020@gmail.com': 'Taharat Kohanim: information line (extension * — beit hora\'ah, hospital details; 9 then 6 — updates registration). Maps of Meron, Tzfat, Haifa and Mount of Olives are sent by email to a083132020@gmail.com',
    'בחוברת "דרך התחומין" מוזכר שהאגודה מניחה עירוב תחומין ציבורי': 'The booklet "Derech HaTechum" mentions that the association places a public eruv techumin',
    'אתר המדריך לכהנים': 'Kohanim guide website', 'עלון המחלקה לשירותי דת, אתר שערי צדק': 'Religious services department bulletin, Shaare Zedek website',
    'הקו של לינקולנווד–פיטרסון פארק': 'the Lincolnwood–Peterson Park line',
    'תנו לו כוכב בגיטהאב': 'Give him a star on GitHub', 'כיוון תפילה': 'Prayer Direction', 'מקוואות': 'Mikvaot', 'עינים למקרא': 'Einayim LaMikra',
    'שיקגו': 'Chicago', 'עזר מציון': 'Ezer Mizion', 'סניף ראשי': 'Main branch', 'ערבתם': 'Arvatam',
    'עירובין שכונתיים בני ברק': 'Bnei Brak neighborhood eruvin', 'מועצת הרבנים של שיקגו (cRc) — Eruvin': 'Chicago Rabbinical Council (cRc) — Eruvin',
    'לא אומת מול אתר הארגון': 'not verified against the organization website', 'בבנייה, צפי 2028': 'under construction, expected 2028',
    'אוסטריה': 'Austria', 'אוסטרליה': 'Australia', 'אוקראינה': 'Ukraine', 'אורוגוואי': 'Uruguay', 'איטליה': 'Italy', 'ארגנטינה': 'Argentina',
    'ארצות הברית': 'United States', 'בלארוס': 'Belarus', 'בלגיה': 'Belgium', 'ברזיל': 'Brazil', 'בריטניה': 'United Kingdom', 'גיברלטר': 'Gibraltar',
    'דרום אפריקה': 'South Africa', 'הולנד': 'Netherlands', 'הונג קונג': 'Hong Kong', 'הונגריה': 'Hungary', 'ליטא': 'Lithuania', 'מקסיקו': 'Mexico',
    'סלובקיה': 'Slovakia', 'ספרד': 'Spain', 'פולין': 'Poland', 'פורטוגל': 'Portugal', 'צ\'ילה': 'Chile', 'צרפת': 'France', 'קנדה': 'Canada', 'רוסיה': 'Russia', 'שווייץ': 'Switzerland',
    'לפי עלון שירותי הדת: בית החולים בתוך מפת העירוב של ירושלים שבאישור הבד"ץ, ומחובר גם לעירוב השכונתי של בית וגן. יש עירוב חצרות.': 'According to the religious services bulletin: the hospital is inside the Jerusalem eruv map approved by the Beit Din, and is also connected to the neighborhood eruv of Bayit VeGan. There is an eruv chatzerot.'
  });
  Object.assign(W, {
    'קווי עירוב בקירוב לעוד ערים (כעת קרית אתא וחדרה) — כל עיר נבדקת מול מפת המוקד לפני שהיא נכנסת': 'Approximate eruv lines for more cities (currently Kiryat Ata and Hadera) — each city is checked against the Hotline map before it is added',
    'מפת רחובות בלי אינטרנט לכל הערים: יש כבר לחלק מהערים (לשונית "מפה"); השאר מחכה לעזרה': 'Street map offline for all cities: some cities already have one ("Map" tab); the rest are waiting for help',
    'עדכון מתוך התוסף בזמן ריצה — אחרי שאוצריא תפתח את הכתובות (בקשה הוכנה)': 'Update from inside the plugin at runtime — after Otzaria opens the addresses (request prepared)',
    'סיווג רמות עירוב (חצר / שכונתי / עירוני) — רק עם מקור מהמוקד': 'Eruv level classification (courtyard / neighborhood / city) — only with a source from the Hotline',
    'קווי עירוב חדים (וקטור/SVG) מעל מפת רחובות, משכבת העירוב של GovMap — מחייב הרצה מישראל': 'Sharp eruv lines (vector/SVG) over the street map, from the GovMap eruv layer — requires running from Israel',
    'עירובין נוספים בחו"ל, ועוד בתי חולים בחו"ל — רק ממקור רשמי': 'More eruvin abroad, and more hospitals abroad — from official sources only',
    'תחום שבת לבתי חולים נוספים (שערי צדק, הדסה, לניאדו ועוד) — רק ממקור מוסמך': 'Shabbat boundary for more hospitals (Shaare Zedek, Hadassah, Laniado and more) — from an authoritative source only',
    'תרגום מלא לאנגלית (כעת רק ממשק, ערים ובתי חולים)': 'Full English translation (currently only the interface, cities and hospitals)',
    'בדיקה אם המיקום שלי בתוך העירוב (כעת: בדיקת כתובת שמחפשים, בערים שיש להן קו)': 'Check whether my location is inside the eruv (currently: checking a searched address, in cities that have a line)',
    'מפות לשכונות חסרות (פרדס כץ, קרית הרצוג ועוד) — פנייה למוקד העירוב': 'Maps for missing neighborhoods (Pardes Kats, Kiryat Herzog and more) — request to the Eruv Hotline',
    'מראי מקום לפי עיר בתוך חוברות "דרך התחומין" (קפיצה לעמוד העיר)': 'References by city inside the "Derech HaTechum" booklets (jump to the city page)'
  });
  Object.assign(W, {
    'כיוון לירושלים, בתי כנסת, רחובות, דרכים ונהרות': 'Direction to Jerusalem, synagogues, streets, roads and rivers',
    'מקוואות נשים, גברים וכלים ומסלול הליכה': 'Mikvaot for women, men and vessels, with a walking route',
    'מקומות מהתנ״ך ומחז״ל, לפי תקופות': 'Places from Tanach and Chazal, by period',
    'עלון תיקוני עירובין': 'Tikunei Eruvin bulletin', 'מוצרים לרכישה': 'Products for sale', 'תרומות': 'Donations', 'שיעורים': 'Lectures', 'מאגר ספרים': 'Book collection', 'יצירת קשר': 'Contact',
    'ערי העירוב במפה': 'Eruv cities on the map',
    'בחלק מהערים (קרית אתא, חדרה) קו העירוב משורטט על המפה בקירוב, מתוך מפת המוקד. חיפוש כתובת מראה אם היא בתוך הקו, סמוכה לו או מחוצה לו. הקובע תמיד: המפה המקורית של המוקד והאחראי המקומי.': 'In some cities (Kiryat Ata, Hadera) the eruv line is drawn approximately on the map, from the Hotline map. An address search shows whether the address is inside the line, near it or outside it. The original Hotline map and the local contact are always decisive.',
    'עט — שרטוט ידני': 'Pen — draw by hand',
    'כפתור העט פותח סרגל קטן: קו או שטח, ביטול נקודה (Ctrl+Z), ניקוי, צבע ושמירה (Enter). השרטוט נשמר כשכבה שנטענת לבד וכקובץ GeoJSON.': 'The pen button opens a small toolbar: line or area, undo point (Ctrl+Z), clear, color and save (Enter). The drawing is saved as a layer that loads by itself, and as a GeoJSON file.',
    'ערי עירוב במפה': 'Eruv cities on the map',
    'לחיצה על נקודה פותחת כרטיס עם הפרטים וכפתור "פתיחת העיר", וניווט ב-Waze או ב-Google Maps. ✕ סוגר את הכרטיס.': 'Clicking a point opens a card with the details, an "Open the city" button, and navigation with Waze or Google Maps. ✕ closes the card.',
    'כל נקודה היא עיר עם מפות עירוב (מיקום בקירוב). "פתיחת העיר" מציגה את מפות מוקד העירוב והאחראים.': 'Each point is a city with eruv maps (approximate location). "Open the city" shows the Eruv Hotline maps and the contacts.'
  });
  // ביטויים עם מספרים או עם חלקים משתנים
  if (window.SITE && window.SITE.id === 'com.hadabadra.tahorat-kohanim') Object.assign(W, { 'אזור': 'Area', 'במפה': 'On the map' });
  const P = [
    [/^הורדת רחובות: (.+)$/, (m, a) => 'Download streets: ' + (window.STREET_CITIES && window.STREET_CITIES[a] ? window.STREET_CITIES[a].en : a)],
    [/^(\d+) מפות$/, '$1 maps'], [/^(\d+) מפות · (\d+) שכונות$/, '$1 maps · $2 neighborhoods'], [/^אחראים בלבד · (\d+) שכונות$/, 'Contacts only · $1 neighborhoods'],
    [/^(\d+) אחראים$/, '$1 contacts'], [/^(.+) · מידע לשבת$/, (m, a) => (W[a] || a) + ' · Shabbat info'],
    [/^· עמ['׳] (\d+)[–-](\d+)$/, '· p. $1–$2'], [/^· עמ['׳] (\d+)$/, '· p. $1'], [/^· המשך מעמוד (\d+)$/, '· Continue from page $1'],
    [/^עמוד (\d+) מתוך (\d+)$/, 'Page $1 of $2'], [/^עמודים (\d+)[–-](\d+)$/, 'Pages $1–$2'], [/^(\d+) עמודים$/, '$1 pages'],
    [/^גבולות עירוב · (.+)$/, (m, a) => 'Eruv Borders · ' + (W[a] || a)], [/^עמודים · (.+)$/, (m, a) => 'Pages · ' + a], [/^מקור: (.+)$/, (m, a) => 'Source: ' + (tr(a) || W[a] || a)],
    [/^העמודים של (.+), כמו באתר — בלי אינטרנט$/, (m, a) => 'The ' + (W[a] || a) + ' pages, as on the website — offline'],
    [/^ממשק האתר של (.+)$/, (m, a) => (W[a] || a) + ' website interface'],
    [/^(\d+) מפות ו[־-](\d+) אחראים ב[־-](\d+) ערים\. בחרו עיר או חפשו שכונה, רחוב או שם רב\.$/, '$1 maps and $2 contacts in $3 cities. Choose a city or search for a neighborhood, street or rabbi.'],
    [/^יומן שינויים · גרסה (.+)$/, 'Changelog · version $1'], [/^הנתונים עודכנו ב[־-](.+)\.$/, 'Data updated $1.'],
    [/^(?=.*(?:מפות|אזורים|חוברות))\d+ (?:מפות|אזורים|חוברות)(?: · \d+ (?:מפות|אזורים|חוברות))*$/, m => m.replace(/(\d+) (מפות|אזורים|חוברות)/g, (x, n, k) => n + ' ' + ({ 'מפות': 'map', 'אזורים': 'area', 'חוברות': 'booklet' })[k] + (n === '1' ? '' : 's'))],
    [/^⚠ לא מעודכן$/, '⚠ Not updated'], [/^המפה נוספה ל(.+)$/, (m, a) => 'The map was added to ' + (W[a] || a)], [/^נבחר: (.+)$/, 'Selected: $1'],
    [/^(.+) — תחום שבת$/, (m, a) => (W[a] || a) + ' — Techum Shabbat'],
    // ── 3.4.x: ביטויים דינמיים ומחרוזות מורכבות ──
    [/^(\d+) מפות עירוב · (\d+) שכונות עם אחראי$/, '$1 eruv maps · $2 neighborhoods with a contact'],
    [/^(\d+) מפות עירוב$/, '$1 eruv maps'], [/^(\d+) שכונות עם אחראי$/, '$1 neighborhoods with a contact'], [/^(\d+) שכונות$/, '$1 neighborhoods'],
    [/^(.+?) · עמ['׳] (\d+)[–-](\d+)$/, (m, a, b, c) => (W[a] || a) + ' · p. ' + b + '–' + c],
    [/^(.+?) · עמ['׳] (\d+)$/, (m, a, b) => (W[a] || a) + ' · p. ' + b],
    [/^(\d+) עמודים(?: · (.+))?$/, (m, a, b) => a + ' pages' + (b ? ' · ' + (W[b.trim()] || b) : '')],
    [/^מסלול הליכה(?: אל (.+?))?: (.+) · כ-(\d+) דקות$/, (m, a, b, c) => 'Walking route' + (a ? ' to ' + a : '') + ': ' + b + ' · about ' + c + ' minutes'],
    [/^([\d.,]+) ק"מ$/, '$1 km'], [/^([\d.,]+) מ['׳]$/, '$1 m'],
    [/^(\d+) נק׳(?: · (.+))?$/, (m, a, b) => a + ' pts' + (b ? ' · ' + b : '')],
    [/^הדרכה · שלב (\d+) מתוך (\d+)$/, 'Guide · step $1 of $2'], [/^צבע (\d+)$/, 'Color $1'],
    [/^(.+) · (\d+) מפות$/, (m, a, b) => (W[a] || a) + ' · ' + b + ' maps'],
    [/^(\d+) מקומות ב[־-](\d+) ארצות\.[\s\S]*$/, (m, a, b) => a + ' places in ' + b + ' countries. Cities, states and neighborhoods with an eruv, with contacts and official sources where available.'],
    [/^(\d+) ספרים וחוברות להורדה מאתר מוקד העירוב \(נפתחים בדפדפן\)\.$/, '$1 books and booklets to download from the Eruv Hotline website (open in the browser).'],
    [/^עותק של (\d+) עמודים מ-(.+) בתוך התוסף \(נאסף (.+)\)\.$/, (m, a, b, c) => 'A copy of ' + (a === '1' ? 'one page' : a + ' pages') + ' from ' + b + ' inside the plugin (collected ' + c + ').'],
    [/^עותק של האתר (.+) בתוך התוסף "(.+)" \(נאסף (.+)\), בלי אינטרנט\. מפות וחוברות נפתחות במציג של התוסף; קישורים חיצוניים — רק כשיש אינטרנט\.$/, (m, a, b, c) => 'A copy of the website ' + a + ' inside the plugin "' + (W[b] || b) + '" (collected ' + c + '), offline. Maps and booklets open in the plugin viewer; external links — only when online.'],
    [/^ממשק האתר: עותק של (\d+) עמודים מ-(.+) בתוך התוסף \(נאסף (.+)\)\.$/, (m, a, b, c) => 'Website interface: a copy of ' + a + ' pages from ' + b + ' inside the plugin (collected ' + c + ').'],
    [/^גבולות עירוב ([\d.]+) · מאת[\s\S]*$/, (m, v) => 'Eruv Borders ' + v + ' · by the plugin authors. The maps and contact list are from the Eruv Hotline, with their permission. For kashrut information and a check before Shabbat — see the "Halachic info" button.'],
    [/^בוצע חלקית \(1\.9\.0\): (\d+) עירובים משורטטים בקירוב מתוך מפות המוקד — ([\s\S]+?)\. השכבה "(.+?)" בלשונית המפה, עם קישור למפה המקורית ולאחראי\. ערים נוספות יתווספו בהדרגה\.$/, (m, n, cities, layer) => 'Partly done (1.9.0): ' + n + ' eruvin drawn approximately from the Hotline maps — ' + cities.split(',').map(x => (W[x.trim()] || x.trim())).join(', ') + '. The layer "' + (W[layer] || layer) + '" is in the map tab, with a link to the original map and the contact. More cities will be added gradually.'],
    [/^בוצע חלקית \(1\.9\.0\): חיפוש כתובת[\s\S]*$/, 'Partly done (1.9.0): searching an address with a house number on the map shows whether it is inside the eruv line, near the border or outside it — in cities that have a line. The original map and the contact are always decisive.'],
    [/^בוצע חלקית: גרסה חדשה בכל שבוע[\s\S]*$/, 'Partly done: a new version every week in which the sources changed, and from 1.9.0 — if the Hotline replaces a map that has a line, the line is removed automatically until it is redrawn (so an old line is not shown). Later: pulling from inside the plugin, when Otzaria allows it.'],
    [/^\.\s*יש הבדלים בדרגות הכשרות[\s\S]*$/, '. Kashrut levels differ between places and change from time to time; the contacts and the Hotline can clarify. Kashrut responsibility everywhere is on the local contact, not on the national Hotline.'],
    [/^לפני שבת יש לוודא[\s\S]*שנותן מענה הלכתי בטלפון$/, 'Before Shabbat, confirm that the eruv is valid and ask a rabbi about any doubt. The Eruv Hotline 054-8483320 gives halachic answers by phone.'],
    [/^© כל הזכויות שמורות — (.+)$/, (m, rest) => '© All rights reserved — ' + rest.replace(/^גבולות עירוב/, 'Eruv Borders').replace(', תוסף לאוצריא מאת ', ', an Otzaria plugin by ').replace(', תוסף לאוצריא', ', an Otzaria plugin').replace('(חד בדרא)', '(Chad Bedera)')],
    [/^להורדת התוסף: חנות התוספים (.+)$/, 'To download the plugin: plugin store $1'],
    [/^גבולות עירוב · (.+)$/, (m, a) => 'Eruv Borders · ' + (W[a] || a)],
    [/^המפה נוספה ל(.+)$/, (m, a) => 'The map was added to ' + (W[a] || a)],
    [/^(\d+) נקודות — לחיצה מקרבת$/, '$1 points — click to zoom in'],
    [/^(\d+) מפות ו[־-](\d+) אחראים, בלי צורך באינטרנט\.$/, '$1 maps and $2 contacts, no internet needed.'],
    [/^, באישורם\.[\s\S]*מידע על כשרות ובירור לפני שבת — בכפתור "מידע הלכתי"\.$/, ', with their permission. For kashrut information and a check before Shabbat — see the "Halachic info" button.'],
    [/^הרחובות של (\d+) ערים מובנים בתוסף ונטענים לבד כשמתקרבים לעיר בזום, בלי אינטרנט\. לעיר אחרת: טעינת קובץ רחובות\.$/, 'The streets of $1 cities are built into the plugin and load by themselves when you zoom in near a city, offline. For another city: load a streets file.'],
    [/^קו עירוב בקירוב — (.+)$/, (m, a) => 'Approximate eruv line — ' + (W[a.split(' · ')[0]] || a.split(' · ')[0]) + a.slice(a.split(' · ')[0].length).replace(' · המקור: מפת מוקד העירוב · בירורים: ', ' · Source: Eruv Hotline map · Questions: ')],
    [/^אתר הארגון(?: \(([^)]+)\))?(?:, (.+))?$/, (m, host, date) => 'Organization website' + (host ? ' (' + host + ')' : '') + (date ? ', ' + date : '')],
    [/^אתר cRc \((.+)\)$/, (m, a) => 'cRc website (' + (W[a] || a) + ')'],
    [/^אתר המועצה הדתית (.+)$/, (m, a) => (W[a] || a) + ' Religious Council website'],
    [/^אתר המועצה המקומית (.+)$/, (m, a) => (W[a] || a) + ' Local Council website'],
    [/^לפי דיווח משתמש \(#(\d+)\)(?: — (.+))?$/, (m, n, rest) => 'According to user report (#' + n + ')' + (rest ? ' — ' + (W[rest] || rest) : '')],
    [/^עלון "ערבתם" ואתר עירוב כהלכה; דיווח משתמש \(#(\d+)\)$/, 'Arvatam bulletin and Eruv KeHalacha website; user report (#$1)'],
    [/^מיקומי הערים בקירוב\.\s*(?:קווי העירוב המשורטטים \(([^)]+)\) הם קירוב בלבד, מתוך מפות המוקד — לא לסמוך עליהם להלכה\.\s*)?המפות עצמן הן התמונות של מוקד העירוב \(בלשונית "רשימה"\)\.$/, (m, cities) => 'City locations are approximate. ' + (cities ? 'The drawn eruv lines (' + cities.split(',').map(x => (W[x.trim()] || x.trim())).join(', ') + ') are approximate only, from the Hotline maps — do not rely on them for halacha. ' : '') + 'The maps themselves are the Eruv Hotline images (in the "List" tab).'],
    [/^(\d+) ערים$/, '$1 cities'],
    [/^(\d+) אזורים ונקודות$/, '$1 areas and points'],
    [/^לא נמצא "([\s\S]*)"$/, 'Not found: "$1"'],
    [/^([א-ת'׳ ]+) · ([A-Za-z .]+)$/, (m, a, b) => b],
    [/^תוצאות עבור "([\s\S]*)"$/, 'Results for "$1"'],
    [/^(\d+) ערים · (\d+) מפות · (\d+) אחראים · (\d+) חוברות(?: · (\d+) בחו"ל)?$/, (m, c, mp, a, d, x) => c + ' cities · ' + mp + ' maps · ' + a + ' contacts · ' + d + ' booklets' + (x ? ' · ' + x + ' abroad' : '')],
    [/^(\d+) במפה$/, '$1 on the map'],
    [/^מה חדש ב(גבולות עירוב|טהרת כהנים) ([\d.]+)$/, (m, a, v) => 'What\'s new in ' + W[a] + ' ' + v],
    [/^פתיחת התוסף (.+) באותו מקום במפה$/, (m, a) => 'Open the ' + part(a) + ' plugin at the same place on the map'],
    [/^פתיחת (.+) בתוסף (.+)$/, (m, a, b) => 'Open ' + part(a) + ' in the ' + part(b) + ' plugin'],
    [/^בתוסף (.+)$/, (m, a) => 'In the ' + part(a) + ' plugin'],
    [/^(\d+) עירובים · (.+)$/, (m, n, list) => n + ' eruvin · ' + list.split(',').map(x => part(x.trim())).join(', ')],
    // כפתורים עם סמל לפני או אחרי המילה (מציג החוברות)
    [/^([^א-תA-Za-z0-9\s"'(]{1,2}) (.+)$/, (m, i, a) => W[a] ? i + ' ' + W[a] : m],
    [/^(.+) ([^א-תA-Za-z0-9\s"').:?!]{1,2})$/, (m, a, i) => W[a] ? W[a] + ' ' + i : m],
    [/^(.+?) · (.+)$/, (m, a, b) => { const x = a.trim(), y = b.trim(), tx = part(x), ty = part(y); return (tx === x && ty === y) ? m : tx + ' · ' + ty; }],
    [/^(.+?) \(([^()]+)\)$/, (m, a, b) => { const x = a.trim(), y = b.trim(), tx = part(x), ty = part(y); return (tx === x && ty === y) ? m : tx + ' (' + ty + ')'; }],
    // כותרת עם מקף (שמות חוברות) מתורגמת רק כששני הצדדים ידועים, כדי לא לערבב שפות
    [/^(.+?) — (.+)$/, (m, a, b) => { const x = a.trim(), y = b.trim(), tx = part(x), ty = part(y); return (tx === x || ty === y) ? m : tx + ' — ' + ty; }]
  ];
  // ── בחירת השפה ─────────────────────────────────────────────
  function readChoice() {
    let v = null;
    try { v = localStorage.getItem(KEY); } catch (e) {}
    return CHOICES.indexOf(v) >= 0 ? v : 'auto';
  }
  const norm = v => (v && /^en\b|^en[-_]/i.test(String(v))) ? 'en' : 'he';
  let choice = readChoice();
  let lang = 'he';                       // השפה הפעילה בפועל
  let detected = null;                   // תשובת אוצריא, נשמרת לשאילתות חוזרות
  let bootPayload = null;

  function detectSync() {
    if (detected) return detected;
    const bp = bootPayload || {};
    const raw = (bp.app && (bp.app.language || bp.app.locale)) || bp.locale || bp.language;
    if (raw) { detected = norm(raw); return detected; }
    return null;
  }
  // async: app.getLocale. בלי אוצריא (תצוגה מקדימה בדפדפן) — לפי שפת הדפדפן.
  async function detectAsync() {
    const sync = detectSync();
    if (sync) return sync;
    if (window.Otzaria && typeof Otzaria.call === 'function') {
      try {
        const res = await Otzaria.call('app.getLocale');
        const d = (res && res.data) || res;
        const raw = (d && (d.locale || d.language)) || (typeof d === 'string' ? d : null);
        if (raw) { detected = norm(raw); return detected; }
      } catch (e) {}
      detected = 'he';                   // אוצריא בלי app.getLocale — עברית (לא מניחים אנגלית)
      return detected;
    }
    detected = norm(navigator.language);
    return detected;
  }
  const tr = s => {
    const t = String(s == null ? '' : s).trim(); if (!t || !/[א-ת]/.test(t)) return null;
    if (W[t]) return String(s).replace(t, W[t]);
    for (const [re, to] of P) if (re.test(t)) { const out = t.replace(re, to); if (out !== t) return String(s).replace(t, out); }
    return null;
  };
  const part = x => W[x] || tr(x) || x;
  const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
  // "רחובות" היא גם העיר Rehovot וגם "Streets": בפקדי המפה זו "Streets", ובכל מקום אחר — שם העיר
  const STREETS_UI = '[data-mu-mode="streets"],.mu-row .mu-t,.mu-guide h3';
  function trNode(n) {
    const p = n.parentElement;
    if (p) {
      if (p.closest('textarea,script,style,pre,.no-i18n')) return;
      // קטע ממילה שהודגשה בחיפוש (<mark>) לא מתורגם לבדו
      const m = p.closest('mark'), box = m ? m.parentElement : p;
      const hit = m || box.querySelector(':scope > mark');
      if (hit && box.textContent.trim() !== hit.textContent.trim()) return;
    }
    let r = tr(n.nodeValue);
    if (p && n.nodeValue.trim() === 'רחובות' && p.closest(STREETS_UI)) r = n.nodeValue.replace('רחובות', 'Streets');
    if (r !== null && r !== n.nodeValue) n.nodeValue = r;
  }
  function apply(root) {
    if (lang !== 'en' || !root) return;
    if (root.nodeType === 3) { trNode(root); return; }
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
    for (const n of nodes) trNode(n);
    const els = root.querySelectorAll ? [root, ...root.querySelectorAll('[title],[placeholder],[aria-label],[alt]')] : [];
    for (const el of els) for (const a of ATTRS) { const v = el.getAttribute(a); if (v) { const r = tr(v); if (r !== null && r !== v) el.setAttribute(a, r); } }
  }
  let observer = null;
  function applyEnglish() {
    lang = 'en';
    try {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
      const tt = tr(document.title); if (tt) document.title = tt;
      if (!document.getElementById('i18nDir')) {   // בחלון "מה חדש": כל פסקה בכיוון השפה שלה
        const st = document.createElement('style'); st.id = 'i18nDir';
        st.textContent = 'html[lang="en"] .hbf-box *{unicode-bidi:plaintext;text-align:start}';
        document.head.appendChild(st);
      }
      apply(document.body);
      if (!observer && typeof MutationObserver !== 'undefined') {
        let busy = false;
        observer = new MutationObserver(ms => {
          if (busy) return; busy = true;
          try {
            for (const m of ms) {
              if (m.type === 'attributes') apply(m.target);
              else if (m.type === 'characterData') apply(m.target);
              else for (const n of m.addedNodes) n.nodeType === 1 ? apply(n) : n.nodeType === 3 && apply(n);
            }
          } finally { busy = false; }
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      }
    } catch (e) { /* תקלה בתרגום לא שוברת את התוסף */ }
    paintLangUi();
  }
  function paintLangUi() {
    const b = document.getElementById('btnLang');
    if (b) {
      b.textContent = lang === 'en' ? 'עב' : 'EN';
      b.title = lang === 'en' ? 'עברית' : 'English';
      b.setAttribute('aria-label', 'English / עברית');
      b.onclick = () => setChoice(lang === 'en' ? 'he' : 'en');
    }
    const sel = document.getElementById('setUiLangSelect');
    if (sel) sel.value = choice;
  }
  function setChoice(v) {
    choice = CHOICES.indexOf(v) >= 0 ? v : 'auto';
    try { localStorage.setItem(KEY, choice); } catch (e) {}
    const next = choice === 'auto' ? detectSync() : choice;
    if (next === null) {                  // 'auto' שעוד לא נפתר — שואלים, והתשובה תחול במקום
      detectAsync().then(() => { if (choice === 'auto') setChoice('auto'); }); // עם התשובה: החלה, או חזרה לעברית
      paintLangUi(); return;
    }
    if (next === lang) { paintLangUi(); return; }
    if (next === 'en') { applyEnglish(); return; }
    // חזרה לעברית: החלפת הטקסט אינה הפיכה, ולכן רענון אחד — רק כשהדף מתורגם, ורק פעם אחת
    try {
      if (document.documentElement.getAttribute('lang') === 'en' && !sessionStorage.getItem(RELOAD_FLAG)) {
        sessionStorage.setItem(RELOAD_FLAG, '1');
        location.reload();
        return;
      }
    } catch (e) {}
    paintLangUi();
  }
  window.ERUV_I18N = { get lang() { return lang; }, get choice() { return choice; }, setChoice, setLang: setChoice, t: s => (lang === 'en' && W[s]) || s };
  // ── שורת "שפת ממשק" בחלון אודות ────────────────────────────
  const ROW_ID = 'setUiLangWrap';
  function langRow() {
    const d = document.createElement('p');
    d.className = 'lang-set'; d.id = ROW_ID;
    d.style.cssText = 'display:flex;align-items:center;gap:.6em;flex-wrap:wrap;margin:0 0 1em';
    d.innerHTML = '<label for="setUiLangSelect" style="font-weight:600">שפת ממשק</label>' +
      '<select id="setUiLangSelect" aria-label="בחירת שפת ממשק" style="font:inherit;padding:.3em .5em;border-radius:.5em;color:var(--color-on-surface);background:var(--color-surface);border:1px solid var(--color-outline)">' +
      '<option value="auto">לפי אוצריא (ברירת מחדל)</option><option value="he">עברית</option><option value="en">English</option></select>';
    return d;
  }
  function injectLangRow() {
    const body = document.getElementById('infoBody');
    if (!body || !body.querySelector('#fbText') || body.querySelector('#' + ROW_ID)) return;   // רק באודות
    body.insertBefore(langRow(), body.firstChild);
    paintLangUi();
  }
  function watchInfoBody() {
    const body = document.getElementById('infoBody');
    if (!body || typeof MutationObserver === 'undefined') return;
    injectLangRow();
    new MutationObserver(() => injectLangRow()).observe(body, { childList: true });
  }
  document.addEventListener('change', e => { if (e.target && e.target.id === 'setUiLangSelect') setChoice(e.target.value); }, true);
  // ── עלייה ─────────────────────────────────────────────────
  function init() {
    paintLangUi();
    try { sessionStorage.removeItem(RELOAD_FLAG); } catch (e) {}
    try { watchInfoBody(); } catch (e) {}
    if (choice === 'he') return;
    if (choice === 'en') { applyEnglish(); return; }
    const sync = detectSync();            // 'auto'
    if (sync === 'en') { applyEnglish(); return; }
    if (sync === 'he') { paintLangUi(); return; }
    detectAsync().then(n => { if (n === 'en' && choice === 'auto') applyEnglish(); else paintLangUi(); });
  }
  if (window.Otzaria && typeof Otzaria.on === 'function') {
    try { Otzaria.on('plugin.boot', p => { bootPayload = p || bootPayload; if (choice === 'auto') { const n = detectSync(); if (n === 'en') applyEnglish(); } }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

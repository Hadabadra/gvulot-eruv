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
    'שני עמודים זה לצד זה': 'Two pages side by side', 'שני עמודים': 'Two pages', 'גלילה רציפה': 'Continuous scroll', 'גלרית תמונות': 'Image gallery',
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
  // ביטויים עם מספרים או עם חלקים משתנים
  const P = [
    [/^הורדת רחובות: (.+)$/, (m, a) => 'Download streets: ' + (window.STREET_CITIES && window.STREET_CITIES[a] ? window.STREET_CITIES[a].en : a)],
    [/^(\d+) מפות$/, '$1 maps'], [/^(\d+) מפות · (\d+) שכונות$/, '$1 maps · $2 neighborhoods'], [/^אחראים בלבד · (\d+) שכונות$/, 'Contacts only · $1 neighborhoods'],
    [/^(\d+) אחראים$/, '$1 contacts'], [/^(.+) · מידע לשבת$/, (m, a) => (W[a] || a) + ' · Shabbat info'],
    [/^· עמ['׳] (\d+)[–-](\d+)$/, '· p. $1–$2'], [/^· עמ['׳] (\d+)$/, '· p. $1'], [/^· המשך מעמוד (\d+)$/, '· Continue from page $1'],
    [/^עמוד (\d+) מתוך (\d+)$/, 'Page $1 of $2'], [/^עמודים (\d+)[–-](\d+)$/, 'Pages $1–$2'], [/^(\d+) עמודים$/, '$1 pages'],
    [/^גבולות עירוב · (.+)$/, (m, a) => 'Eruv Borders · ' + a], [/^עמודים · (.+)$/, (m, a) => 'Pages · ' + a], [/^מקור: (.+)$/, 'Source: $1'],
    [/^העמודים של (.+), כמו באתר — בלי אינטרנט$/, (m, a) => 'The ' + (W[a] || a) + ' pages, as on the website — offline'],
    [/^ממשק האתר של (.+)$/, (m, a) => (W[a] || a) + ' website interface'],
    [/^(\d+) מפות ו[־-](\d+) אחראים ב[־-](\d+) ערים\. בחרו עיר או חפשו שכונה, רחוב או שם רב\.$/, '$1 maps and $2 contacts in $3 cities. Choose a city or search for a neighborhood, street or rabbi.'],
    [/^יומן שינויים · גרסה (.+)$/, 'Changelog · version $1'], [/^הנתונים עודכנו ב[־-](.+)\.$/, 'Data updated $1.'],
    [/^(?=.*(?:מפות|אזורים|חוברות))\d+ (?:מפות|אזורים|חוברות)(?: · \d+ (?:מפות|אזורים|חוברות))*$/, m => m.replace(/(\d+) (מפות|אזורים|חוברות)/g, (x, n, k) => n + ' ' + ({ 'מפות': 'map', 'אזורים': 'area', 'חוברות': 'booklet' })[k] + (n === '1' ? '' : 's'))],
    [/^⚠ לא מעודכן$/, '⚠ Not updated'], [/^המפה נוספה ל(.+)$/, 'The map was added to $1'], [/^נבחר: (.+)$/, 'Selected: $1'],
    [/^(.+) — תחום שבת$/, (m, a) => (W[a] || a) + ' — Techum Shabbat']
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
    for (const [re, to] of P) if (re.test(t)) return String(s).replace(t, t.replace(re, to));
    return null;
  };
  const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
  function apply(root) {
    if (lang !== 'en' || !root) return;
    if (root.nodeType === 3) { const r = tr(root.nodeValue); if (r !== null && r !== root.nodeValue) root.nodeValue = r; return; }
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
    for (const n of nodes) {
      if (n.parentElement && n.parentElement.closest('textarea,script,style,pre,.no-i18n')) continue;
      const r = tr(n.nodeValue); if (r !== null && r !== n.nodeValue) n.nodeValue = r;
    }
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

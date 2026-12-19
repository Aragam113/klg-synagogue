/**
 * Фото разделов. Два источника:
 * 1) Wikimedia Commons со свободной лицензией (автор, лицензия и страница файла — у каждого фото ниже),
 *    файлы `public/media/sections/*` (уменьшены до 1600px);
 * 2) архив общины — фото, которые община передала для сайта (Яндекс Диск «для сайта»), файлы
 *    `public/media/community/*` (уменьшены и обрезаны, EXIF удалён), автор — «Архив общины».
 * Атрибуция — подпись под фото + `public/media/CREDITS.md`. Другие фото без лицензии на сайт не ставятся.
 */
import { assetUrl } from '@/config/demo';

export interface Photo {
  src: string;
  /** Focal point for portrait frames; the originals remain unchanged. */
  position?: string;
  author: string;
  license: string;
  year: string;
  page: string;
  /** Где опубликовано: «Wikimedia Commons» или null (архив общины — ссылка на папку, переданную для сайта). */
  source: string | null;
  alt: { ru: string; en: string; he: string };
}

const C = 'https://commons.wikimedia.org/wiki/File:';

const photo = (
  file: string,
  author: string,
  license: string,
  year: string,
  page: string,
  ru: string,
  en: string,
  he: string
): Photo => ({
  src: assetUrl(`/media/sections/${file}`),
  author,
  license,
  year,
  page: C + page,
  source: 'Wikimedia Commons',
  alt: { ru, en, he },
});

/** Папка «для сайта», которую община передала с фотографиями (Яндекс Диск). */
export const COMMUNITY_ARCHIVE = 'https://disk.yandex.ru/d/IO_DPE3W5m10FA';

/** Фото из архива общины: `public/media/community/<file>`. */
const community = (file: string, year: string, ru: string, en: string, he: string): Photo => ({
  src: assetUrl(`/media/community/${file}`),
  author: 'Архив общины',
  license: 'предоставлено общиной для сайта',
  year,
  page: COMMUNITY_ARCHIVE,
  source: null,
  alt: { ru, en, he },
});

export const PHOTOS: Record<string, Photo> = {
  k1900: photo(
    'k1900.jpg',
    'unknown',
    'Public domain',
    '1900',
    'K%C3%B6nigsberg._Neue_Synagoge_-01.jpg',
    'Новая синагога Кёнигсберга, открытка 1900 года',
    'The New Synagogue of Königsberg, postcard, 1900',
    'בית הכנסת החדש של קניגסברג, גלויה, 1900'
  ),
  k1925: {
    ...photo(
      'k1925.jpg',
      'Dankelmann',
      'Public domain',
      '1925',
      'Syna_Konigsberg_-2a-W.jpg',
      'Синагога на Линденштрассе, 1925',
      'The synagogue on Lindenstrasse, 1925',
      'בית הכנסת ברחוב לינדנשטראסה, 1925'
    ),
    position: '90% center',
  },
  honeyBridge: photo(
    'honey-bridge.jpg',
    'Landsmannschaft Ostpreußen e.V.',
    'CC BY-SA 3.0',
    '—',
    'HonigbrNeuSynagoge.jpg',
    'Медовый мост и Новая синагога, Кёнигсберг',
    'The Honey Bridge and the New Synagogue, Königsberg',
    'גשר הדבש ובית הכנסת החדש, קניגסברג'
  ),
  interior1896: photo(
    'interior-1896.jpg',
    'Landsmannschaft Ostpreußen e.V.',
    'CC BY-SA 3.0',
    '1896–1938',
    'Synagogen_Innenraum.jpg',
    'Интерьер Новой синагоги Кёнигсберга (1896–1938)',
    'Interior of the New Synagogue of Königsberg (1896–1938)',
    'פנים בית הכנסת החדש של קניגסברג (1896–1938)'
  ),
  stone2012: photo(
    'stone-2012.jpg',
    'Avner',
    'CC0',
    '2012',
    'Kenigsberg-place_of_synagogue_1a.jpg',
    'Памятный камень на месте разрушенной синагоги, 2012',
    'Memorial stone on the site of the destroyed synagogue, 2012',
    'אבן זיכרון במקום בית הכנסת שנהרס, 2012'
  ),
  site2016: photo(
    'site-2016.jpg',
    'Uberbufty',
    'CC0',
    '2016',
    'Konigsberg_Synagogue_Construction_Site.jpg',
    'Закладной камень и стройплощадка, август 2016',
    'Foundation stone and construction site, August 2016',
    'אבן הפינה ואתר הבנייה, אוגוסט 2016'
  ),
  build2017: photo(
    'build-2017.jpg',
    'Michael Leiserowitz',
    'CC BY-SA 4.0',
    '2017',
    'New_Koenigsberg_Synagogue_construction_progress_10th._December_2017.jpg',
    'Стройка, 10 декабря 2017',
    'Construction, 10 December 2017',
    'הבנייה, 10 בדצמבר 2017'
  ),
  eve2018: photo(
    'eve-2018.jpg',
    'Emma Cornelia Jerusalem',
    'CC BY-SA 4.0',
    '2018',
    'Rekonstruierte_neue_Synagoge_Kaliningrad_am_Vorabend_der_Er%C3%B6ffnung.jpg',
    'Синагога накануне открытия, 7 ноября 2018',
    'The synagogue on the eve of its opening, 7 November 2018',
    'בית הכנסת ערב פתיחתו, 7 בנובמבר 2018'
  ),
  facade2019: photo(
    'facade-2019.jpg',
    'Zairon',
    'CC BY-SA 4.0',
    '2019',
    'Kaliningrad_Synagoge_1.jpg',
    'Фасад Новой синагоги, 2019',
    'Facade of the New Synagogue, 2019',
    'חזית בית הכנסת החדש, 2019'
  ),
  facade2019b: photo(
    'facade-2019b.jpg',
    'Zairon',
    'CC BY-SA 4.0',
    '2019',
    'Kaliningrad_Synagoge_2.jpg',
    'Синагога на ул. Октябрьской, 2019',
    'The synagogue on Oktyabrskaya St., 2019',
    'בית הכנסת ברחוב אוקטיאברסקאיה, 2019'
  ),
  nightRiver: photo(
    'night-river.jpg',
    'Amber bracelet',
    'CC BY-SA 4.0',
    '2023',
    '%D0%A1%D0%B8%D0%BD%D0%B0%D0%B3%D0%BE%D0%B3%D0%B0_(%D0%9A%D0%B0%D0%BB%D0%B8%D0%BD%D0%B8%D0%BD%D0%B3%D1%80%D0%B0%D0%B4).jpg',
    'Синагога ночью, отражение в Преголе',
    'The synagogue at night reflected in the Pregolya',
    'בית הכנסת בלילה, משתקף בנהר פרגוליה'
  ),
  nightLit: photo(
    'night-lit.jpg',
    'Amber bracelet',
    'CC BY-SA 4.0',
    '2023',
    '%D0%A1%D0%B8%D0%BD%D0%B0%D0%B3%D0%BE%D0%B3%D0%B0_%D0%B2_%D0%9A%D0%B0%D0%BB%D0%B8%D0%BD%D0%B8%D0%BD%D0%B3%D1%80%D0%B0%D0%B4%D0%B5.jpg',
    'Синагога и Медовый мост вечером',
    'The synagogue and the Honey Bridge in the evening',
    'בית הכנסת וגשר הדבש בערב'
  ),
  fromWater: photo(
    'from-water.jpg',
    'Alexander Grebenkov',
    'CC BY 3.0',
    '2021',
    'Kaliningrad_-_Synagogue_view_from_water.jpg',
    'Вид на синагогу с воды',
    'The synagogue seen from the water',
    'בית הכנסת במבט מן המים'
  ),
  fishVillage: photo(
    'fish-village.jpg',
    'Zairon',
    'CC BY-SA 4.0',
    '2019',
    'Kaliningrad_Synagoge_%26_Fischerdorf_1.jpg',
    'Синагога и Рыбная деревня',
    'The synagogue and the Fish Village',
    'בית הכנסת וכפר הדייגים'
  ),
  domeSky: photo(
    'dome-sky.jpg',
    'Kamil Miftakhov',
    'CC BY-SA 4.0',
    '—',
    '%D0%A1%D0%B8%D0%BD%D0%B0%D0%B3%D0%BE%D0%B3%D0%B0_(32895).jpg',
    'Купол синагоги',
    'The dome of the synagogue',
    'כיפת בית הכנסת'
  ),
  domeDarafsh: photo(
    'dome-darafsh.jpg',
    'Darafsh',
    'CC BY-SA 4.0',
    '2024',
    'Kaliningrad_by_Darafsh_13_47_12_881000.jpeg',
    'Синагога, 2024',
    'The synagogue, 2024',
    'בית הכנסת, 2024'
  ),
  winter2025: photo(
    'winter-2025.jpg',
    'Рина Мороз',
    'CC BY-SA 4.0',
    '2025',
    '%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D1%81%D0%B8%D1%80%D0%BE%D1%82%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%B5%D0%B2%D1%80%D0%B5%D0%B9%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BF%D1%80%D0%B8%D1%8E%D1%82%D0%B0_%D0%B8_%D0%B5%D0%B2%D1%80%D0%B5%D0%B9%D1%81%D0%BA%D0%B0%D1%8F_%D1%81%D0%B8%D0%BD%D0%B0%D0%B3%D0%BE%D0%B3%D0%B0_-_%D0%9A%D0%B0%D0%BB%D0%B8%D0%BD%D0%B8%D0%BD%D0%B3%D1%80%D0%B0%D0%B4_-_2025%D0%B3.jpg',
    'Синагога и бывший сиротский приют зимой',
    'The synagogue and the former orphanage in winter',
    'בית הכנסת ובית היתומים לשעבר בחורף'
  ),
  orphanage2025: photo(
    'orphanage-2025.jpg',
    'Masha.Kondrasheva',
    'CC BY-SA 4.0',
    '2025',
    '%D0%97%D0%B4%D0%B0%D0%BD%D0%B8%D0%B5_%D1%81%D0%B8%D1%80%D0%BE%D1%82%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%B5%D0%B2%D1%80%D0%B5%D0%B9%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BF%D1%80%D0%B8%D1%8E%D1%82%D0%B0_%D0%B8_%D0%A1%D0%B8%D0%BD%D0%B0%D0%B3%D0%BE%D0%B3%D0%B0_2025.jpg',
    'Бывший еврейский сиротский приют (ул. Октябрьская, 3) и синагога',
    'The former Jewish orphanage (3 Oktyabrskaya St.) and the synagogue',
    'בית היתומים היהודי לשעבר (אוקטיאברסקאיה 3) ובית הכנסת'
  ),
  evening2024: photo(
    'evening-2024.jpg',
    'Александр Сигачёв',
    'CC BY-SA 4.0',
    '2024',
    'IMG_Kaliningrad_-_New_Synagogue_in_K%C3%B6nigsberg_-_2024-06-11_-_p2.jpg',
    'Синагога вечером, вид сверху',
    'The synagogue in the evening, from above',
    'בית הכנסת בערב, מבט מלמעלה'
  ),

  yantarnyStone: photo(
    'yantarny-stone.jpg',
    'Hans-Christian Kords',
    'CC BY-SA 3.0',
    '2008',
    'Memorial%20at%20Yantarnyj.jpg',
    'Памятный камень жертвам Холокоста в Янтарном, 2008',
    'Holocaust memorial stone in Yantarny, 2008',
    'אבן הזיכרון לקורבנות השואה ביאנטארני, 2008'
  ),

  beckerPark: photo(
    'becker-park.jpg',
    'Rost.galis',
    'CC BY-SA 4.0',
    '—',
    '%D0%9F%D0%B0%D1%80%D0%BA%20%D0%91%D0%B5%D0%BA%D0%BA%D0%B5%D1%80%D0%B0%2001.jpg',
    'Парк имени Морица Беккера в Янтарном',
    'Moritz Becker Park in Yantarny',
    'פארק מוריץ בקר ביאנטארני'
  ),

  mendelsohnHall: photo(
    'mendelsohn-hall.jpg',
    'Bildarchiv Foto Marburg / unknown',
    'CC BY-SA 4.0',
    '1927–1930',
    'K%C3%B6nigsberg%2C%20Friedhof%20der%20Synagogengemeinde%2C%20Innenansicht.jpg',
    'Исторический интерьер траурного зала еврейского кладбища Кёнигсберга',
    'Historic interior of the Königsberg Jewish cemetery mourning hall',
    'צילום היסטורי של פנים אולם ההספדים בבית העלמין היהודי בקניגסברג'
  ),

  // ---- архив общины (Яндекс Диск «для сайта») ----
  dining: {
    src: assetUrl('/media/community/dining.webp'),
    year: '2019',
    author: 'Денис Туголуков / Калининград.Ru',
    license: '©',
    page: 'https://web.archive.org/web/20241217010434/http://sinagoga39.tilda.ws/kosher',
    source: 'страница столовой общины',
    alt: {
      ru: 'Кошерная столовая в здании синагоги',
      en: 'The kosher canteen inside the synagogue',
      he: 'חדר האוכל הכשר בבית הכנסת',
    },
  },
  tourOfficial: {
    src: assetUrl('/media/community/tour-official.webp'),
    year: '2023',
    author: 'Новая синагога Калининграда',
    license: '©',
    page: 'https://web.archive.org/web/20231112133901/https://www.kldsynagogue.com/ekskursii-i-informatsiya-dlya-turistov/ex.webp',
    source: 'kldsynagogue.com',
    alt: {
      ru: 'Экскурсия в молельном зале синагоги',
      en: 'A tour in the synagogue prayer hall',
      he: 'סיור באולם התפילה של בית הכנסת',
    },
  },
  prayer2026: community(
    'prayer.jpg',
    '2026',
    'Утренняя молитва в синагоге',
    'Morning prayer in the synagogue',
    'תפילת שחרית בבית הכנסת'
  ),
  chanukah2025: community(
    'chanukah.jpg',
    '2025',
    'Зажигание ханукальных свечей у витража-розы',
    'Lighting the Chanukah candles by the rose window',
    'הדלקת נרות חנוכה ליד חלון הוורד'
  ),
  concert2024: community(
    'concert.jpg',
    '2024',
    'Концерт ансамбля под руководством Фельдмана в синагоге',
    'A concert by Feldman’s ensemble in the synagogue',
    'קונצרט של ההרכב בניצוחו של פלדמן בבית הכנסת'
  ),
  table2025: community(
    'holiday-table.jpg',
    '2025',
    'Праздничная трапеза для старшего поколения',
    'A holiday meal for the older generation',
    'סעודת חג לבני הגיל השלישי'
  ),
  hallAron2025: community(
    'hall-aron.jpg',
    '2025',
    'Молельный зал: арон а-кодеш и витраж-роза',
    'The prayer hall: the Holy Ark and the rose window',
    'אולם התפילה: ארון הקודש וחלון הוורד'
  ),
  hallRosette2025: community(
    'hall-rosette.jpg',
    '2025',
    'Витраж-роза со звездой Давида в молельном зале',
    'The rose window with the Star of David in the prayer hall',
    'חלון הוורד עם מגן דוד באולם התפילה'
  ),
  museum2025: community(
    'museum-hall.jpg',
    '2025',
    'Экспозиция Еврейского музея в синагоге',
    'The Jewish Museum exhibition in the synagogue',
    'התערוכה של המוזיאון היהודי בבית הכנסת'
  ),
  torah2026: community(
    'torah-dancing.jpg',
    '2026',
    'Праздник с новым свитком Торы',
    'Celebrating with a new Torah scroll',
    'חגיגה עם ספר תורה חדש'
  ),
};

/**
 * Portrait crops for full-height phone frames («Community life» on the home page): 1200×2000, cut from the
 * originals (Commons 3840px wide / community archive — no upscaling) around the subject; same files, same credit.
 */
const tall = (file: string) => assetUrl(`/media/sections/${file}`);
export const PHOTO_TALL: Partial<Record<keyof typeof PHOTOS, string>> = {
  prayer2026: assetUrl('/media/community/prayer-tall.jpg'),
  chanukah2025: assetUrl('/media/community/chanukah-tall.jpg'),
  concert2024: assetUrl('/media/community/concert-tall.jpg'),
  table2025: assetUrl('/media/community/holiday-table-tall.jpg'),
  facade2019: tall('facade-2019-tall.jpg'),
  evening2024: tall('evening-2024-tall.jpg'),
  winter2025: tall('winter-2025-tall.jpg'),
  orphanage2025: tall('orphanage-2025-tall.jpg'),
};

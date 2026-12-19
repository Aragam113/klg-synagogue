import { PHOTOS } from '@/content';

const IDS = ['prayer2026', 'torah2026', 'chanukah2025', 'concert2024', 'table2025', 'museum2025'];
/** The two repeated halves form a seamless loop; no interaction or additional information. */
export const CommunityPhotoBackground = () => (
  <div className="community-photo-bg" aria-hidden>
    {[0, 1].map((col) => (
      <div className="community-photo-bg__column" key={col}>
        {[0, 1].map((copy) => (
          <div className="community-photo-bg__set" key={copy}>
            {IDS.slice(col * 3, col * 3 + 3).map((id) => (
              <img key={id} src={PHOTOS[id]?.src} alt="" decoding="async" />
            ))}
          </div>
        ))}
      </div>
    ))}
  </div>
);

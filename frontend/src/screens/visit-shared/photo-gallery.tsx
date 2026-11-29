import { useState } from 'react';

import { PHOTOS } from '@/content';
import type { Lang } from '@/i18n/lang';
import { useLang } from '@/i18n/use-lang';
import { Lightbox } from '@/screens/album/lightbox';
import { useLightbox } from '@/screens/album/use-lightbox';
import type { Photo } from '@/store/api/content';
import { Button, Link } from '@/ui/kit';

export const sectionPhotoSrc = (file: string | null): string | undefined => file ?? undefined;

/** The same captions and attribution are used in previews and in the full-size viewer. */
export const sectionPhotos = (ids: readonly string[], lang: Lang): Photo[] =>
  ids
    .filter((id) => PHOTOS[id])
    .map((id) => {
      const p = PHOTOS[id];
      return {
        id,
        file: p.src,
        caption: p.alt[lang],
        credit: [p.author === 'unknown' ? null : p.author, p.license, p.page]
          .filter(Boolean)
          .join(' · '),
        fallback: false,
      };
    });

/** A short contact sheet opens the complete collection, with the existing accessible photo viewer. */
export const PhotoGallery = ({ ids }: { ids: string[] }) => {
  const { t, lang, dir } = useLang('sections');
  const [expanded, setExpanded] = useState(false);
  const photos = sectionPhotos(ids, lang);
  const { open, onOpen, onStep } = useLightbox(photos.length, dir);
  const visible = expanded ? photos : photos.slice(0, 6);
  return (
    <div className="sx-photo-gallery">
      <div className="sx-photo-grid" data-visit-gallery>
        {visible.map((photo, i) => (
          <figure key={photo.id}>
            <button
              type="button"
              className="sx-photo-open"
              onClick={() => onOpen(i)}
              aria-label={photo.caption ?? undefined}
            >
              <img src={photo.file} alt={photo.caption ?? ''} loading="lazy" />
              <span className="sx-photo-open__zoom" aria-hidden>
                ↗
              </span>
            </button>
            <figcaption>{photo.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="sx-gallery-actions">
        {!expanded && photos.length > visible.length ? (
          <Button variant="light" onPress={() => setExpanded(true)} arrow>
            {t('galleryAll', { count: photos.length })}
          </Button>
        ) : null}
        <Link href="/gallery">
          {t('galleryAlbums')} <span aria-hidden>↗</span>
        </Link>
      </div>
      <details className="sx-photo-credits">
        <summary>{t('photoCredits')}</summary>
        <ul>
          {photos.map((photo) => (
            <li key={photo.id}>
              <Link href={PHOTOS[photo.id].page}>
                {photo.caption} — {photo.credit?.split(' · ').slice(0, -1).join(' · ')}
              </Link>
            </li>
          ))}
        </ul>
      </details>
      {open !== null ? (
        <Lightbox
          photos={photos}
          index={open}
          onClose={() => onOpen(null)}
          onStep={onStep}
          resolveSrc={sectionPhotoSrc}
        />
      ) : null}
    </div>
  );
};

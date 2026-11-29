import { useRef } from 'react';

import { PHOTOS } from '@/content';
import { useLang } from '@/i18n/use-lang';
import { Lightbox } from '@/screens/album/lightbox';
import { useLightbox } from '@/screens/album/use-lightbox';
import { Reveal, useScrollProgress } from '@/ui/motion';

import { sectionPhotos, sectionPhotoSrc } from '../visit-shared/photo-gallery';

import { TIMELINE_PHOTOS } from './model';

/** Dates remain a compact reading path; the illustrated milestones open as full-size postcards. */
export const Timeline = ({ items }: { items: { date: string; text: string }[] }) => {
  const { t, lang, dir } = useLang('sections');
  const ref = useRef<HTMLOListElement>(null);
  useScrollProgress(ref, { cssOnly: true });
  const ids = items.map((it) => TIMELINE_PHOTOS[it.date]).filter(Boolean);
  const photos = sectionPhotos(ids, lang);
  const { open, onOpen, onStep } = useLightbox(photos.length, dir);
  return (
    <>
      <ol ref={ref} className="sx-timeline">
        {items.map((it, i) => {
          const id = TIMELINE_PHOTOS[it.date];
          const photo = id ? PHOTOS[id] : undefined;
          return (
            <Reveal
              as="li"
              key={it.date}
              delay={(i % 4) * 0.05}
              className={'sx-timeline__item' + (photo ? ' sx-timeline__item--photo' : '')}
            >
              <span className="sx-timeline__date">{it.date}</span>
              <p className="sx-timeline__text">{it.text}</p>
              {photo ? (
                <button
                  type="button"
                  className="sx-timeline__photo"
                  onClick={() => onOpen(ids.indexOf(id))}
                  aria-label={t('viewPhoto', { title: photo.alt[lang] })}
                >
                  <img src={photo.src} alt={photo.alt[lang]} loading="lazy" />
                  <span aria-hidden>↗</span>
                </button>
              ) : null}
            </Reveal>
          );
        })}
      </ol>
      {open !== null ? (
        <Lightbox
          photos={photos}
          index={open}
          onClose={() => onOpen(null)}
          onStep={onStep}
          resolveSrc={sectionPhotoSrc}
        />
      ) : null}
    </>
  );
};

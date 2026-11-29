import { useRef } from 'react';

import { PHOTOS } from '@/content';
import { useLang } from '@/i18n/use-lang';
import { Lightbox } from '@/screens/album/lightbox';
import { useLightbox } from '@/screens/album/use-lightbox';
import { Reveal, useScrollProgress } from '@/ui/motion';

import { sectionPhotos, sectionPhotoSrc } from '../visit-shared/photo-gallery';

import { TIMELINE_PHOTOS } from './model';

/** Archive photographs stay at their milestone; opening one never reflows the reading rail. */
export const Timeline = ({ items }: { items: { date: string; text: string }[] }) => {
  const { t, lang, dir } = useLang('sections');
  const ref = useRef<HTMLOListElement>(null);
  useScrollProgress(ref, { cssOnly: true });
  const ids = items.map((it) => TIMELINE_PHOTOS[it.date]).filter((id) => PHOTOS[id]);
  const photos = sectionPhotos(ids, lang);
  const { open, onOpen, onStep } = useLightbox(photos.length, dir);
  return (
    <div className="sx-history-explorer">
      <ol ref={ref} className="sx-timeline">
        {items.map((it, i) => {
          const index = ids.indexOf(TIMELINE_PHOTOS[it.date]);
          const photo = photos[index];
          return (
            <Reveal as="li" key={it.date} delay={(i % 4) * 0.05} className="sx-timeline__item">
              <div className="sx-timeline__entry">
                <span className="sx-timeline__date">{it.date}</span>
                <div className="sx-timeline__body">
                  <p className="sx-timeline__text">{it.text}</p>
                  {photo ? (
                    <figure className="sx-timeline__illustration">
                      <button
                        type="button"
                        className="sx-timeline__photo"
                        onClick={() => onOpen(index)}
                        aria-label={t('viewPhoto', { title: photo.caption })}
                      >
                        <img
                          src={photo.file ?? undefined}
                          alt={photo.caption ?? ''}
                          loading="lazy"
                          width={280}
                          height={180}
                        />
                        <span aria-hidden>↗</span>
                      </button>
                      <figcaption>
                        {photo.caption}
                        <button
                          type="button"
                          className="sx-timeline__view"
                          onClick={() => onOpen(index)}
                        >
                          {t('timelinePhoto')} <span aria-hidden>↗</span>
                        </button>
                      </figcaption>
                    </figure>
                  ) : null}
                </div>
              </div>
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
    </div>
  );
};

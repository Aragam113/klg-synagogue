import { useRef, useState } from 'react';

import { PHOTOS } from '@/content';
import { useLang } from '@/i18n/use-lang';
import { Lightbox } from '@/screens/album/lightbox';
import { useLightbox } from '@/screens/album/use-lightbox';
import { Reveal, useScrollProgress } from '@/ui/motion';

import { sectionPhotos, sectionPhotoSrc } from '../visit-shared/photo-gallery';

import { TIMELINE_PHOTOS } from './model';

/** A reading rail and a linked archive panel; on a phone the selected image sits at its date. */
export const Timeline = ({ items }: { items: { date: string; text: string }[] }) => {
  const { t, lang, dir } = useLang('sections');
  const ref = useRef<HTMLOListElement>(null);
  useScrollProgress(ref, { cssOnly: true });
  const illustrated = items.filter((it) => PHOTOS[TIMELINE_PHOTOS[it.date]]);
  const ids = illustrated.map((it) => TIMELINE_PHOTOS[it.date]);
  const photos = sectionPhotos(ids, lang);
  const [selected, setSelected] = useState(0);
  const { open, onOpen, onStep } = useLightbox(photos.length, dir);
  const preview = (className: string, id: string) => {
    const photo = photos[selected];
    if (!photo) return null;
    return (
      <figure className={className} id={id}>
        <p className="sx-timeline-preview__label">{t('timelineArchive')}</p>
        <span className="sx-timeline-preview__date">{illustrated[selected].date}</span>
        <button
          type="button"
          className="sx-timeline__photo"
          onClick={() => onOpen(selected)}
          aria-label={t('viewPhoto', { title: photo.caption })}
        >
          <img src={photo.file ?? undefined} alt={photo.caption ?? ''} loading="lazy" />
          <span aria-hidden>↗</span>
        </button>
        <figcaption>{photo.caption}</figcaption>
      </figure>
    );
  };
  return (
    <div className="sx-history-explorer">
      <ol ref={ref} className="sx-timeline">
        {items.map((it, i) => {
          const id = TIMELINE_PHOTOS[it.date];
          const photo = id ? PHOTOS[id] : undefined;
          const index = ids.indexOf(id);
          const active = index === selected;
          const content = (
            <>
              <span className="sx-timeline__date">{it.date}</span>
              <span className="sx-timeline__text">
                {it.text}
                {photo ? (
                  <span className="sx-timeline__hint">
                    {t('timelinePhoto')} <span aria-hidden>↗</span>
                  </span>
                ) : null}
              </span>
            </>
          );
          return (
            <Reveal as="li" key={it.date} delay={(i % 4) * 0.05} className="sx-timeline__item">
              {photo ? (
                <button
                  type="button"
                  className="sx-timeline__choose"
                  aria-expanded={active}
                  aria-controls={
                    active ? 'timeline-preview timeline-inline-' + i : 'timeline-preview'
                  }
                  onClick={() => setSelected(index)}
                  data-selected={active}
                >
                  {content}
                </button>
              ) : (
                <div className="sx-timeline__entry">{content}</div>
              )}
              {photo && active ? preview('sx-timeline__inline', 'timeline-inline-' + i) : null}
            </Reveal>
          );
        })}
      </ol>
      <aside className="sx-timeline-archive" aria-label={t('timelineArchive')} aria-live="polite">
        {preview('sx-timeline-preview', 'timeline-preview')}
      </aside>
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

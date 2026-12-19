import { useLang } from '@/i18n/use-lang';
import { Figure, SourceLink } from '@/screens/visit-shared/ui';
import { Link, Text } from '@/ui/kit';

import { PLACES, REGIONAL } from './data';

/** One catalogue for the excursions overview and the full heritage page. */
export const PlacesCollection = ({ compact = false }: { compact?: boolean }) => {
  const { lang, t } = useLang('sections');
  return (
    <div className={'places-grid' + (compact ? ' places-grid--compact' : '')}>
      {PLACES.map((place, i) => (
        <article className="place-card" key={place.id} id={compact ? undefined : place.id}>
          {!compact && place.photo ? (
            <Figure id={place.photo} ratio="4 / 3" />
          ) : (
            <span className="place-card__number" aria-hidden>
              {String(i + 1).padStart(2, '0')}
            </span>
          )}
          <div>
            <p className="eyebrow">{place[lang][1]}</p>
            <h2>{place[lang][0]}</h2>
            <Text>{place[lang][2]}</Text>
            <div className="btns">
              {compact ? (
                <Link href={'/visit/jewish-places#' + place.id}>{t('places.details')} →</Link>
              ) : (
                <>
                  {place.href ? <Link href={place.href}>{t('places.details')} →</Link> : null}
                  <SourceLink href={place.source} />
                </>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
};

export const RegionalPlaces = ({ compact = false }: { compact?: boolean }) => {
  const { lang, t } = useLang('sections');
  return (
    <div className={'places-regional' + (compact ? ' places-regional--compact' : '')}>
      {REGIONAL.map((place) => (
        <article key={place.id} id={compact ? undefined : place.id}>
          <h3>
            {compact ? (
              <Link href={'/visit/jewish-places#' + place.id}>{place[lang][0]} ↗</Link>
            ) : (
              place[lang][0]
            )}
          </h3>
          {!compact ? (
            <>
              <Text>{place[lang][1]}</Text>
              <Link href="https://jewsineastprussia.de/synagogues-in-east-prussia-a-z/">
                {t('places.archive')} ↗
              </Link>
            </>
          ) : null}
        </article>
      ))}
    </div>
  );
};

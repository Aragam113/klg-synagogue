import { useLocalSearchParams } from 'expo-router';

import { getContent } from '@/content';
import { useLang } from '@/i18n/use-lang';
import { Linked } from '@/screens/events/rich-text';
import { Band, Facts, PageHero, SectionPage, SourceLink } from '@/screens/visit-shared/ui';
import { asApiError } from '@/store';
import { useGetProgramsQuery, mediaUrl } from '@/store/api/content';
import { Button, Container, Empty, ErrorBox, Link, Page, Section, Text } from '@/ui/kit';
import { CONTACTS } from '@/ui/layout/slots/contacts';

import { PROGRAM_GUIDES } from './guides';

export const ProgramDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lang, t } = useLang('content');
  const q = useGetProgramsQuery({ lang });
  const guide = PROGRAM_GUIDES.find((g) => g.key === id);
  const p = q.data?.find((row) => row.id === id || (guide && guide.test.test(row.title)));
  const matched = guide ?? PROGRAM_GUIDES.find((g) => p && g.test.test(p.title));
  const prose = matched ? getContent(lang).community.programs[matched.index] : undefined;
  const title = p?.title ?? (guide && prose ? prose.title : '');
  if (!title)
    return (
      <Page title={t('programs.title')}>
        <Section tone="cream">
          <Container>
            <ErrorBox error={q.error ? (asApiError(q.error) ?? null) : null} onRetry={q.refetch} />
            {q.isLoading ? (
              <div aria-busy />
            ) : !q.error ? (
              <Empty title={t('notFound')}>
                <Button href="/programs">{t('programs.back')}</Button>
              </Empty>
            ) : null}
          </Container>
        </Section>
      </Page>
    );
  const contact = p?.contact ?? CONTACTS.phone;
  return (
    <SectionPage titleKey="community" title={title}>
      <PageHero
        hero={{
          eyebrow: t('programs.eyebrow'),
          title,
          italic: '',
          lead: prose?.text ?? p?.audience ?? '',
        }}
        photo={p?.cover ? undefined : 'torah2026'}
        media={
          p?.cover ? (
            <img className="program-cover" src={mediaUrl(p.cover)} alt={title} />
          ) : undefined
        }
      >
        <Link href="/programs" className="cnt-back">
          ← {t('programs.back')}
        </Link>
        <Facts
          rows={[
            [t('programs.audience'), p?.audience ?? '—'],
            [t('programs.schedule'), p?.schedule ?? prose?.when ?? '—'],
            [
              t('programs.contact'),
              contact ? (
                <Linked key="contact" text={contact} />
              ) : (
                <Link key="contacts" href="/contacts">
                  {t('common:links.contacts')}
                </Link>
              ),
            ],
          ]}
        />
        <div className="btns">
          <Button href="/appointment" variant="gold" arrow>
            {t('programs.join')}
          </Button>
        </div>
      </PageHero>
      <Band tone="cream" title={t('programs.details')}>
        <Text>{prose?.text ?? t('programs.emptyText')}</Text>
        {prose ? <SourceLink href={prose.href} /> : null}
        <p className="sx-alt" data-program-id>
          {t('programs.id')}: <span dir="ltr">{p?.id ?? id}</span>
        </p>
        <Button href="/contacts" variant="ghost" arrow>
          {t('common:links.contacts')}
        </Button>
      </Band>
    </SectionPage>
  );
};

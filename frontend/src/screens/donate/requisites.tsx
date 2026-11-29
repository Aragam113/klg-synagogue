import { SITE, telHref } from '@/config/site';
import { useLang } from '@/i18n/use-lang';
import { Link, Text, Title } from '@/ui/kit';

export const Requisites = (_props: { requisites: string | null | undefined }) => {
  const { t, lang } = useLang('payments');
  return (
    <div className="don-req" data-requisites>
      <Title as="h2" size="sm" text={t('requisites.title')} />
      <Text>{t('requisites.lead')}</Text>
      <div className="don-req__contact">
        <span>{SITE.people.golda.value[lang]}</span>
        <Link href={telHref(SITE.phones.community.value)}>{SITE.phones.community.value}</Link>
      </div>
    </div>
  );
};

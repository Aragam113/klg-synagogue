import { useLocalSearchParams } from 'expo-router';

import { useLang } from '@/i18n/use-lang';
import { asApiError } from '@/store';
import { useGetFundraiserQuery, useGetPublicSettingsQuery } from '@/store/api/content';
import { useGetSupportersQuery } from '@/store/api/payments';

import { FundraiserView } from './view';

/** /fundraisers/[slug] */
export const FundraiserScreen = () => {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { lang } = useLang('payments');
  const q = useGetFundraiserQuery({ lang, slug: String(slug ?? '') }, { skip: !slug });
  const supporters = useGetSupportersQuery(
    { lang, fundraiserSlug: String(slug), limit: 50 },
    { skip: !slug }
  );
  const settings = useGetPublicSettingsQuery({ lang });
  const error = q.error ? (asApiError(q.error) ?? null) : null;
  return (
    <FundraiserView
      fundraiser={q.data}
      notFound={error?.status === 404}
      error={error?.status === 404 ? null : error}
      onRetry={q.refetch}
      supporters={supporters.data ?? []}
      supportersLoading={supporters.isLoading}
      supportersFailed={supporters.isError}
      onSupportersRetry={supporters.refetch}
      requisites={settings.data ? settings.data.requisites : undefined}
    />
  );
};

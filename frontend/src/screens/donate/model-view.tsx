import { useLang } from '@/i18n/use-lang';
import { asApiError } from '@/store';
import { useGetFundraisersQuery, useGetPublicSettingsQuery } from '@/store/api/content';
import { useGetSupportersQuery, useGetPaymentModeQuery } from '@/store/api/payments';

import { DonateView } from './view';

/** /donate */
export const DonateScreen = () => {
  const { lang } = useLang('payments');
  const settings = useGetPublicSettingsQuery({ lang }, { refetchOnMountOrArgChange: true });
  const funds = useGetFundraisersQuery({ lang }, { refetchOnMountOrArgChange: true });
  const supporters = useGetSupportersQuery(
    { lang, limit: 50 },
    { refetchOnMountOrArgChange: true }
  );
  const mode = useGetPaymentModeQuery();
  return (
    <DonateView
      supportersCount={settings.data?.supportersCount ?? null}
      requisites={settings.data ? settings.data.requisites : undefined}
      fundraisers={funds.data ?? []}
      fundraisersError={funds.error ? (asApiError(funds.error) ?? null) : null}
      onRetry={funds.refetch}
      supporters={supporters.data ?? []}
      supportersLoading={supporters.isLoading}
      supportersFailed={supporters.isError}
      onSupportersRetry={supporters.refetch}
      testMode={mode.data?.mode !== 'real'}
    />
  );
};

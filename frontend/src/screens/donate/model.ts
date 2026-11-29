import type { Fundraiser } from '@/store/api/content';
import type { ApiError } from '@/store/api/http';
import type { Supporter } from '@/store/api/payments';

/** /donate: form, counter, active fundraisers, dedications ticker, requisites. */
export interface DonateViewProps {
  supportersCount: number | null;
  requisites: string | null | undefined;
  fundraisers: Fundraiser[];
  fundraisersError: ApiError | null;
  onRetry: () => void;
  /** Dedications ticker items (name, then text in italic). */
  supporters: Supporter[];
  supportersLoading: boolean;
  supportersFailed: boolean;
  onSupportersRetry: () => void;
  testMode: boolean;
}

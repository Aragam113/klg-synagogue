import type { Fundraiser } from '@/store/api/content';
import type { ApiError } from '@/store/api/http';

/** /fundraisers/[slug]: goal, raised, %, supporters, text, donation into this fundraiser. */
export interface FundraiserViewProps {
  fundraiser: Fundraiser | undefined;
  notFound: boolean;
  error: ApiError | null;
  onRetry: () => void;
  supporters: import('@/store/api/payments').Supporter[];
  supportersLoading: boolean;
  supportersFailed: boolean;
  onSupportersRetry: () => void;
  requisites: string | null | undefined;
}

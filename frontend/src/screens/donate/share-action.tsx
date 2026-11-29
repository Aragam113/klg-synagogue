import { useState } from 'react';

import { routeHref } from '@/config/demo';
import { useLang } from '@/i18n/use-lang';
import { shareLinks } from '@/screens/news-item/model';
import { Button, Link } from '@/ui/kit';

/** Only a public destination is shared: payment tokens and return-page queries never enter it. */
export const ShareAction = ({
  path,
  title,
  text,
}: {
  path: string;
  title: string;
  text?: string;
}) => {
  const { t } = useLang('payments');
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('');
  const url = typeof window === 'undefined' ? '' : window.location.origin + routeHref(path);
  const links = shareLinks(url, text ?? title);
  const share = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    setOpen(true);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText((text ? text + '\n' : '') + url);
      setStatus(t('share.copied'));
    } catch {
      setStatus(t('share.copyFailed'));
    }
  };
  return (
    <div className="don-share">
      <Button variant="gold" onPress={share}>
        {t('share.button')}
      </Button>
      {open ? (
        <div className="don-share__links">
          <Link href={links.telegram}>Telegram</Link>
          <Link href={links.whatsapp}>WhatsApp</Link>
          <Link href={links.vk}>VK</Link>
          <Button variant="ghost" onPress={copy}>
            {t('share.copy')}
          </Button>
          <input
            readOnly
            aria-label={t('share.copy')}
            value={url}
            onFocus={(e) => e.target.select()}
          />
        </div>
      ) : null}
      <span role="status">{status}</span>
    </div>
  );
};

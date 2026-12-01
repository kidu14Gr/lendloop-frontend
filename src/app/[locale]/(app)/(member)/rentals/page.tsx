import { useTranslations } from 'next-intl';
import { PageHeading } from '@/components/common/page-heading';

export default function Page() {
  const t = useTranslations('app');
  return (
    <>
      <PageHeading
        title={t('rentals.title')}
        subtitle={t('rentals.subtitle')}
      />
      <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
        {t('comingSoon')}
      </p>
    </>
  );
}

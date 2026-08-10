import React from 'react'
import { useTranslation } from 'react-i18next';
import { useBreadcrumbs } from '../hooks/useBreadcrumbs';

const AiData = () => {
  const { t } = useTranslation();

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("nav.aiData"), to: undefined },
  ]);
  return (
    <div>AiData</div>
  )
}

export default AiData
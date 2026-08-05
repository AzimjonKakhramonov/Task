import React from 'react'
import { useTranslation } from 'react-i18next';
import { useBreadcrumbs } from '../hooks/useBreadcrumbs';

const Instructions = () => {
const { t } = useTranslation();

useBreadcrumbs([
  { label: t("common.home"), to: "/" },
  { label: t("nav.instructions"), to: undefined },
]);

  return (
    <div>Instructions</div>
  )
}

export default Instructions
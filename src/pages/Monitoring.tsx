import React from 'react'
import { useTranslation } from 'react-i18next';
import { useBreadcrumbs } from '../hooks/useBreadcrumbs';



const Monitoring = () => {
const { t } = useTranslation();

useBreadcrumbs([
  { label: t("common.home"), to: "/" },
  { label: t("nav.monitoring"), to: undefined },
]);

  return (
    <div>Monitoring</div>
  )
}

export default Monitoring
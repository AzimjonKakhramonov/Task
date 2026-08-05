import React from 'react'
import { useBreadcrumbs } from '../hooks/useBreadcrumbs';
import { useTranslation } from 'react-i18next';



const Statistics = () => {
const { t } = useTranslation();

useBreadcrumbs([
  { label: t("common.home"), to: "/" },
  { label: t("nav.statistics"), to: undefined },
]);
  
  return (
    <div>Statistics</div>
  )
}

export default Statistics
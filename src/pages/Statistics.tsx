import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useQueries } from '@tanstack/react-query';
import { useBreadcrumbs } from '../hooks/useBreadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import Breadcrumbs from '../components/shared/Breadcrumbs';
import Container from '../components/shared/Container';
import ApiErrorState from '../components/shared/ApiErrorState';
import Spinner from '../components/shared/Spinner';
import Reveal from '../components/shared/Reveal';
import SphereStatsChart from '../components/ui/SphereStatsChart';
import StatBarList from '../components/ui/cards/StatBarList';
import {
  getSphereStatistics,
  getDatasets,
  getDownloadedStruct,
  getSphereApplication,
  getSuggestions,
} from '../api/dataApi';
import type { Sphere, CardItem, DownloadedStruct, SphereApplication, Suggestion } from '../types/data';
import { useLocalizedText } from '../utils';

const LIST_SIZE = 5;

const Statistics = () => {
  const { t } = useTranslation();
  const { getLocalizedText } = useLocalizedText();

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("statistics.title"), to: undefined },
  ]);
  useDocumentTitle(t("statistics.title"));

  const results = useQueries({
    queries: [
      { queryKey: ["sphereStatistics"], queryFn: getSphereStatistics },
      {
        queryKey: ["topRatedData"],
        queryFn: () => getDatasets({ statusId: 2, sortType: 2, orderType: 3, limit: LIST_SIZE, offset: 0 }),
      },
      { queryKey: ["downloadedStruct"], queryFn: getDownloadedStruct },
      { queryKey: ["sphereApplication"], queryFn: getSphereApplication },
      {
        queryKey: ["rejectedData"],
        queryFn: () => getDatasets({ statusId: 5, sortType: 2, orderType: 2, limit: LIST_SIZE, offset: 0 }),
      },
      { queryKey: ["suggestions"], queryFn: () => getSuggestions({ limit: LIST_SIZE, offset: 0 }) },
    ],
  } as const);

  const [sphereStatsQ, topRatedQ, downloadedQ, sphereAppQ, rejectedQ, suggestionsQ] = results;

  const sphereStats: Sphere[] = sphereStatsQ.data ?? [];
  const topRated: CardItem[] = topRatedQ.data?.data ?? [];
  const downloaded: DownloadedStruct[] = downloadedQ.data ?? [];
  const sphereApplications: SphereApplication[] = sphereAppQ.data ?? [];
  const rejected: CardItem[] = rejectedQ.data?.data ?? [];
  const suggestions: Suggestion[] = suggestionsQ.data?.data ?? [];

  const isLoading = results.some((q) => q.isLoading);
  const error = results.find((q) => q.error)?.error;

  if (error) {
    return <ApiErrorState error={error} />;
  }

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <Breadcrumbs />
        <p className="text-h6 py-7">{t("statistics.title")}</p>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Spinner />
          </div>
        ) : (
        <>
        <Reveal className="flex flex-col lg:flex-row gap-6 md:gap-7 mb-10">
          <div className="w-full lg:w-1/2">
            <SphereStatsChart data={sphereStats} />
          </div>
          <div className="w-full lg:w-1/2">
            <StatBarList
              title={t("statistics.topRatedTitle")}
              variant="neutral"
              items={topRated.map((item) => ({
                key: item.structId,
                structId: item.structId,
                label: getLocalizedText(item.dataName),
                value: item.rating ?? 0,
              }))}
              footer={
                <Link to="/highratings" className="block text-right text-primary mt-2 hover:underline">
                  {t("statistics.moreLink")}
                </Link>
              }
            />
          </div>
        </Reveal>

        <Reveal className="flex flex-col lg:flex-row gap-6 md:gap-7 mb-10">
          <div className="w-full lg:w-1/2">
            <StatBarList
              title={t("home.downloadedTitle")}
              variant="primary"
              items={downloaded.map((item) => ({
                key: item.structId,
                structId: item.structId,
                label: getLocalizedText(item.tableName),
                value: item.downloadCount,
              }))}
              footer={
                <Link to="/downloads" className="block text-right text-primary mt-2 hover:underline">
                  {t("statistics.moreLink")}
                </Link>
              }
            />
          </div>
          <div className="w-full lg:w-1/2">
            <StatBarList
              title={t("home.sphereApplicationTitle")}
              variant="secondary"
              items={sphereApplications.map((item, idx) => ({
                key: `${idx}-${getLocalizedText(item.sphereName)}`,
                label: getLocalizedText(item.sphereName),
                value: item.dataCount,
              }))}
            />
          </div>
        </Reveal>

        <Reveal className="flex flex-col lg:flex-row gap-6 md:gap-7 mb-10">
          <div className="w-full lg:w-1/2">
            <StatBarList
              title={t("statistics.rejectedTitle")}
              variant="neutral"
              items={rejected.map((item) => ({
                key: item.structId,
                structId: item.structId,
                label: getLocalizedText(item.dataName),
                value: item.rating ?? 0,
              }))}
              footer={
                <Link to="/rejected" className="block text-right text-primary mt-2 hover:underline">
                  {t("statistics.moreLink")}
                </Link>
              }
            />
          </div>
          <div className="w-full lg:w-1/2">
            <StatBarList
              title={t("statistics.suggestionsTitle")}
              variant="primary"
              items={suggestions.map((item) => ({
                key: item.id,
                label: getLocalizedText(item.text),
                value: item.counter,
              }))}
            />
          </div>
        </Reveal>
        </>
        )}
      </Container>
    </div>
  );
};

export default Statistics;

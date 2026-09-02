import { Link } from "react-router-dom";
import SearchInput from "../components/ui/SearchInput";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import SphereCard from "../components/ui/cards/SphereCard";
import ActualDataCard from "../components/ui/cards/ActualDataCard";
import PopularDataCard from "../components/ui/cards/PopularDataCard";
import StatBarList from "../components/ui/cards/StatBarList";
import PopularOffersTable from "../components/ui/PopularOffersTable";
import {
  getSphereList,
  getRelevantData,
  getPopularData,
  getStructStatistics,
  getNews,
  getDownloadedStruct,
  getSphereApplication,
  getOffers,
} from "../api/dataApi";
import type { CardItem, Sphere, Stats, NewsItem, DownloadedStruct, SphereApplication, Offer } from '../types/data';
import BodyContainer from "../components/shared/BodyContainer";
import ApiErrorState from "../components/shared/ApiErrorState";
import Spinner from "../components/shared/Spinner";
import Reveal from "../components/shared/Reveal";
import BackgroundAnimation from "../components/shared/BackgroundAnimation";
import { useTranslation } from "react-i18next";
import { useQueries } from '@tanstack/react-query';
import NewsPreview from "../components/ui/NewsPreview";
import { useLocalizedText } from "../utils";


const Home = () => {
  const { t } = useTranslation();
  const { getLocalizedText } = useLocalizedText();

  const results = useQueries({
    queries: [
      {
        queryKey: ["spheres"],
        queryFn: () => getSphereList(),
      },
      {
        queryKey: ["relevant"],
        queryFn: getRelevantData,
      },
      {
        queryKey: ["popular"],
        queryFn: getPopularData,
      },
      {
        queryKey: ["statistics"],
        queryFn: getStructStatistics,
      },
      {
        queryKey: ["news"],
        queryFn: getNews,
      },
      {
        queryKey: ["downloadedStruct"],
        queryFn: getDownloadedStruct,
      },
      {
        queryKey: ["sphereApplication"],
        queryFn: getSphereApplication,
      },
      {
        queryKey: ["offers"],
        queryFn: () => getOffers({ limit: 10, offset: 0, sortType: 1 }),
      },
    ],
  } as const);

  const [spheresQ, relevantQ, popularQ, statsQ, newsQ, downloadedQ, sphereAppQ, offersQ] = results;

  const spheres: Sphere[] = spheresQ.data ?? [];
  const relevant: CardItem[] = relevantQ.data ?? [];
  const popular: CardItem[] = popularQ.data ?? [];
  const statistics: Stats = statsQ.data ?? {};
  const news: NewsItem[] = newsQ.data ?? [];
  const downloaded: DownloadedStruct[] = downloadedQ.data ?? [];
  const sphereApplications: SphereApplication[] = sphereAppQ.data ?? [];
  const offers: Offer[] = offersQ.data?.data ?? [];

  const isLoading: boolean = results.some((q) => q.isLoading);
  const error = results.find((q) => q.error)?.error;

  useDocumentTitle(t("title.home"));


  if (error) {
    return <ApiErrorState error={error} />;
  }



  return (
    <div className="bg-bg-gray flex-1  flex flex-col ">
      <div
        className="bg-cover bg-center bg-no-repeat  relative z-100" // Ensure relative here
      >
        <BackgroundAnimation />
        <SearchInput stats={statistics} />
      </div>
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Spinner />
        </div>
      ) : (
        <BodyContainer>
          <div className="flex w-full h-full items-center justify-center">
            <SphereCard info={spheres} />
          </div>
          <Reveal className="flex flex-col lg:flex-row gap-6 md:gap-7 mt-10 sm:mt-14 md:mt-20 mb-10">
            <div className="w-full lg:w-1/2">
              <ActualDataCard relev={relevant} />
            </div>
            <div className="w-full lg:w-1/2">
              <PopularDataCard popular={popular} />
            </div>
          </Reveal>
          <Reveal>
            <NewsPreview preview={news} />
          </Reveal>
          <Reveal className="flex flex-col lg:flex-row gap-6 md:gap-7 mt-10 sm:mt-14 mb-10">
            <div className="w-full lg:w-1/2">
              <StatBarList
                title={t("home.downloadedTitle")}
                variant="primary"
                items={downloaded.map((item) => ({
                  key: item.structId,
                  label: getLocalizedText(item.tableName),
                  value: item.downloadCount,
                  structId: item.structId,
                }))}
                footer={
                  <Link to="/downloadeddatasets" className="block text-right text-primary mt-2 hover:underline">
                    {t("home.moreLink")}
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
          <Reveal className="mb-10">
            <PopularOffersTable offers={offers} />
            <p className="mt-10 flex items-center gap-2 text-text-60">
              {t('offers.procedureFootnote')}
              <a
                href="/ТАРТИБ.pdf"
                download
                title={t('offers.procedureFootnote')}
                className="inline-flex text-primary transition-colors hover:text-primary-dark"
              >
                <img src="https://data.egov.uz/_nuxt/img/download.51434e1.svg" alt="" />
              </a>
            </p>
          </Reveal>
        </BodyContainer>
      )}
    </div>
  );
};

export default Home;

import SearchInput from "../components/ui/SearchInput";
import { useEffect } from "react";
import SphereCard from "../components/ui/cards/SphereCard";
import ActualDataCard from "../components/ui/cards/ActualDataCard";
import PopularDataCard from "../components/ui/cards/PopularDataCard";
import {
  getSphereList,
  getRelevantData,
  getPopularData,
  getStructStatistics,
  getNews
} from "../api/dataApi";
import type { CardItem, Sphere, Stats, NewsItem } from '../types/data';
import BodyContainer from "../components/shared/BodyContainer";
import BackgroundAnimation from "../components/shared/BackgroundAnimation";
import { useTranslation } from "react-i18next";
import i18n from "../i18n";
import { useQueries } from '@tanstack/react-query';
import NewsPreview from "../components/ui/NewsPreview";


const Home = () => {
  const { t } = useTranslation();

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
    ],
  } as const);

  const [spheresQ, relevantQ, popularQ, statsQ, newsQ] = results;

  const spheres: Sphere[] = spheresQ.data ?? [];
  const relevant: CardItem[] = relevantQ.data ?? [];
  const popular: CardItem[] = popularQ.data ?? [];
  const statistics: Stats = statsQ.data ?? {};
  const news: NewsItem[] = newsQ.data ?? [];

  const isLoading: boolean = results.some((q) => q.isLoading);
  const error = results.find((q) => q.error)?.error;

  useEffect(() => {
    document.title = t("title.home");
  }, [i18n.language, t]);


  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 p-10">Ошибка загрузки данных: {error.message}</div>;
  }



  return (
    <div className="bg-bg-gray flex-1  flex flex-col ">
      <div
        className="bg-cover bg-center bg-no-repeat  relative z-100" // Ensure relative here
      >
        <BackgroundAnimation />
        <SearchInput stats={statistics} />
      </div>
      <BodyContainer>
        <div className="flex w-full h-full items-center justify-center">
          <SphereCard info={spheres} />
        </div>
        <div className="flex flex-col lg:flex-row gap-6 md:gap-7 mt-10 sm:mt-14 md:mt-20 mb-10">
          <div className="w-full lg:w-1/2">
            <ActualDataCard relev={relevant} />
          </div>
          <div className="w-full lg:w-1/2">
            <PopularDataCard popular={popular} />
          </div>
        </div>
        <div>
          <NewsPreview preview={news} />
        </div>
      </BodyContainer>
    </div>
  );
};

export default Home;

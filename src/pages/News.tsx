import React from 'react'
import { useLocalizedText } from "../utils";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getNewsBySlug, getNewsList } from '../api/dataApi';
import Container from '../components/shared/Container';
import Breadcrumbs from '../components/shared/Breadcrumbs';
import { useBreadcrumbs } from '../hooks/useBreadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const TITLE_CRUMB_LIMIT = 70;
const RECENT_NEWS_COUNT = 4;

const News = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { getLocalizedText } = useLocalizedText();
  const { t } = useTranslation();

  const { data: news, isLoading, error } = useQuery({
    queryKey: ["news", slug],
    queryFn: () => getNewsBySlug(slug!),
    enabled: !!slug,
  });

  const { data: recentNewsData } = useQuery({
    queryKey: ["newsRecent"],
    queryFn: () => getNewsList({ limit: RECENT_NEWS_COUNT + 1, offset: 0 }),
  });

  const recentNews = (recentNewsData?.data ?? [])
    .filter((item) => item.slug !== slug)
    .slice(0, RECENT_NEWS_COUNT);

  const newsTitle = news ? getLocalizedText(news.title) : "";

  const breadcrumbTitle =
    newsTitle.length > TITLE_CRUMB_LIMIT
      ? `${newsTitle.slice(0, TITLE_CRUMB_LIMIT).trim()}…`
      : newsTitle;

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("nav.news"), to: "/news" },
    { label: breadcrumbTitle, to: undefined },
  ]);
  useDocumentTitle(newsTitle || undefined);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
      </div>
    )
  }
  if (error || !news) {
    return (
      <div className="bg-bg-gray min-h-screen py-10">
        <Container>
          <Breadcrumbs />
          <p className="text-red-500 text-center py-10">
            Новость не найдена
          </p>
        </Container>
      </div>
    );
  }
  const fixImagePaths = (html: string): string => {
    return html.replace(/\.\.\/\.\.\/files\//g, "https://data.egov.uz/files/");
  };

  // Достаём HTML и чиним
  const fullTextHtml = fixImagePaths(getLocalizedText(news.fullText));
  const shortText = fixImagePaths(getLocalizedText(news.shortText))


  console.log("NEWS DETAIL:", news)
  return (
    <div className="bg-bg-gray min-h-screen pb-10">
      <Container>
        <Breadcrumbs />

        {/* Заголовок и дата — над колонками, как на оригинале */}
        <h1 className="text-2xl sm:text-2xl font-semibold text-black mt-5 mb-2">
          {getLocalizedText(news.title)}
        </h1>
        <p className="text-black/40 text-sm mb-6">
          {news.createDate?.slice(0, 10) || ""}
        </p>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <article className="flex-1 min-w-0 bg-white rounded-xl p-6 sm:p-10">
            {/* Главная картинка */}
            <div
              className="news-content text-xl mb-5 font-semibold"
              dangerouslySetInnerHTML={{ __html: shortText }}
            />
            {news.picture && (
              <img
                src={`https://data.egov.uz/files/news/${news.picture}`}
                alt={getLocalizedText(news.title)}
                className="w-full rounded-lg mb-6 object-cover"
              />
            )}

            {/* Полный текст — пока заглушка, добавим HTML в Шаге 5 */}
            <div
              className="news-content"
              dangerouslySetInnerHTML={{ __html: fullTextHtml }}
            />
          </article>

          {recentNews.length > 0 && (
            <aside className="w-full lg:w-[320px] shrink-0 bg-white rounded-xl p-6">
              <p className="text-h6 mb-4">{t("news.latest")}</p>
              <div className="flex flex-col">
                {recentNews.map((item, idx) => (
                  <div
                    key={item.slug}
                    onClick={() => navigate(`/news/${item.slug}`)}
                    className={`cursor-pointer py-4 ${idx > 0 ? "border-t border-gray-200" : "pt-0"}`}
                  >
                    <p className="text-black/40 text-sm mb-2">
                      {item.createDate?.slice(0, 10) || ""}
                    </p>
                    <p className="text-primary font-medium line-clamp-3 hover:underline">
                      {getLocalizedText(item.title)}
                    </p>
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>
      </Container>
    </div>
  )
}

export default News
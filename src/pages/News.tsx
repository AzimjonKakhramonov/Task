import React from 'react'
import { useLocalizedText } from "../utils";
import { useParams } from "react-router-dom";
import { useQuery } from '@tanstack/react-query';
import { getNewsBySlug } from '../api/dataApi';
import Container from '../components/shared/Container';
const News = () => {
  const { slug } = useParams();
  const { getLocalizedText } = useLocalizedText();


  const { data: news, isLoading, error } = useQuery({
    queryKey: ["news", slug],
    queryFn: () => getNewsBySlug(slug!),
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
      </div>
    )
  }
  if (error || !news) {
    return (
      <p className="text-red-500 text-center py-10">
        Новость не найдена
      </p>
    );
  }
  const fixImagePaths = (html: string): string => {
    return html.replace(/\.\.\/\.\.\/files\//g, "https://data.egov.uz/files/");
  };

  // Достаём HTML и чиним
  const fullTextHtml = fixImagePaths(getLocalizedText(news.fullText));

  console.log("NEWS DETAIL:", news)
  return (
    <div className="bg-bg-gray min-h-screen py-10">
      <Container>
        <article className="max-w-4xl mx-auto bg-white rounded-xl p-6 sm:p-10">

          {/* Заголовок */}
          <h1 className="text-2xl sm:text-3xl font-bold text-black mb-4">
            {getLocalizedText(news.title)}
          </h1>

          {/* Дата */}
          <p className="text-black/40 text-sm mb-6">
            {news.createDate?.slice(0, 10) || ""}
          </p>

          {/* Главная картинка */}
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
      </Container>
    </div>
  )
}

export default News
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getNewsList } from "../api/dataApi";
import Container from "../components/shared/Container";
import NarrowContainer from "../components/shared/NarrowContainer";
import ApiErrorState from "../components/shared/ApiErrorState";
import Spinner from "../components/shared/Spinner";
import EmptyState from "../components/shared/EmptyState";
import Reveal from "../components/shared/Reveal";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Pagination from "../components/shared/Pagination";
import { useLocalizedText } from "../utils";

const PAGE_SIZE = 10;

const NewsList = () => {
  const [inputValue, setInputValue] = useState("");
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const navigate = useNavigate();
  const { getLocalizedText } = useLocalizedText();
  const { t } = useTranslation();

  const currentPage = page + 1;

  const { data, isLoading, error } = useQuery({
    queryKey: ["newsList", page, searchText],
    queryFn: () =>
      getNewsList({ limit: PAGE_SIZE, offset: page * PAGE_SIZE, text: searchText }),
    placeholderData: (previousData) => previousData,
  });

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("news.title"), to: undefined },
  ]);
  useDocumentTitle(t("news.title"));

  const news = data?.data ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleSearch = () => {
    setPage(0);
    setSearchText(inputValue.trim());
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  if (error) {
    return <ApiErrorState error={error} />;
  }

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <Breadcrumbs />

       <NarrowContainer>
         <p className="text-h6 py-7">{t("news.title")}</p>

        <div className="flex items-center gap-3 sm:gap-5 w-full mb-8">
          <input
            className="flex-1 min-w-0 px-4 h-10 bg-white text-black rounded-md border border-gray-300 outline-none"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder={t("news.namePlaceholder")}
          />
          <button
            onClick={handleSearch}
            className="shrink-0 px-4 sm:px-6 h-10 text-sm font-semibold text-white bg-primary rounded-lg hover:opacity-90 transition-opacity"
          >
            {t("news.search")}
          </button>
        </div>

        <Reveal>
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Spinner />
            </div>
          ) : news.length === 0 ? (
            <EmptyState message={t("news.notFound")} />
          ) : (
            <div className="flex flex-col gap-6">
              {news.map((item) => (
                <div
                  key={item.slug}
                  onClick={() => navigate(`/news/${item.slug}`)}
                  className="flex flex-col sm:flex-row sm:h-[200px] gap-7 bg-white rounded-xl overflow-hidden cursor-pointer hover:shadow-2xl hover:shadow-primary/20 duration-300"
                >
                  {item.picture && (
                    <img
                      src={`https://data.egov.uz/files/news/${item.picture}`}
                      alt={getLocalizedText(item.title)}
                      className="w-full sm:w-[220px] h-[200px] sm:h-full object-cover shrink-0"
                    />
                  )}
                  <div className="flex flex-col   py-5 flex-1 min-w-0 px-5 sm:pl-0 sm:pr-5">
                    <div className="flex flex-col gap-4">
                      <p className="text-subtitle-1 text-primary line-clamp-2 mb-2">
                        {getLocalizedText(item.title)}
                      </p>
                      <p className="text-gray-500 text-sm line-clamp-2">
                        {getLocalizedText(item.shortText)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-gray-400 text-sm">
                        {item.createDate?.slice(0, 10) || ""}
                      </span>
                      <span className="text-primary text-sm">{t("news.readMore")}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-8" />
        </Reveal>
       </NarrowContainer>
      </Container>
    </div>
  );
};

export default NewsList;

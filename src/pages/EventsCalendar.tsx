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
import type { NewsItem } from "../types/data";

const PAGE_SIZE = 10;
const EVENTS_TYPE_ID = 3;

const hasValidDate = (date?: string) => !!date && !date.startsWith("0001-01-01");

const EventBadges = ({ item }: { item: NewsItem }) => {
  const { t } = useTranslation();
  if (!item.isHackaton && !item.isForum && !item.isContest) return null;

  return (
    <div className="flex flex-wrap gap-1">
      {item.isHackaton && (
        <span className="bg-hackathon text-white text-sm rounded px-2.5 py-1">{t("events.hackathon")}</span>
      )}
      {item.isForum && (
        <span className="bg-success text-white text-sm rounded px-2.5 py-1">{t("events.forum")}</span>
      )}
      {item.isContest && (
        <span className="bg-warning text-white text-sm rounded px-2.5 py-1">{t("events.contest")}</span>
      )}
    </div>
  );
};

const EventsCalendar = () => {
  const [page, setPage] = useState(0);
  const navigate = useNavigate();
  const { getLocalizedText } = useLocalizedText();
  const { t } = useTranslation();

  const currentPage = page + 1;

  const { data, isLoading, error } = useQuery({
    queryKey: ["eventsCalendar", page],
    queryFn: () => getNewsList({ limit: PAGE_SIZE, offset: page * PAGE_SIZE, typeId: EVENTS_TYPE_ID }),
    placeholderData: (previousData) => previousData,
  });

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("footer.eventsCalendar"), to: undefined },
  ]);
  useDocumentTitle(t("footer.eventsCalendar"));

  const events = data?.data ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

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
          <p className="text-h6 py-7">{t("footer.eventsCalendar")}</p>

          <Reveal>
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <Spinner />
              </div>
            ) : events.length === 0 ? (
              <EmptyState message={t("events.notFound")} />
            ) : (
              <div className="flex flex-col gap-6">
                {events.map((item) => (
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
                    <div className="flex flex-col py-5 flex-1 min-w-0 px-5 sm:pl-0 sm:pr-5">
                      <div className="flex flex-col gap-4">
                        <p className="text-subtitle-1 text-primary line-clamp-2 mb-2">
                          {getLocalizedText(item.title)}
                        </p>
                        <p className="text-gray-500 text-sm line-clamp-2">
                          {getLocalizedText(item.shortText)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between flex-wrap gap-2 mt-3">
                        {hasValidDate(item.startDate) && (
                          <span className="text-gray-400 text-sm">
                            {item.startDate?.slice(0, 10)} - {item.endDate?.slice(0, 10)}
                          </span>
                        )}
                        <EventBadges item={item} />
                        <span className="text-primary text-sm ml-auto">{t("news.readMore")}</span>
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

export default EventsCalendar;

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { BiSearchAlt2 } from "react-icons/bi";
import { FiPlus } from "react-icons/fi";
import Container from "../components/shared/Container";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import Pagination from "../components/shared/Pagination";
import Spinner from "../components/shared/Spinner";
import OffersTable from "../components/ui/OffersTable";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getOffers } from "../api/dataApi";
import { useLocalizedText } from "../utils";
import type { Offer } from "../types/data";

const PAGE_SIZE = 10;

const Requests = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { getLocalizedText } = useLocalizedText();
  const [inputValue, setInputValue] = useState("");
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);

  const { data, isLoading, error } = useQuery({
    queryKey: ["offersPage", page],
    queryFn: () => getOffers({ limit: PAGE_SIZE, offset: page * PAGE_SIZE, sortType: 1 }),
    placeholderData: (previousData) => previousData,
  });

  const offers = data?.data ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = page + 1;

  // GetOffers has no server-side text filter, so search narrows the currently loaded page client-side
  const filteredOffers = useMemo<Offer[]>(() => {
    if (searchText === "") return offers;
    const query = searchText.toLowerCase();
    return offers.filter((offer) => getLocalizedText(offer.text).toLowerCase().includes(query));
  }, [offers, searchText, getLocalizedText]);

  const handleSearch = () => setSearchText(inputValue.trim());

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("offers.pageTitle"), to: undefined },
  ]);
  useDocumentTitle(t("offers.pageTitle"));

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <Breadcrumbs />
        <p className="text-h6 py-7">{t("offers.pageTitle")}</p>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex w-full gap-2 sm:w-auto">
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder={t("offers.searchPlaceholder")}
              className="h-11 w-full min-w-0 rounded-md border border-gray-300 bg-white px-4 text-black sm:w-64 outline-none"
            />
            <button
              type="button"
              onClick={handleSearch}
              title={t("offers.searchPlaceholder")}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-primary"
            >
              <BiSearchAlt2 className="text-xl" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate("/requests")}
            title={t("offers.addRequest")}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-primary px-4 font-medium text-primary transition-colors hover:bg-bg-primary"
          >
            <FiPlus />
            {t("offers.addRequest")}
          </button>
        </div>

        <div className="bg-white rounded-xl">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Spinner />
            </div>
          ) : error ? (
            <p className="text-center py-8 text-red-500">{t("offers.notFound")}</p>
          ) : (
            <OffersTable offers={filteredOffers} />
          )}
        </div>

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-6" />

        <p className="mt-4 flex items-center gap-2 text-text-60">
          {t("offers.procedureFootnote")}
          <a
            href="/ТАРТИБ.pdf"
            download
            title={t("offers.procedureFootnote")}
            className="inline-flex text-primary transition-colors hover:text-primary-dark"
          >
            <img src="https://data.egov.uz/_nuxt/img/download.51434e1.svg" alt="" />
          </a>
        </p>
      </Container>
    </div>
  );
};

export default Requests;

import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getOrgDataSets, getSphereList } from "../api/dataApi";
import Container from "../components/shared/Container";
import ApiErrorState from "../components/shared/ApiErrorState";
import Spinner from "../components/shared/Spinner";
import { useLocalizedText } from "../utils";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import type { CardItem } from "../types/data";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import DatasetCard from "../components/ui/cards/DatasetCard";
import Pagination from "../components/shared/Pagination";

const PAGE_SIZE = 10;


const OrgDataSets = () => {
  const { orgId } = useParams();
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [input, setInput] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const { getLocalizedText } = useLocalizedText();
  const { t } = useTranslation();

  let currentPage = page + 1;

  const { data, isLoading, error } = useQuery({
    queryKey: ["orgDataSets", orgId, page],
    queryFn: () => getOrgDataSets({
      orgId: Number(orgId),
      limit: PAGE_SIZE,
      offset: page * PAGE_SIZE,
    }),
    enabled: !!orgId,
    placeholderData: (previousData) => previousData,
  });

  const { data: spheres = [] } = useQuery({
    queryKey: ["orgSpheres", orgId],
    queryFn: () => getSphereList(Number(orgId), false),
    enabled: !!orgId,
  });

  const orgDataSets = data?.data ?? [];

  const total = data?.count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  useEffect(() => {
    setPage(0);
  }, [orgId]);

  const orgName = getLocalizedText(orgDataSets[0]?.orgName);

  useDocumentTitle(orgName || undefined);
  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("org.title"), to: "/organization" },
    { label: orgName, to: undefined },
  ]);

  const filteredDataSets = useMemo<CardItem[]>(() => {
    return orgDataSets.filter((item) => {
      const itemName = getLocalizedText(item.dataName).toLowerCase();

      return input.trim() === "" || itemName.includes(input.toLowerCase().trim());
    });
  }, [orgDataSets, getLocalizedText, input])


  const toggleDropDown = () => {
    setIsOpen(!isOpen);
  };



  // ⛔️ Ошибка
  if (error) {
    return <ApiErrorState error={error} />;
  }

  // ⏳ Первый загруз
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner />
      </div>
    );
  }


  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <div className="flex flex-col">
          <Breadcrumbs />
          <p className="text-h6 py-7">{orgName}</p>
          <div className="flex flex-col md:flex-row my-10 gap-4 sm:gap-7">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full md:w-64 shrink-0 px-2 py-1 bg-white text-black rounded-sm border-1 border-gray-300 outline-none"
              type="text"
              placeholder={t("common.name")}
            />
            <div className="relative w-full md:w-64 shrink-0">
              <button
                onClick={() => toggleDropDown()}
                className="w-full px-3 py-1 bg-white border-1 border-gray-300 rounded-sm flex items-center text-left"
              >
                <span className="truncate">{t("org.allSpheres")}</span>
              </button>

              {isOpen && (
                <div className="absolute z-20 top-9 left-0 w-full max-h-64 overflow-y-auto bg-white border-1 border-gray-300 rounded-sm shadow-lg">
                  <p
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 cursor-pointer hover:bg-bg-gray hover:text-primary transition-colors"
                  >
                    {t("org.allSpheres")}
                  </p>
                  {spheres.map((sphere) => (
                    <p
                      key={sphere.guidId}
                      onClick={() => {
                        navigate(`/spheredatasets/${sphere.guidId}?orgId=${orgId}`)
                        setIsOpen(false);
                      }}
                      className="px-4 py-2 cursor-pointer hover:bg-bg-gray hover:text-primary transition-colors"
                    >
                      {getLocalizedText(sphere.title)}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center mb-5">
            <p>{t("common.datacount")}</p>
            <p>{data?.count}</p>
            {/* <p>{orgDataSets.length()}</p> */}
          </div>
          <div className="flex flex-col lg:flex-row justify-between gap-10">
            <div className="flex flex-col gap-5 w-full">
              {filteredDataSets.length > 0 ? (
                filteredDataSets.map((item) => <DatasetCard key={item.structId} item={item} />)
              ) : (
                <p className="text-center py-8 text-text-60">{t("common.notFound")}</p>
              )}
            </div>
            <div className="bg-white rounded-xl p-6 w-full lg:w-[300px] shrink-0 h-fit">
              <p className="text-h6 mb-4">{t("common.spheres")}</p>
              {spheres.map((sphere) => (
                <div
                  key={sphere.guidId}
                  onClick={() => navigate(`/spheredatasets/${sphere.guidId}?orgId=${orgId}`)}
                  className="flex justify-between py-2 cursor-pointer hover:text-primary transition-colors"
                >
                  <span>{getLocalizedText(sphere.title)}</span>
                  <span className="text-primary">{sphere.structCount}</span>
                </div>
              ))}
            </div>
          </div>
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-6" />
        </div>
      </Container>
    </div>
  );
};

export default OrgDataSets;

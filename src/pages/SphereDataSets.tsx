import { useState, useEffect, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { getSphereById, getSphereInfo } from "../api/dataApi";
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


const SphereDataSets = () => {
  const { sphereId } = useParams();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [value, setValue] = useState<string>("");
  const [input, setInput] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const { getLocalizedText } = useLocalizedText();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const orgIdParam = searchParams.get("orgId");


  let currentPage = page + 1;

  const {
    data,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["sphere", sphereId, orgIdParam, page],
    queryFn: () =>
      getSphereById({
        sphereId: sphereId!,
        orgId: orgIdParam ? Number(orgIdParam) : undefined,
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      }),
    enabled: !!sphereId,
    placeholderData: (previousData) => previousData,
  });

  const sphereData = data?.data ?? [];
  const total = data?.count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  const { data: sphereInfo } = useQuery({
    queryKey: ["sphereInfo", sphereId],
    queryFn: () => getSphereInfo(sphereId!),
    enabled: !!sphereId,
  });



  useEffect(() => {
    setPage(0);
  }, [sphereId]);

  const sphereName = getLocalizedText(sphereInfo?.title) || getLocalizedText(sphereData[0]?.sphereName);
  const sphereShortText = getLocalizedText(sphereInfo?.description);

  useDocumentTitle(sphereName || undefined);
  // const OrgNamesList = sphereData.map((item) => getLocalizedText(item.orgName));

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: sphereName, to: undefined },
  ]);

  const OrgNamesList = useMemo<string[]>(() => {
    const allNames = sphereData
      .map((item) => getLocalizedText(item.orgName))
      .filter((name) => name.trim() !== ""); // убираем пустые

    return [...new Set(allNames)]; // убираем дубликаты
  }, [sphereData, getLocalizedText]);

  const filteredSphere = useMemo<CardItem[]>(() => {
    return sphereData.filter((item) => {
      const itemName = getLocalizedText(item.dataName).toLowerCase();
      const itemOrg = getLocalizedText(item.orgName).toLowerCase();

      return (
        (input.trim() === "" || itemName.includes(input.toLowerCase().trim())) &&
        (value.trim() === "" ||
          value === t("common.allOrg") ||
          itemOrg.includes(value.toLowerCase().trim()))
      );
    });
  }, [sphereData, getLocalizedText, input, value])

  useEffect(() => {
    if (orgIdParam && OrgNamesList.length > 0) {
      setValue(OrgNamesList[0]);
    }
  }, [orgIdParam, OrgNamesList]);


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
          <p className="text-h6 py-7">{sphereName}</p>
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
                <span className="truncate">{value === "" ? t("common.allOrg") : value}</span>
              </button>

              {isOpen && (
                <div className="absolute z-20 top-9 left-0 w-full max-h-64 overflow-y-auto bg-white border-1 border-gray-300 rounded-sm shadow-lg">
                  <p
                    onClick={() => {
                      setValue("");
                      setIsOpen(false);
                    }}
                    className="px-4 py-2 cursor-pointer hover:bg-bg-gray hover:text-primary transition-colors"
                  >
                    {t("common.allOrg")}
                  </p>
                  {OrgNamesList.map((item) => (
                    <p
                      key={item}
                      onClick={() => {
                        setValue(item);
                        setIsOpen(false);
                      }}
                      className="px-4 py-2 cursor-pointer hover:bg-bg-gray hover:text-primary transition-colors"
                    >
                      {item}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center mb-5">
                <p>{t("common.datacount")}</p>
                <p>{data?.count}</p>

              </div>
          <div className="flex flex-col lg:flex-row justify-between gap-10">

            <div className="flex flex-col gap-5 w-full">

              {filteredSphere.length > 0 ? (
                filteredSphere.map((item) => <DatasetCard key={item.structId} item={item} />)
              ) : (
                <p className="text-center py-8 text-text-60">{t("common.notFound")}</p>
              )}
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-6" />
            </div>
            {sphereShortText && (
              <div className="bg-white rounded-xl p-6 w-full lg:w-[300px] shrink-0 h-fit">
                <p className="text-h6 mb-4">{t("common.shortText")}</p>
                <p className="text-text-60">{sphereShortText}</p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default SphereDataSets;

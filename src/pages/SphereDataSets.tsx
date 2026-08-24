import { useState, useEffect, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { getSphereById, getSphereInfo } from "../api/dataApi";
import Container from "../components/shared/Container";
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
    return <p className="text-red-500">Ошибка загрузки данных</p>;
  }

  // ⏳ Первый загруз
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
      </div>
    );
  }

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <div className="flex flex-col">
          <Breadcrumbs />
          <p className="text-h6 py-7">{sphereName}</p>
          <div className="flex flex-col md:flex-row my-10 gap-4 sm:gap-7  ">
            <input
              onChange={(e) => setInput(e.target.value)}
              className="w-full sm:w-auto  text-black px-2  rounded-sm border-1 border-gray-300 bg-white"
              type="text"
              placeholder={t("common.name")}
            />
            <div className="flex flex-col relative item-center ">
              <button
                className="bg-white  sm:w-100   flex items-start px-3 py-1 rounded-sm border-1 border-gray-300 "
                onClick={() => toggleDropDown()}
              >
                <p className="text-black text">
                  {" "}
                  {value === ""
                    ? t("common.allOrg")
                    : value.slice(0, 35)}
                </p>
              </button>

              <div
                className={`flex flex-col  overflow-y-auto absolute top-8 bg-white   h-50 p-5  border-1 border-gray-300  transition-all duration-300 ease-out
      origin-top
      ${isOpen
                    ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                  }`}
              >
                <p
                  className="text-black border-b"
                  onClick={() => {
                    setValue("");
                    setIsOpen(false);
                  }}
                >
                  {t("common.allOrg")}
                </p>
                {OrgNamesList.map((item) => (
                  <p
                    onClick={() => {
                      setValue(item);
                      setIsOpen(false);
                    }}
                    className="text-black border-b"
                    key={item}
                  >
                    {item + "."}
                  </p>
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-between gap-10">
            <div className="flex flex-col gap-5 w-full">
              <div className="flex items-center">
                <p>{t("common.datacount")}</p>
                <p>{data?.count}</p>

              </div>
              {filteredSphere.length > 0 ? (
                filteredSphere.map((item) => <DatasetCard key={item.structId} item={item} />)
              ) : (
                <p className="text-center py-8 text-text-60">{t("common.notFound")}</p>
              )}
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} className="mt-6" />
            </div>
            {sphereShortText && (
              <div className="bg-white rounded-xl p-6 w-[300px] shrink-0 h-fit">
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

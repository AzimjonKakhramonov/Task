import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getOrgDataSets, getSphereById, getSphereList } from "../api/dataApi";
import Container from "../components/shared/Container";
import { useLocalizedText } from "../utils";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import type { CardItem } from "../types/data";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import Breadcrumbs from "../components/shared/Breadcrumbs";

const PAGE_SIZE = 10;


const OrgDataSets = () => {
  const { orgId } = useParams();
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [value, setValue] = useState<string>("");
  const [input, setInput] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const { getLocalizedText } = useLocalizedText();
  const { t } = useTranslation();
  console.log("INPUT VALUE", input);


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
    queryFn: () => getSphereList(Number(orgId)),
    enabled: !!orgId,
  });

  const orgDataSets = data?.data ?? [];
  console.log("ORGDATA", orgDataSets);

  const total = data?.count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  useEffect(() => {
    setPage(0);
  }, [orgId]);

  const orgName = getLocalizedText(orgDataSets[0]?.orgName);

  useEffect(() => {
    document.title = orgName;
  }, [orgName]);
  // const OrgNamesList = orgDataSets.map((item) => getLocalizedText(item.orgName));

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("org.title"), to: "/organization" },
    { label: orgName, to: undefined },
  ]);

  const OrgNamesList = useMemo<string[]>(() => {
    const allNames = orgDataSets
      .map((item) => getLocalizedText(item.orgName))
      .filter((name) => name.trim() !== ""); // убираем пустые

    return [...new Set(allNames)]; // убираем дубликаты
  }, [orgDataSets, getLocalizedText]);

  const filteredSphere = useMemo<CardItem[]>(() => {
    return orgDataSets.filter((item) => {
      const itemName = getLocalizedText(item.dataName).toLowerCase();
      const itemOrg = getLocalizedText(item.orgName).toLowerCase();

      return (
        (input.trim() === "" || itemName.includes(input.toLowerCase().trim())) &&
        (value.trim() === "" ||
          value === t("common.allOrg") ||
          itemOrg.includes(value.toLowerCase().trim()))
      );
    });
  }, [orgDataSets, getLocalizedText, input, value])


  const pageNumbers = useMemo<(number | "...")[]>(() => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);

    if (currentPage > 4) pages.push("...");

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 3) {
      pages.push("...");
    }

    pages.push(totalPages);
    return pages;
  }, [currentPage, totalPages])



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


  console.log("SINGLEINFO", filteredSphere);

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <div className="flex flex-col">
          <Breadcrumbs />
          <p className="text-h6 py-7">{orgName}</p>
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
            <div className="flex items-center mb-5">
              <p>{t("common.datacount")}</p>
              <p>{data?.count}</p>
              {/* <p>{orgDataSets.length()}</p> */}
            </div>
            <div className="flex gap-10">
             <div className="flex flex-col gap-5">
               {filteredSphere.length > 0 ? (
                filteredSphere.map((item) => (
                  <div
                    key={item.structId}
                    onClick={() => navigate(`/data/${item.structId}`)}
                    className="p-4 flex flex-col gap-4 bg-white rounded-xl"
                  >
                    <p className="text-black/70 text-body-3">
                      {item.lastUpdate?.slice(0, 10) || ""}
                    </p>
                    <p className=" text-black text-body-1 leading-snug">
                      {getLocalizedText(item.dataName)}
                    </p>
                    <p className="text-primary-dark/60 text-body-2">
                      {getLocalizedText(item.orgName)}
                    </p>
                    <p className="font-semibold text-black text-xl">
                      {item.name}
                    </p>
                    <div className="flex items-center ">
                      <span className=" text-md bg-info-light   px-2 py-1 rounded-md text-white ">
                        {getLocalizedText(item.sphereName)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex justify-center items-center h-screen  ">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
                </div>
              )}
             </div>
              <div className="bg-white rounded-xl p-6 w-[300px] shrink-0 h-fit">
                <p className="text-h6 mb-4">Сферы</p>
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
            <div className="flex items-center justify-center gap-4 mt-6">
              {pageNumbers.map((num, idx) =>
                num === "..." ? (
                  <span key={`ell-${idx}`} className="px-4 py-2 text-gray-500">
                    ...
                  </span>
                ) : (
                  <button
                    key={num}
                    onClick={() => setPage(num - 1)}
                    className={`min-w-[42px] h-10 rounded-lg ... ${num === currentPage
                      ? "bg-primary-dark text-white"
                      : "bg-gray-100 hover:bg-gray-200"
                      }`}
                  >
                    {num}
                  </button>
                ),
              )}
            </div>
        </div>
      </Container>
    </div>
  );
};

export default OrgDataSets;

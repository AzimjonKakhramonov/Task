import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getOrgDataSets, getSphereList } from "../api/dataApi";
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


const OrgDataSets = () => {
  const { orgId } = useParams();
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState<boolean>(false);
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
    queryFn: () => getSphereList(Number(orgId), false),
    enabled: !!orgId,
  });

  console.log("SPHERES", spheres);
  

  const orgDataSets = data?.data ?? [];
  console.log("ORGDATA", orgDataSets);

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
                <p className="text-black text"> {t("org.allSpheres")}</p>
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
                  onClick={() => setIsOpen(false)}
                >
                  {t("org.allSpheres")}
                </p>
                {spheres.map((sphere) => (
                  <div
                    key={sphere.guidId}
                    onClick={() => {
                      navigate(`/spheredatasets/${sphere.guidId}?orgId=${orgId}`)
                      setIsOpen(false);
                    }}
                    className="flex justify-between py-2 cursor-pointer hover:text-primary transition-colors"
                  >
                    <span>{getLocalizedText(sphere.title)}</span>

                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center mb-5">
            <p>{t("common.datacount")}</p>
            <p>{data?.count}</p>
            {/* <p>{orgDataSets.length()}</p> */}
          </div>
          <div className="flex justify-between gap-10">
            <div className="flex flex-col gap-5 w-full">
              {filteredDataSets.length > 0 ? (
                filteredDataSets.map((item) => <DatasetCard key={item.structId} item={item} />)
              ) : (
                <p className="text-center py-8 text-text-60">{t("common.notFound")}</p>
              )}
            </div>
            <div className="bg-white rounded-xl p-6 w-[300px] shrink-0 h-fit">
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

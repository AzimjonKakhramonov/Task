import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import Container from "../components/shared/Container";
import Breadcrumbs from "../components/shared/Breadcrumbs";
import DatasetBrowser from "../components/ui/DatasetBrowser";
import UzbekistanAralMap from "../components/ui/UzbekistanAralMap";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getSphereList, getDatasets } from "../api/dataApi";
import { useLocalizedText } from "../utils";

type Region = {
  id: number;
  labelKey: "aralRegion.karakalpakstan" | "aralRegion.khorezm" | "aralRegion.bukhara" | "aralRegion.navoi";
};

const REGIONS: Region[] = [
  { id: 14, labelKey: "aralRegion.karakalpakstan" },
  { id: 13, labelKey: "aralRegion.khorezm" },
  { id: 3, labelKey: "aralRegion.bukhara" },
  { id: 7, labelKey: "aralRegion.navoi" },
];

const AralSeaRegion = () => {
  const { t } = useTranslation();
  const { getLocalizedText } = useLocalizedText();
  const [selectedRegionId, setSelectedRegionId] = useState<number>(REGIONS[0].id);

  const { data: spheresRaw = [], isLoading: spheresLoading } = useQuery({
    queryKey: ["spheres"],
    queryFn: () => getSphereList(),
  });
  // index 19 (when present) is the "Aral sea region" placeholder entry that SphereCard.tsx
  // renders specially elsewhere — drop it here since we're already on the Aral region page
  const spheres = spheresRaw.length <= 19 ? spheresRaw : spheresRaw.slice(0, 19);

  const { data: regionData, isLoading: regionLoading } = useQuery({
    queryKey: ["aralRegionCount", selectedRegionId],
    queryFn: () => getDatasets({ limit: 1, offset: 0, regionId: selectedRegionId, isAral: true }),
  });
  const regionCount = regionData?.count ?? 0;

  const selectedRegion = REGIONS.find((r) => r.id === selectedRegionId) ?? REGIONS[0];

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("common.aral"), to: undefined },
  ]);
  useDocumentTitle(t("common.aral"));

  return (
    <div className="bg-bg-gray flex-1 pb-10 min-h-screen">
      <Container>
        <Breadcrumbs />
        <p className="text-h6 py-7">{t("common.aral")}</p>

        <div className="flex flex-wrap gap-1">
          {REGIONS.map((region) => (
            <button
              key={region.id}
              type="button"
              onClick={() => setSelectedRegionId(region.id)}
              className={`rounded-t-lg px-6 py-3 font-medium transition-colors ${
                region.id === selectedRegionId ? "bg-white text-black" : "bg-primary text-white hover:bg-primary-dark"
              }`}
            >
              {t(region.labelKey)}
            </button>
          ))}
        </div>

        <div className="mb-10 flex gap-6 rounded-b-xl rounded-tr-xl bg-white p-6 lg:flex-row">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:w-2/5 lg:shrink-0">
            {spheresLoading ? (
              <div className="col-span-full flex justify-center items-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
              </div>
            ) : (
              spheres.map((sphere) => (
              <div
                key={sphere.guidId}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-white"
              >
                {sphere.image && (
                  <img
                    src={`https://data.egov.uz/files/sphere/${sphere.image}`}
                    className="h-6 w-6 shrink-0 object-contain brightness-0 invert"
                    alt=""
                  />
                )}
                <span className="text-sm leading-tight">
                  {getLocalizedText(sphere.title)} ({sphere.structCount})
                </span>
              </div>
              ))
            )}
          </div>

          <div className="flex flex-1 flex-col h-full items-start justify-end gap-6 sm:flex-row relative">
            <div className="w-full sm:flex-1">
              <UzbekistanAralMap selectedRegionId={selectedRegionId} onSelectRegion={setSelectedRegionId} />
            </div>
            <table className="shrink-0 overflow-hidden border border-gray-400/30 border-black   text-sm absolute ">
              <thead>
                <tr className="bg-primary text-white">
                  <th className="border-r border-white/20 px-4 py-2 text-left font-medium">
                    {t("aralRegion.colRegion")}
                  </th>
                  <th className="px-4 py-2 text-left font-medium">{t("aralRegion.colDataCount")}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border-r border-gray-200 px-4 py-2">{t(selectedRegion.labelKey)}</td>
                  <td className="px-4 py-2">{regionLoading ? "…" : regionCount}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <DatasetBrowser
          sidebarTitle={t("common.spheres")}
          regionId={selectedRegionId}
          isAral
        />
      </Container>
    </div>
  );
};

export default AralSeaRegion;

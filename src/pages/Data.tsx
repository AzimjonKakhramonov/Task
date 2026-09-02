import { useQueries } from '@tanstack/react-query';
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';
import { getMainData, getById } from '../api/dataApi';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import Container from '../components/shared/Container';
import ApiErrorState from '../components/shared/ApiErrorState';
import Spinner from '../components/shared/Spinner';
import { useLocalizedText } from '../utils';
import { useTranslation } from 'react-i18next';
import { useBreadcrumbs } from '../hooks/useBreadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import PassportView from '../components/DataTSXcomps/PassportView';
import Breadcrumbs from '../components/shared/Breadcrumbs';
import TableView, { TABLE_PAGE_SIZE } from '../components/DataTSXcomps/TableView';
import StructureView from '../components/DataTSXcomps/StructureView';
import WebServiceView from '../components/DataTSXcomps/WebServiceView';
import VersionsView from '../components/DataTSXcomps/VersionsView';

const Data = () => {
  const { structId } = useParams();
  const [activeTab, setActiveTab] = useState("passport")
  const { getLocalizedText } = useLocalizedText();
  const { t } = useTranslation();
  const { addView } = useRecentlyViewed();



  const results = useQueries({
    queries: [
      { queryKey: ["getMainData", structId, 0], queryFn: () => getMainData(structId!, TABLE_PAGE_SIZE, 0), enabled: !!structId },
      { queryKey: ["getById", structId], queryFn: () => getById(structId!), enabled: !!structId }
    ]
  })


  const [tableQ, passportQ] = results
  const tableData = tableQ.data;
  const passport = passportQ.data;

  const hasTable = (tableData?.tableFields?.length ?? 0) > 0;

  const isLoading: boolean = results.some((q) => q.isLoading);
  const error = results.find((q) => q.error)?.error;

  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: getLocalizedText(passport?.sphereName), to: `/spheredatasets/${passport?.sphereId}` },
    { label: getLocalizedText(passport?.orgName), to: `/organization/${passport?.orgId}` },
    { label: passport?.name ?? "", to: undefined },
  ]);

  useDocumentTitle(getLocalizedText(passport?.text) || undefined);

  useEffect(() => {
    if (hasTable) {
      setActiveTab("table");
    }
  }, [hasTable]);  //

  useEffect(() => {
    if (!passport) return;
    addView(passport.structId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passport]);


  const tabClass = (tab: string) =>
    activeTab === tab ? "bg-primary-dark text-white" : "bg-white text-black";



  if (isLoading) {

    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return <ApiErrorState error={error} />;
  }


  return (
    <div className='bg-bg-gray flex-1'>
      <div className='my-[30px]'>
        <Container>

          <div className=' mb-[30px]'>
            <div className='mb-10'>
              <Breadcrumbs />
            </div>
            <h2 className='text-2xl font-medium'>
              <span className='bg-white px-2 py-1 rounded-xl text-primary shadow-md mr-2 '>{passport?.name}</span>
              {getLocalizedText(passport?.text)}
            </h2>
          </div>
          <div className='flex flex-wrap items-center justify-start gap-4'>
            {hasTable && (
              <button onClick={() => setActiveTab("table")} className={`py-3 px-5 rounded-xl shadow-md hover:bg-primary hover:text-white transition-all duration-300  ${tabClass("table")}`} >{t("passport.table")}</button>
            )}
            <button onClick={() => setActiveTab("passport")} className={`py-3 px-5 rounded-xl shadow-md hover:bg-primary hover:text-white transition-all duration-300   ${tabClass("passport")}`}>{t("passport.passport")}</button>
            {hasTable && (
              <button onClick={() => setActiveTab("structure")} className={`py-3 px-5 rounded-xl shadow-md hover:bg-primary hover:text-white transition-all duration-300  ${tabClass("structure")}`}>{t("passport.structre")}</button>
            )}
            <button onClick={() => setActiveTab("vebservice")} className={`py-3 px-5 rounded-xl shadow-md hover:bg-primary hover:text-white transition-all duration-300  ${tabClass("vebservice")}`}>{t("passport.webservice")}</button>
            {hasTable && (
              <button onClick={() => setActiveTab("version")} className={`py-3 px-5 rounded-xl shadow-md hover:bg-primary hover:text-white transition-all duration-300  ${tabClass("version")}`}>{t("passport.versions")}</button>
            )}
          </div>

          <div>
            {activeTab === "passport" && <PassportView passport={passport} />}

          </div>
          <div>
            {activeTab === "table" && structId && <TableView structId={structId} />}
          </div>
          <div>
            {activeTab === "structure" && <StructureView tableFields={tableData?.tableFields} />}
          </div>
          <div>
            {activeTab === "vebservice" && <WebServiceView datasetCode={passport?.name} />}
          </div>
          <div>
            {activeTab === "version" && structId && (
              <VersionsView structId={structId} tableFields={tableData?.tableFields} />
            )}
          </div>
        </Container>

      </div>
    </div>

  )
}

export default Data
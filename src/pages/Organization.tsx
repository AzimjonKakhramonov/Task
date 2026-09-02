import { useEffect, useMemo, useState } from 'react'
import Container from '../components/shared/Container'
import { BiSearchAlt2 } from "react-icons/bi";
import { useQuery } from '@tanstack/react-query';
import { getOrgs, getOrgsByType, getOrgTypes } from '../api/dataApi';
import type { Organization } from '../types/data';
import { useTranslation } from 'react-i18next';
import { useLocalizedText } from '../utils';
import { useNavigate } from "react-router-dom";
import { useBreadcrumbs } from '../hooks/useBreadcrumbs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useRecentSearches } from '../hooks/useRecentSearches';
import { useOrgDidYouMean } from '../hooks/useOrgDidYouMean';
import Breadcrumbs from '../components/shared/Breadcrumbs';
import NarrowContainer from '../components/shared/NarrowContainer';
import EmptyState from '../components/shared/EmptyState';
import Reveal from '../components/shared/Reveal';
import SearchSuggestions from '../components/shared/SearchSuggestions';
import { IoChevronForward } from "react-icons/io5";

// One org row, reused for real search results and for the "similar organizations" fallback list.
const OrgRow = ({ org, index, onClick, getLocalizedText, t }: {
  org: Organization;
  index: number;
  onClick: () => void;
  getLocalizedText: ReturnType<typeof useLocalizedText>['getLocalizedText'];
  t: ReturnType<typeof useTranslation>['t'];
}) => (
  <div
    onClick={onClick}
    style={{ animationDelay: `${index * 60}ms` }}
    className="bg-white rounded-md px-6 py-4 flex justify-between items-center cursor-pointer animate-fade-in-up hover:border-gray-400/30 hover:shadow-box hover:shadow-2xl hover:shadow-primary-dark/30 duration-300"
  >
    <p className="text-md min-w-0 flex-1 break-words">{getLocalizedText(org.text)}</p>
    <div className="w-[180px] shrink-0 border-l border-gray-200 pl-4 flex flex-col">
      <div className="flex justify-between">
        <span>{t("org.totalDatasets")}</span>
        <span className="font-medium text-primary">{org.dataCount}</span>
      </div>
      <div className="flex justify-between">
        <span>{t("org.filled")}</span>
        <span className="font-medium text-primary-light">{org.dataUpdateCount}</span>
      </div>
    </div>
  </div>
);

const Organization = () => {
  const [openType, setOpenType] = useState<number | null>(null);
  const [searchText, setSearchText] = useState("");
  const isSearching = searchText.trim().length >= 3;
  const [showOrgs, setShowOrgs] = useState(false);
  const [debouncedText, setDebouncedText] = useState("");
  const navigate = useNavigate(); // Added for navigating to results
  const { getLocalizedText } = useLocalizedText();
  const { t } = useTranslation();
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { addSearch } = useRecentSearches();


  const { data: orgTypes = [], isLoading } = useQuery({
    queryKey: ["orgTypes"],
    queryFn: getOrgTypes,
  });

  const { data: orgs = [], isFetching: isOrgsFetching } = useQuery({
    queryKey: ["orgs", openType],
    queryFn: () => getOrgsByType(openType!),
    enabled: openType !== null,
  });


  const { data: searchResults = [], isFetching: isSearchFetching } = useQuery({
    queryKey: ["orgSearch", debouncedText],
    queryFn: () => getOrgs({ text: debouncedText }),
    enabled: debouncedText.trim().length >= 3,
  });

  const resultOrgIds = useMemo(() => new Set(searchResults.map((org) => org.organizationId)), [searchResults]);
  const noMatch = isSearching && !isSearchFetching && searchResults.length === 0;
  const { didYouMean, similarOrgs } = useOrgDidYouMean({
    query: debouncedText,
    enabled: isSearching,
    noMatch,
    excludeIds: resultOrgIds,
  });

  const handleDidYouMeanClick = () => {
    if (!didYouMean) return;
    const corrected = getLocalizedText(didYouMean.text);
    addSearch(corrected);
    setSearchText(corrected);
  };


  useBreadcrumbs([
    { label: t("common.home"), to: "/" },
    { label: t("org.title"), to: undefined },
  ]);
  useDocumentTitle(t("org.title"));

  useEffect(() => {
    if (openType === null) return;
    if (!isOrgsFetching) { setShowOrgs(true); return; }
    setShowOrgs(false);
    const timer = setTimeout(() => setShowOrgs(false), 200);
    return () => clearTimeout(timer);
  }, [isOrgsFetching, openType]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedText(searchText), 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  // orgs resets to [] the instant its query is disabled (on close) — keep the
  // last loaded list around so the closing panel has something to animate out
  const [lastOrgs, setLastOrgs] = useState<Organization[]>([]);
  useEffect(() => {
    if (orgs.length) setLastOrgs(orgs);
  }, [orgs]);
  const displayOrgs = orgs.length ? orgs : lastOrgs;



  return (
    <div className='bg-bg-gray'>
      <Container>
        <Breadcrumbs></Breadcrumbs>
        <NarrowContainer width={65}>

          <p className='text-h6  my-10'>{t("org.title")}</p>
          <div className='flex flex-col bg-white p-7 rounded-xl gap-5 mb-10'>
            <p className='text-h6 text-gray-600'>{t("org.searchTitle")}</p>
            <div className='flex relative'>
              <input
                className='px-5 py-2 pr-12 border border-gray-400/30 rounded-md flex-1 outline-none'
                placeholder={t("org.searchPlaceholder")}
                type="text"
                data-global-search
                value={searchText}
                onChange={(e) => { setSearchText(e.target.value) }}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
              />
              <button className='absolute right-3 top-1/2 -translate-y-1/2 text-2xl text-primary-light'>
                <BiSearchAlt2 />
              </button>
              <SearchSuggestions
                open={isSearchFocused}
                query={searchText}
                fetchMatches={async (q) => {
                  const results = await getOrgs({ text: q });
                  return results.map((org) => getLocalizedText(org.text)).filter(Boolean);
                }}
                onSelect={(picked) => {
                  addSearch(picked);
                  setSearchText(picked);
                  setIsSearchFocused(false);
                }}
              />
            </div>
          </div>
          <Reveal>
          {isSearching ? (
            isSearchFetching ? (
              <div className="flex items-center justify-center gap-1.5 py-8">
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce" />
              </div>
            ) : searchResults.length === 0 ? (
              <div className="flex flex-col gap-6">
                <EmptyState message={t("common.notFound")} />
                {noMatch && didYouMean && (
                  <p className="text-body-1 text-black">
                    {t("common.didYouMean")}{" "}
                    <button
                      type="button"
                      onClick={handleDidYouMeanClick}
                      className="text-primary font-medium hover:underline cursor-pointer"
                    >
                      {getLocalizedText(didYouMean.text)}
                    </button>
                    ?
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {searchResults.map((org, i) => (
                  <OrgRow
                    key={org.organizationId}
                    org={org}
                    index={i}
                    onClick={() => navigate(`/organization/${org.organizationId}`)}
                    getLocalizedText={getLocalizedText}
                    t={t}
                  />
                ))}
              </div>
            )
          ) : (
            <div className="flex flex-col mb-10">
              {orgTypes.map((type) => (
                <div key={type.orgType}>
                  {/* строка категории */}
                  <div
                    onClick={() => setOpenType(openType === type.orgType ? null : type.orgType)}
                    className="bg-white rounded-md px-6 py-4 flex justify-between border-1 border-transparent  items-center cursor-pointer mb-3 hover:border-gray-400/30 hover:shadow-box hover:shadow-2xl hover:shadow-primary-dark/30 duration-300 "
                  >
                    <p className="text-primary text-xl font-semibold">{getLocalizedText(type.text)}</p>

                    <div className="flex items-center gap-3">
                      <span className="text-primary-light">
                        {type.dataCount} {t("org.datasetsCount")}
                      </span>
                      <IoChevronForward
                        className={`text-primary-light text-xl transition-transform duration-300 ${openType === type.orgType ? "rotate-90" : ""
                          }`}
                      />
                    </div>
                  </div>

                  {/* организации — плавное раскрытие */}
                  <div
                    className={`grid transition-all duration-300 ease-out
            ${openType === type.orgType
                        ? "grid-rows-[1fr] opacity-100 mb-3"
                        : "grid-rows-[0fr] opacity-0"
                      }`}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={`flex flex-col gap-3 pl-8 transition-all duration-300 ease-out
                ${openType === type.orgType
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 translate-y-2"
                          }`}
                      >
                        {showOrgs ? (
                          displayOrgs.map((org, i) => (
                            <div
                              key={org.organizationId}
                              onClick={() => navigate(`/organization/${org.organizationId}`)}
                              style={{ animationDelay: `${i * 60}ms` }}
                              className="bg-white rounded-md px-6 py-4 flex justify-between items-center cursor-pointer animate-fade-in-up hover:border-gray-400/30 hover:shadow-box hover:shadow-2xl hover:shadow-primary-dark/30 duration-300"
                            >
                              <p className="text-md min-w-0 flex-1 break-words">{getLocalizedText(org.text)}</p>
                              <div className="w-[180px] shrink-0 border-l border-gray-200 pl-4 flex flex-col">
                                <div className="flex justify-between">
                                  <span>{t("org.totalDatasets")}</span>
                                  <span className="font-medium text-primary">{org.dataCount}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>{t("org.filled")}</span>
                                  <span className="font-medium text-primary-light">{org.dataUpdateCount}</span>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="flex items-center gap-1.5 py-4">
                            <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                            <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {isSearching && similarOrgs.length > 0 && (
            <div className="flex flex-col gap-4 mt-4">
              <p className="text-subtitle-2 text-primary-dark">{t("org.similarOrganizations")}</p>
              {similarOrgs.map((org, i) => (
                <OrgRow
                  key={org.organizationId}
                  org={org}
                  index={i}
                  onClick={() => navigate(`/organization/${org.organizationId}`)}
                  getLocalizedText={getLocalizedText}
                  t={t}
                />
              ))}
            </div>
          )}
          </Reveal>
        </NarrowContainer>

      </Container>


    </div>
  )
}

export default Organization

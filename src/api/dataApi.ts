import client from "./client";
import type { CardItem, Sphere, SphereInfo, Stats, RawNewsItem, NewsItem, MainDataResponse, StructInfo, SphereResponse, OrgType, Organization, CommentsResponse, DownloadedStruct, SphereApplication, OffersResponse, OrgListItem, OrgMonitoringGroup, SuggestionsResponse, VersionsResponse, DownloadCategory, LawItem, RawGlossaryItem, GlossaryItem, PollRequest, PollResult, OfferRequest, OfferResult } from '../types/data';

// dataType вкладки при скачивании файла: json=1, xml=2, xls=3, csv=4, rdf=5 (см. Ref/GetByFile на живом сайте)
const DOWNLOAD_FILE_TYPES = { json: 1, xml: 2, xls: 3, csv: 4, rdf: 5 } as const;
export type DownloadFormat = keyof typeof DOWNLOAD_FILE_TYPES;

// numeric lang код на GetByFile — тот же порядок, что и LANG_MAP в utils.ts (uzbText, uzbKrText, rusText, engText)
const DOWNLOAD_LANGS: Record<string, number> = { uz: 1, uzkr: 2, ru: 3, en: 4 };

export const getDownloadUrl = (structId: string, format: DownloadFormat, lang: string): string => {
  const fileType = DOWNLOAD_FILE_TYPES[format];
  const langNum = DOWNLOAD_LANGS[lang] ?? 1;
  return `https://data.egov.uz/apiData/MainData/GetByFile?id=${structId}&fileType=${fileType}&tableType=2&lang=${langNum}`;
};

export const getAllSets = async (): Promise<CardItem[]> => {
  const res = await client.get<{ result: { data: CardItem[] } }>("/main/gettable?");
  return res.data.result.data;
};

export const getSphereList = async (
  orgId?: number,
  hasAral: boolean = true,
  isAi?: boolean,
): Promise<Sphere[]> => {
  const res = await client.get<{ result: Sphere[] }>("/Main/GetSphereList", {
    params: { hasAral, orgId, isAi },
  });
  return res.data.result;
};


// Заголовок + "Qisqa ma'lumotlar" описание сферы, живёт отдельно от GetSphereList (confirmed live: Main/GetSphereId?id=)
export const getSphereInfo = async (id: string): Promise<SphereInfo> => {
  const res = await client.get<{ result: SphereInfo }>("/Main/GetSphereId", {
    params: { id },
  });
  return res.data.result;
};

export const getSphereById = async ({
  sphereId,
  orgId,          // ← add here
  limit,
  offset
}: {
  sphereId: string;
  orgId?: number;   // ← and here in the type
  limit: number;
  offset: number;
}): Promise<SphereResponse> => {
  const res = await client.get<{ result: SphereResponse }>("/main/gettable", {
    params: {
      sphereId,
      orgId,        // ← now this resolves
      limit,
      offset,
    },
  });

  return res.data.result;
};

export const getOrgDataSets = async ({
  orgId,
  limit,
  offset
}: {
  orgId: number;
  limit: number;
  offset: number;
}): Promise<SphereResponse> => {
  const res = await client.get<{ result: SphereResponse }>("/main/gettable", {
    params: {
      orgId,
      limit,
      offset,
      hasAral: false,
      sortType: 1,
    },
  });

  return res.data.result;
};




export const getStructStatistics = async (): Promise<Stats> => {
  const res = await client.get<{ result: Stats }>("/Main/GetStructStatistics");
  return res.data.result;
};



export const getRelevantData = async (): Promise<CardItem[]> => {
  const res = await client.get<{ result: { data: CardItem[] } }>(
    "/main/gettable?offset=0&limit=4&isActual=true&sortType=2"
  );
  return res.data.result.data;
};



export const getPopularData = async (): Promise<CardItem[]> => {
  const res = await client.get<{ result: { data: CardItem[] } }>(
    "/main/gettable?offset=0&limit=4&statusId=2&orderType=2"
  );
  return res.data.result.data;
};

const normalizeNews = (raw: RawNewsItem): NewsItem => {
  return {
    slug: raw.slug,
    title: {
      uzbText: raw.uzbTitle,
      rusText: raw.rusTitle,
      uzbKrText: raw.uzbKrTitle,
      engText: raw.engTitle,
    },
    shortText: {
      uzbText: raw.uzbShortText,
      rusText: raw.rusShortText,
      uzbKrText: raw.uzbKrShortText,
      engText: raw.engShortText,
    },
    fullText: {
      uzbText: raw.uzbFullText,
      rusText: raw.rusFullText,
      uzbKrText: raw.uzbKrFullText,
      engText: raw.engFullText,
    },
    picture: raw.picture,
    createDate: raw.createDate,
    startDate: raw.startDate,
    endDate: raw.endDate,
    isHackaton: raw.isHackaton,
    isForum: raw.isForum,
    isContest: raw.isContest,
  };
};

export const getNews = async (): Promise<NewsItem[]> => {
  const res = await client.get<{ result: { count: number; data: RawNewsItem[] } }>("/Main/GetNewsList");
  return res.data.result.data.map(normalizeNews);
};

export const getNewsList = async ({
  limit,
  offset,
  text,
  typeId,
}: {
  limit: number;
  offset: number;
  text?: string;
  typeId?: number;
}): Promise<{ count: number; data: NewsItem[] }> => {
  const res = await client.get<{ result: { count: number; data: RawNewsItem[] } }>(
    "/Main/GetNewsList",
    { params: { Limit: limit, Offset: offset, text, typeId } },
  );
  return {
    count: res.data.result.count,
    data: res.data.result.data.map(normalizeNews),
  };
};
export const getNewsBySlug = async (slug: string): Promise<NewsItem> => {
  const res = await client.get<{ result: RawNewsItem }>(
    `/Main/GetNewsId?slug=${slug}`   // endpoint уточни в DevTools!
  );
  return normalizeNews(res.data.result);
};

export const getMainData = async (
  guidId: string,
  limit: number = 20,
  offset: number = 0,
): Promise<MainDataResponse> => {
  const res = await client.post("/Main/GetMainData", {
    guidId: guidId,
    fields: {},
    limit,
    offset,
  });
  return res.data.result;
};

export const getWebServiceToken = async (): Promise<string> => {
  const res = await client.get<{ result: { token: string } }>(
    "https://data.egov.uz/apiPartner/Partner/AddToken",
  );
  return res.data.result.token;
};

export const callWebService = async (params: {
  token: string;
  name: string;
  limit: number;
  offset: number;
  lang: string;
}) => {
  const res = await client.get("https://data.egov.uz/apiPartner/Partner/WebService", { params });
  return res.data;
};

export const getVersions = async ({
  guidId,
  limit,
  offset,
  startDate,
  endDate,
}: {
  guidId: string;
  limit: number;
  offset: number;
  startDate?: string;
  endDate?: string;
}): Promise<VersionsResponse> => {
  const res = await client.get<{ result: VersionsResponse }>("/Main/GetVersions", {
    params: { GuidID: guidId, limit, offset, startDate: startDate ?? "", endDate: endDate ?? "" },
  });
  return res.data.result;
};

export const getById = async (id: string): Promise<StructInfo> => {
  const res = await client.get<{ result: StructInfo }>(`/Main/GetById?id=${id}`)
  return res.data.result
}

export const getOrgTypes = async (): Promise<OrgType[]> => {
  const res = await client.get<{ result: OrgType[] }>("/Ref/GetOrgType", {
    params: { limit: 30, offset: 0 },
  });
  return res.data.result;
};

export const getOrgsByType = async (orgType: number): Promise<Organization[]> => {
  const res = await client.get<{ result: Organization[] }>("/Ref/GetOrg", {
    params: { orgType, limit: 100, offset: 0 },
  });
  return res.data.result;
};

export const getOrgs = async ({
  orgType,
  text,
}: {
  orgType?: number;
  text?: string;
}): Promise<Organization[]> => {
  const res = await client.get<{ result: Organization[] }>("/Ref/GetOrg", {
    params: { orgType, text, limit: 100, offset: 0 },
  });
  return res.data.result;
};

export const postRating = async (tableStructId: string, rate: number) => {
  const res = await client.post("/Request/PostRating", {
    rating: { tableStructId, rate, userName: "" },
  });
  return res.data;
};

export const postComment = async (tableStructId: string, description: string) => {
  const res = await client.post("/Request/PostComment", {
    comment: {
      TableStructId: tableStructId,   // sic — capital T
      description,
      login: null,
      fullName: "Anonim",
    },
  });
  return res.data;
};

export const getComments = async (tableStructId: string): Promise<CommentsResponse> => {
  const res = await client.get<{ result: CommentsResponse }>("/Request/ListComment", {
    params: { TableStructId: tableStructId, SortType: 2 },
  });
  return res.data.result;
};

export const getDownloadedStruct = async (): Promise<DownloadedStruct[]> => {
  const res = await client.get<{ result: DownloadedStruct[] }>("/Main/GetDownloadedStruct");
  return res.data.result;
};

export const getSphereApplication = async (): Promise<SphereApplication[]> => {
  const res = await client.get<{ result: SphereApplication[] }>("/Main/GetSphereApplication");
  return res.data.result;
};

export const getOffers = async ({
  limit,
  offset,
  sortType = 1,
}: {
  limit: number;
  offset: number;
  sortType?: number;
}): Promise<OffersResponse> => {
  const res = await client.get<{ result: OffersResponse }>("/Main/GetOffers", {
    params: { limit, offset, SortType: sortType },
  });
  return res.data.result;
};

export const getDatasets = async ({
  statusId,
  isAi,
  hasAi,
  limit,
  offset,
  sortType = 1,
  orderType,
  text,
  orgId,
  sphereId,
  regionId,
  isAral,
}: {
  statusId?: number;
  isAi?: boolean;
  hasAi?: boolean;
  limit: number;
  offset: number;
  sortType?: number;
  orderType?: number;
  text?: string;
  orgId?: number;
  sphereId?: string;
  regionId?: number;
  isAral?: boolean;
}): Promise<SphereResponse> => {
  const res = await client.get<{ result: SphereResponse }>("/main/gettable", {
    params: { statusId, isAi, hasAi, limit, offset, sortType, orderType, text, orgId, sphereId, regionId, isAral },
  });
  return res.data.result;
};

// /main/gettable's text= param only ever matches a single word — a multi-word phrase (e.g. a
// full official organization name) returns zero rows even when every individual word in it
// matches something. Main/GetSearch (POST, not GET) does real phrase search and is what
// Result.tsx falls back to when gettable's phrase search comes up empty. It has no fullCount,
// so download-format chips can't be shown for results found this way — acceptable since this
// path only runs when the primary search already failed outright.
// Uses plain fetch rather than the shared axios `client` — going through axios, this specific
// call reliably failed with net::ERR_ABORTED (reproduced in both dev and a production build, so
// not a StrictMode/HMR artifact) while an identical fetch() request succeeds every time.
export const searchDatasets = async ({
  text,
  limit,
  offset,
}: {
  text: string;
  limit: number;
  offset: number;
}): Promise<SphereResponse> => {
  const res = await fetch("https://data.egov.uz/apiClient/Main/GetSearch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, limit, offset }),
  });
  const json: { result: SphereResponse } = await res.json();
  return json.result;
};

export const getOrgList = async (): Promise<OrgListItem[]> => {
  const res = await client.get<{ result: OrgListItem[] }>("/Ref/OrgList");
  return res.data.result;
};

export const getOrgMonitoring = async ({
  text,
  limit = 100,
  offset = 0,
  sortType = 1,
}: {
  text?: string;
  limit?: number;
  offset?: number;
  sortType?: number;
}): Promise<{ count: number; data: OrgMonitoringGroup[] }> => {
  const res = await client.get<{ result: { count: number; data: OrgMonitoringGroup[] } }>(
    "/Ref/GetOrgMonitoring",
    { params: { limit, offset, text, sortType } },
  );
  return res.data.result;
};

export const getSphereStatistics = async (): Promise<Sphere[]> => {
  const res = await client.get<{ result: Sphere[] }>("/Main/GetSphereStatistics");
  return res.data.result;
};

export const getSuggestions = async ({
  limit,
  offset,
}: {
  limit: number;
  offset: number;
}): Promise<SuggestionsResponse> => {
  const res = await client.get<{ result: SuggestionsResponse }>("/Main/GetSuggestions", {
    params: { limit, offset },
  });
  return res.data.result;
};

export const getCategory = async (): Promise<DownloadCategory[]> => {
  const res = await client.get<{ result: { count: number; data: DownloadCategory[] } }>("/Ref/GetCategory");
  return res.data.result.data;
};

export const postDownloadInterest = async (interests: string[]): Promise<void> => {
  await client.post("/Request/PostDownload", { request: { interests } });
};

export const postPoll = async (request: PollRequest): Promise<PollResult> => {
  const res = await client.post<{ result: PollResult }>("/Request/PostPoll", { request });
  return res.data.result;
};

export const postOffer = async (offer: OfferRequest): Promise<OfferResult> => {
  const res = await client.post<{ result: OfferResult }>(
    "https://data.egov.uz/apiData/Offer/Post",
    { offer },
  );
  return res.data.result;
};

export const getLaws = async ({
  limit,
  offset,
}: {
  limit: number;
  offset: number;
}): Promise<{ count: number; data: LawItem[] }> => {
  const res = await client.get<{ result: { count: number; data: LawItem[] } }>("/Ref/GetLaw", {
    params: { Limit: limit, offset },
  });
  return res.data.result;
};

const normalizeGlossaryItem = (raw: RawGlossaryItem): GlossaryItem => ({
  id: raw.id,
  title: {
    uzbText: raw.uzbTitle,
    rusText: raw.rusTitle,
    uzbKrText: raw.uzbKrTitle,
    engText: raw.engTitle,
  },
  fullText: {
    uzbText: raw.uzbFullText,
    rusText: raw.rusFullText,
    uzbKrText: raw.uzbKrFullText,
    engText: raw.engFullText,
  },
});

export const getGlossary = async ({
  limit,
  offset,
}: {
  limit: number;
  offset: number;
}): Promise<{ count: number; data: GlossaryItem[] }> => {
  const res = await client.get<{ result: { count: number; data: RawGlossaryItem[] } }>(
    "/Ref/GetInstruction",
    { params: { typeid: 3, Limit: limit, offset } },
  );
  return {
    count: res.data.result.count,
    data: res.data.result.data.map(normalizeGlossaryItem),
  };
};

export const getFaq = async ({
  limit,
  offset,
}: {
  limit: number;
  offset: number;
}): Promise<{ count: number; data: GlossaryItem[] }> => {
  const res = await client.get<{ result: { count: number; data: RawGlossaryItem[] } }>(
    "/Ref/GetInstruction",
    { params: { typeid: 2, Limit: limit, offset } },
  );
  return {
    count: res.data.result.count,
    data: res.data.result.data.map(normalizeGlossaryItem),
  };
};

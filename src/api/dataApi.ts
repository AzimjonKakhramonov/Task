import client from "./client";
import type { CardItem, Sphere, Stats, RawNewsItem, NewsItem, MainDataResponse, StructInfo, SphereResponse, OrgType, Organization } from '../types/data';

export const getAllSets = async (): Promise<CardItem[]> => {
  const res = await client.get<{ result: { data: CardItem[] } }>("/main/gettable?");
  return res.data.result.data;
};

export const getSphereList = async (orgId?: number): Promise<Sphere[]> => {
  const res = await client.get<{ result: Sphere[] }>("/Main/GetSphereList", {
    params: { hasAral: true, orgId },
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
      isAral: false,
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
  };
};

export const getNews = async (): Promise<NewsItem[]> => {
  const res = await client.get<{ result: { count: number; data: RawNewsItem[] } }>("/Main/GetNewsList");
  return res.data.result.data.map(normalizeNews);
};
export const getNewsBySlug = async (slug: string): Promise<NewsItem> => {
  const res = await client.get<{ result: RawNewsItem }>(
    `/Main/GetNewsId?slug=${slug}`   // endpoint уточни в DevTools!
  );
  return normalizeNews(res.data.result);
};

export const getMainData = async (guidId: string): Promise<MainDataResponse> => {
  const res = await client.post("/Main/GetMainData", {
    guidId: guidId,
    fields: {},
    limit: 20,
    offset: 0,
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


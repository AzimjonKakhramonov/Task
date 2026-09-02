import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "@dr.pogodin/react-helmet";
import { lazy, Suspense } from "react";
import "./index.css";
import App from "./App.js";
const Home = lazy(() => import("./pages/Home"));
import Organization from "./pages/Organization";
import Statistics from "./pages/Statistics";
import AiData from "./pages/AiData";
import Datasets from "./pages/Datasets";
import News from "./pages/News";
import NewsList from "./pages/NewsList";
import Monitoring from "./pages/Monitoring";
import Instructions from "./pages/Instructions";
import SphereDataSets from "./pages/SphereDataSets.js";
import Result from "./pages/Result";
import Data from "./pages/Data";
const Glossary = lazy(() => import("./pages/Glossary"));
import LegislativeActs from "./pages/LegislativeActs";
import Faq from "./pages/Faq";
import TermsOfUse from "./pages/TermsOfUse";
import AboutOpenData from "./pages/AboutOpenData";
import AboutPortal from "./pages/AboutPortal";
import EventsCalendar from "./pages/EventsCalendar";
import RealTimeData from "./pages/RealTimeData";
import DownloadedDatasets from "./pages/DownloadedDatasets";
import Requests from "./pages/Requests";
import AralSeaRegion from "./pages/AralSeaRegion";
import WebData from "./pages/WebData";
import Survey from "./pages/Survey";
import OfferRequest from "./pages/OfferRequest";
import "./i18n";
import { BreadcrumbProvider } from "./context/BreadCrumbsContext";
import { AccessibilityProvider } from "./context/AccesebilityContext";
import OrgDataSets from "./pages/OrgDataSets";
import NotFound from "./pages/NotFound";
import HighRatings from "./pages/HighRatings";
import Rejected from "./pages/Rejected";
import Downloads from "./pages/Downloads";
import Newsletter from "./pages/Newsletter";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 2,
    },
  },
});

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: "/organization", element: <Organization /> },
      { path: "/statistics", element: <Statistics /> },
      { path: "/highratings", element: <HighRatings /> },
      { path: "/rejected", element: <Rejected /> },
      { path: "/downloads", element: <Downloads /> },
      { path: "/newsletter", element: <Newsletter /> },
      { path: "/ai-data", element: <AiData /> },
      { path: "/web-data", element: <WebData /> },
      { path: "/datasets", element: <Datasets /> },
      { path: "/news", element: <NewsList /> },
      { path: "/news/:slug", element: <News /> },
      { path: "/monitoring", element: <Monitoring /> },
      { path: "/instractions", element: <Instructions /> },
      { path: "/glossary", element: <Glossary /> },
      { path: "/legislativeacts", element: <LegislativeActs /> },
      { path: "/faq", element: <Faq /> },
      { path: "/survey", element: <Survey /> },
      { path: "/requests", element: <OfferRequest /> },
      { path: "/termsofuse", element: <TermsOfUse /> },
      { path: "/about-open-data", element: <AboutOpenData /> },
      { path: "/about", element: <AboutPortal /> },
      { path: "/calendar", element: <EventsCalendar /> },
      { path: "/real-time", element: <RealTimeData /> },
      { path: "/downloadeddatasets", element: <DownloadedDatasets /> },
      { path: "/offers", element: <Requests /> },
      { path: "/aral-sea", element: <AralSeaRegion /> },
      {
        path: "/spheredatasets/:sphereId",
        element: <SphereDataSets />,
      },
      { path: "/result", element: <Result /> },
      {
        path: "/data/:structId",
        element: <Data />,
      },

      { path: "/organization/:orgId", element: <OrgDataSets /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Root element not found");
createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AccessibilityProvider>
        <BreadcrumbProvider>
          <HelmetProvider>
            <RouterProvider router={router} />
          </HelmetProvider>
        </BreadcrumbProvider>
      </AccessibilityProvider>
    </QueryClientProvider>
  </StrictMode>,
);

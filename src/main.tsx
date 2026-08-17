import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "@dr.pogodin/react-helmet";
import "./index.css";
import App from "./App.js";
import Home from "./pages/Home";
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
import Glossary from "./pages/Glossary";
import LegislativeActs from "./pages/LegislativeActs";
import Faq from "./pages/Faq";
import TermsOfUse from "./pages/TermsOfUse";
import "./i18n";
import { BreadcrumbProvider } from "./context/BreadCrumbsContext";
import { AccessibilityProvider } from "./context/AccesebilityContext";
import OrgDataSets from "./pages/OrgDataSets";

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
      { path: "/aidata", element: <AiData /> },
      { path: "/datasets", element: <Datasets /> },
      { path: "/news", element: <NewsList /> },
      { path: "/news/:slug", element: <News /> },
      { path: "/monitoring", element: <Monitoring /> },
      { path: "/instractions", element: <Instructions /> },
      { path: "/glossary", element: <Glossary /> },
      { path: "/legislativeacts", element: <LegislativeActs /> },
      { path: "/faq", element: <Faq /> },
      { path: "/termsofuse", element: <TermsOfUse /> },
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

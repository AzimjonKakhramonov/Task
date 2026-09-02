import { useState } from "react";
import { Helmet } from '@dr.pogodin/react-helmet'; // New import
import { useAccessibility } from "./context/AccesebilityContext";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import Header from "./components/layouts/Header";
import Footer from './components/layouts/Footer';
import Infobuttons from './components/layouts/Infobuttons';
import ErrorBoundary from './components/shared/ErrorBoundary';
import FeedbackModal from './components/ui/FeedbackModal';
import { useGlobalSearchShortcut } from './hooks/useGlobalSearchShortcut';

function App() {
  const { fontSize, colorMode } = useAccessibility();
  const location = useLocation();
  const modeClass = colorMode !== "normal" ? `${colorMode}-mode` : "";
  useGlobalSearchShortcut();
  // Single shared instance — Footer's "Обратная связь" link and Infobuttons' "contactUs" button
  // both open the same modal instead of each mounting (and always keeping in the DOM) their own.
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  return (
      <div className={`app-root ${modeClass} min-h-screen  flex flex-col `}>
        <Helmet>
          <style>{`html { font-size: ${fontSize}px !important; }`}</style>
        </Helmet>
        <Header />
        <main className="flex flex-col flex-1  ">
          <Infobuttons onContactClick={() => setFeedbackOpen(true)} />
          <ErrorBoundary key={location.pathname}>
            <div className="flex flex-1 flex-col animate-fade-in-up">
              <Outlet />
            </div>
          </ErrorBoundary>
        </main>
        <Footer onFeedbackClick={() => setFeedbackOpen(true)} />
        <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
        <ScrollRestoration />
      </div>
  );
}

export default App;

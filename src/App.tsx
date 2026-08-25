import { Helmet } from '@dr.pogodin/react-helmet'; // New import
import { useAccessibility } from "./context/AccesebilityContext";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import Header from "./components/layouts/Header";
import Footer from './components/layouts/Footer';
import Infobuttons from './components/layouts/Infobuttons';
import ErrorBoundary from './components/shared/ErrorBoundary';

function App() {
  const { fontSize, colorMode } = useAccessibility();
  const location = useLocation();
  const modeClass = colorMode !== "normal" ? `${colorMode}-mode` : "";
  return (
      <div className={`app-root ${modeClass} min-h-screen  flex flex-col `}>
        <Helmet>
          <style>{`html { font-size: ${fontSize}px !important; }`}</style>
        </Helmet>
        <Header />
        <main className="flex flex-col flex-1  ">
          <Infobuttons  />
          <ErrorBoundary key={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
        <Footer />
        <ScrollRestoration />
      </div>
  );
}

export default App;

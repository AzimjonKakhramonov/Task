import { Helmet } from '@dr.pogodin/react-helmet'; // New import
import { useAccessibility } from "./context/AccesebilityContext";
import { Outlet } from "react-router-dom";
import Header from "./components/layouts/Header";
import Footer from './components/layouts/Footer';
import Infobuttons from './components/layouts/Infobuttons';

function App() {
  const { fontSize, colorMode } = useAccessibility();
  const modeClass = colorMode !== "normal" ? `${colorMode}-mode` : "";
  return (
      <div className={`app-root ${modeClass} min-h-screen  flex flex-col `}>
        <Helmet>
          <style>{`html { font-size: ${fontSize}px !important; }`}</style>
        </Helmet>
        <Header />
        <main className="flex flex-col flex-1  ">
          <Infobuttons  />
          <Outlet />
        </main>
        <Footer />
      </div>
  );
}

export default App;

import { useState } from "react";
import { FaUserAlt } from "react-icons/fa";
import { Link, NavLink } from "react-router-dom";
import LanguageDropdown from "../ui/LanguageDropdown";
import Container from "../shared/Container";
import { useTranslation } from "react-i18next";
import AccessibilityControls from "../shared/AccessibilityControls";
import { RxHamburgerMenu } from "react-icons/rx";
import { RiCloseLargeFill } from "react-icons/ri";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();

  const navLinks = [
    { to: "/organization", label: t("nav.organization") },
    { to: "/news", label: t("nav.news") },
    { to: "/monitoring", label: t("nav.monitoring") },
    { to: "/statistics", label: t("nav.statistics") },
    { to: "/ai-data", label: t("nav.aiData") },
    { to: "/datasets", label: t("nav.dataSets") },
  ];

  return (
    <div className="bg-gradient-header shadow-2xl shadow-primary/20">
      {/* ========== Desktop ========== */}
      <Container>
        <div className="hidden lg:flex justify-between items-center py-2">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-4">
            <img className="w-full" src="/Frame1.svg" alt="logo" />
            <p className="hidden xl:flex flex-col items-start text-white ">
              {t("nav.portal")
                .trim()
                .split(/\s+/)
                .map((word) => (
                  <span key={word} className="text-subtitle-3 font-medium ">
                    {word}
                  </span>
                ))}
            </p>
          </Link>

          {/* Nav links */}
          <nav className="flex items-center shrink-0  ">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={label}
                to={to}
                className={({ isActive }) =>
                  `text-white text-subtitle-3 py-3 px-3 border  xl:text-button-smallt rounded-2xl  transition-colors duration-300 whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-gray-300/10 border-gray-400/30"
                      : "border-transparent hover:bg-gray-300/10 hover:border-gray-400/30"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 text-white shrink-0">
            <AccessibilityControls />
            <LanguageDropdown />

            <button className="flex items-center gap-2 text-base bg-gray-300/6 border border-gray-400/30 rounded-xl py-2 px-3 shrink-0 whitespace-nowrap">
              <FaUserAlt className="text-xl" />
              {t("nav.login")}
            </button>
          </div>
        </div>
      </Container>

      {/* ========== Mobile ========== */}
      <Container>
        <div className="lg:hidden flex justify-between items-center py-3">
          <div className="flex items-center gap-5 text-white">
            <Link to="/">
              <img src="/Frame1.svg" alt="logo" />
            </Link>

            <button onClick={() => setOpen(true)} aria-label="Open menu">
              <RxHamburgerMenu className="text-4xl" />
            </button>

            <div className="hidden md:block">
              <AccessibilityControls />
            </div>
          </div>

          <div className="text-white">
            <LanguageDropdown />
          </div>
        </div>

        {/* Backdrop */}
        <div
          onClick={() => setOpen(false)}
          className={`lg:hidden fixed inset-0 z-[999] bg-black/40 transition-opacity duration-300 ${
            open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        />

        {/* Side drawer */}
        <div
          className={`lg:hidden fixed top-0 left-0 z-[999] h-full w-[280px] bg-primary transform transition-transform duration-300 ease-out ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="p-6 flex flex-col gap-4 items-start">
            <button onClick={() => setOpen(false)} aria-label="Close menu">
              <RiCloseLargeFill className="text-2xl text-white" />
            </button>

            {navLinks.map(({ to, label }) => (
              <NavLink
                key={label}
                to={to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `text-white text-subtitle-3 transition-colors ${isActive ? "text-white-60" : "hover:text-white-60"}`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Navbar;
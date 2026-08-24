import { Link, useLocation } from 'react-router-dom';
import { useBreadcrumbsContext } from '../../context/BreadCrumbsContext'
import { MdArrowForwardIos } from "react-icons/md";
import { IoIosArrowForward } from "react-icons/io";



const Breadcrumbs = () => {
  const { crumbs } = useBreadcrumbsContext();  // читаем из твоего контекста
  const location = useLocation();

  const visible = crumbs.filter((c) => c.label?.trim());

  if (location.pathname === "/") return null;  // скрыть на Home
  if (visible.length === 0) return null;         // скрыть если пусто

  return (
    <nav className="flex items-center bg-white rounded-xl px-6 gap-2 text-sm flex-wrap py-3 mt-7" >

      {visible.map((crumb, index) => (
        <span key={crumb.label} className="flex items-center gap-2">

          {/* Ссылка или текст */}
          {crumb.to ? (
            <Link to={crumb.to} className="text-primary text-subtitle-3 hover:underline">
              {crumb.label}
            </Link>
          ) : (
            <span className="text-gray-700 font-medium">
              {crumb.label}
            </span>
          )}

          {/* Разделитель — кроме последней */}
          {index < visible.length - 1 && (
            <span className="text-gray-700 text-subtitle-3"><MdArrowForwardIos /></span>
          )}

        </span>
      ))}
    </nav>

  )
}

export default Breadcrumbs
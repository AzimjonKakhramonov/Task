// hooks/useBreadcrumbs.ts
import { useEffect } from "react";
import { useBreadcrumbsContext } from "../context/BreadCrumbsContext";
import type { Crumb } from "../context/BreadCrumbsContext";

export const useBreadcrumbs = (crumbs: Crumb[]) => {
    const { setCrumbs } = useBreadcrumbsContext();

    useEffect(() => {
        setCrumbs(crumbs);
    }, [JSON.stringify(crumbs)]);
};
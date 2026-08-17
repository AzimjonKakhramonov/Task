import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    className?: string;
}

const buildPageNumbers = (currentPage: number, totalPages: number): (number | "...")[] => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
        return pages;
    }
    pages.push(1);
    if (currentPage > 4) pages.push("...");
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 3) pages.push("...");
    pages.push(totalPages);
    return pages;
};

const navBtnClass =
    "flex items-center justify-center min-w-[42px] h-10 rounded-lg border border-gray-200 bg-white text-primary disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors";

const Pagination = ({ currentPage, totalPages, onPageChange, className = "" }: PaginationProps) => {
    const [jumpValue, setJumpValue] = useState(String(currentPage));

    useEffect(() => {
        setJumpValue(String(currentPage));
    }, [currentPage]);

    if (totalPages <= 1) return null;

    const goTo = (page: number) => {
        const clamped = Math.min(Math.max(page, 1), totalPages);
        if (clamped !== currentPage) onPageChange(clamped);
    };

    const commitJump = () => {
        const parsed = Number(jumpValue);
        if (Number.isFinite(parsed) && parsed >= 1) {
            goTo(Math.round(parsed));
        } else {
            setJumpValue(String(currentPage));
        }
    };

    return (
        <div className={`flex flex-wrap items-center justify-center gap-2 sm:gap-3 ${className}`}>
            <button type="button" className={navBtnClass} disabled={currentPage === 1} onClick={() => goTo(1)} aria-label="First page">
                <ChevronsLeft size={18} />
            </button>
            <button type="button" className={navBtnClass} disabled={currentPage === 1} onClick={() => goTo(currentPage - 1)} aria-label="Previous page">
                <ChevronLeft size={18} />
            </button>

            {buildPageNumbers(currentPage, totalPages).map((num, idx) =>
                num === "..." ? (
                    <span key={`ell-${idx}`} className="min-w-[42px] h-10 flex items-center justify-center text-gray-400">
                        ...
                    </span>
                ) : (
                    <button
                        key={num}
                        type="button"
                        onClick={() => goTo(num)}
                        className={`min-w-[42px] h-10 px-2 rounded-lg font-medium transition-colors ${
                            num === currentPage ? "bg-primary-dark text-white" : "bg-gray-100 hover:bg-gray-200"
                        }`}
                    >
                        {num}
                    </button>
                )
            )}

            <button
                type="button"
                className={navBtnClass}
                disabled={currentPage === totalPages}
                onClick={() => goTo(currentPage + 1)}
                aria-label="Next page"
            >
                <ChevronRight size={18} />
            </button>
            <button
                type="button"
                className={navBtnClass}
                disabled={currentPage === totalPages}
                onClick={() => goTo(totalPages)}
                aria-label="Last page"
            >
                <ChevronsRight size={18} />
            </button>

            <input
                type="text"
                inputMode="numeric"
                value={jumpValue}
                onChange={(e) => setJumpValue(e.target.value.replace(/[^0-9]/g, ""))}
                onKeyDown={(e) => e.key === "Enter" && commitJump()}
                onBlur={commitJump}
                className="w-14 h-10 text-center border border-gray-200 rounded-lg outline-none focus:border-primary transition-colors"
                aria-label="Jump to page"
            />
        </div>
    );
};

export default Pagination;

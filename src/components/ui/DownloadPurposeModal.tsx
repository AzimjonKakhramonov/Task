import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { IoMdClose } from "react-icons/io";
import { getCategory, postDownloadInterest } from "../../api/dataApi";
import { useLocalizedText } from "../../utils";

interface DownloadPurposeModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

// Тот же опросник "с какой целью скачиваете", что и на data.egov.uz перед выдачей файла:
// категории приходят из Ref/GetCategory, выбор пишется в Request/PostDownload,
// сабмит без единой отмеченной галочки ничего не делает — так же ведёт себя и живой сайт.
const DownloadPurposeModal = ({ open, onClose, onConfirm }: DownloadPurposeModalProps) => {
  const { t } = useTranslation();
  const { getLocalizedText } = useLocalizedText();
  const [selected, setSelected] = useState<string[]>([]);

  const { data: categories, isLoading } = useQuery({
    queryKey: ["getCategory"],
    queryFn: getCategory,
    enabled: open,
    staleTime: Infinity,
  });

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = () => {
    if (selected.length === 0) return;
    postDownloadInterest(selected).catch(() => {});
    onConfirm();
    onClose();
  };

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <div
        className={`fixed inset-0 z-[998] bg-black/50 transition-opacity duration-300
          ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
        `}
        onClick={onClose}
      />
      <div
        className={`fixed inset-0 z-[999] flex items-center justify-center px-4 transition-all duration-300
          ${open ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}
        `}
      >
        <div className="bg-white rounded-md shadow-25 p-8 w-[420px] max-w-full">
          <div className="flex items-start justify-between gap-4 mb-5">
            <h3 className="text-h6 text-black">{t("download.title")}</h3>
            <button type="button" onClick={onClose} className="text-black/40 text-h5 shrink-0">
              <IoMdClose />
            </button>
          </div>

          <div className="flex flex-col gap-3 mb-6">
            {isLoading ? (
              <div className="flex justify-center py-4">
                <div className="h-6 w-6 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
              </div>
            ) : (
              categories?.map((cat) => (
                <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selected.includes(cat.id)}
                    onChange={() => toggle(cat.id)}
                    className="w-4 h-4 accent-primary"
                  />
                  <span className="text-body-2 text-black">{getLocalizedText(cat.categoryName)}</span>
                </label>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full py-3 rounded bg-primary text-white font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
          >
            {t("download.submit")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DownloadPurposeModal;

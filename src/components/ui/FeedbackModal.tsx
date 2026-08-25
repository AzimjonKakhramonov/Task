import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IoMdClose } from "react-icons/io";

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

// Живой сайт: клик по "Обратная связь" открывает эту же модалку поверх текущей страницы, без перехода по URL.
// На самой live-сайте форма ни к чему не подключена — здесь тоже статика: "Отправить" просто закрывает модалку.
const FeedbackModal = ({ open, onClose }: FeedbackModalProps) => {
  const { t } = useTranslation();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleClose = () => {
    setFullName("");
    setEmail("");
    setMessage("");
    onClose();
  };

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <div
        className={`fixed inset-0 z-[998] bg-black/50 transition-opacity duration-300
          ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
        `}
        onClick={handleClose}
      />
      <div
        className={`fixed inset-0 z-[999] flex items-center justify-center px-4 transition-all duration-300
          ${open ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"}
        `}
      >
        <div className="bg-white rounded-md shadow-25 p-8 w-[520px] max-w-full">
          <div className="flex items-start justify-between gap-4 mb-6">
            <h3 className="text-h6 text-black">{t("feedback.title")}</h3>
            <button type="button" onClick={handleClose} className="text-black/40 text-h5 shrink-0 cursor-pointer">
              <IoMdClose />
            </button>
          </div>

          <div className="flex flex-col gap-5 mb-6">
            <div>
              <p className="text-subtitle-2 text-primary-dark mb-2">{t("feedback.nameLabel")}</p>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t("feedback.namePlaceholder")}
                className="w-full border border-gray-300 rounded-md px-4 py-3 text-black placeholder:text-text-40 outline-none"
              />
            </div>
            <div>
              <p className="text-subtitle-2 text-primary-dark mb-2">{t("feedback.emailLabel")}</p>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("feedback.emailPlaceholder")}
                className="w-full border border-gray-300 rounded-md px-4 py-3 text-black placeholder:text-text-40 outline-none"
              />
            </div>
            <div>
              <p className="text-subtitle-2 text-primary-dark mb-2">{t("feedback.messageLabel")}</p>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t("feedback.messagePlaceholder")}
                className="w-full border border-gray-300 rounded-md px-4 py-3 min-h-[120px] resize-y text-black placeholder:text-text-40 outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-full py-3 rounded bg-secondary-dark text-white font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            {t("feedback.submit")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;

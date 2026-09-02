import { useLocalizedText, triggerDownload } from "../../utils";
import { useTranslation } from "react-i18next";
import type { StructInfo } from "../../types/data";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getComments, postComment, postRating, getDownloadUrl, type DownloadFormat } from "../../api/dataApi";
import DownloadPurposeModal from "../ui/DownloadPurposeModal";
import DownloadFormatChips from "../ui/DownloadFormatChips";
import { GoStar } from "react-icons/go";
import { GoStarFill } from "react-icons/go";
import { FiCopy, FiCheck } from "react-icons/fi";

interface PassportViewProps {
    passport: StructInfo | undefined;
}

const DOWNLOAD_LANGUAGES: { code: string; label: string }[] = [
    { code: "uz", label: "Uzb" },
    { code: "uzkr", label: "UzbKr" },
    { code: "ru", label: "Rus" },
    { code: "en", label: "Eng" },
];

// Row order matches the live site's own "Ma'lumotlar uchun havolalar" table exactly.
const LINK_FORMATS: DownloadFormat[] = ["xml", "csv", "json", "xls", "rdf"];

const PassportView = ({ passport }: PassportViewProps) => {
    const [commentText, setCommentText] = useState("");
    const [hoverRating, setHoverRating] = useState(0);
    const [pendingFormat, setPendingFormat] = useState<DownloadFormat | null>(null);
    const [linkLang, setLinkLang] = useState(DOWNLOAD_LANGUAGES[0].code);
    const [copiedFormat, setCopiedFormat] = useState<DownloadFormat | null>(null);
    const queryClient = useQueryClient();
    const { getLocalizedText } = useLocalizedText();
    const { t, i18n } = useTranslation();

    const { mutate: submitRating, isPending } = useMutation({
        mutationFn: (rate: number) => postRating(passport?.structId ?? "", rate),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["getById", passport?.structId] });
        },
    });

    const { mutate: submitComment, isPending: isCommentPending } = useMutation({
        mutationFn: () => postComment(passport!.structId, commentText),
        onSuccess: () => {
            setCommentText("");
            queryClient.invalidateQueries({ queryKey: ["comments", passport?.structId] });
        },
    });

    const { data: comments } = useQuery({
        queryKey: ["comments", passport?.structId],
        queryFn: () => getComments(passport!.structId),
        enabled: !!passport?.structId,
    });

    // маленький компонент строки паспорта — внутри PassportView
    const Row = ({ label, value }: { label: string; value?: string }) => {

        return (
            <div className="py-4 border-b border-gray-400/20">
                <p className="text-subtitle-2 text-primary-dark mb-2">{label}</p>
                <p className=" text-subtitle-3">{value || "—"}</p>
            </div>
        );
    };

    if (!passport) return null;

    const hasFormats = (passport.tableFields?.length ?? 0) > 0;

    const handleCopyLink = (format: DownloadFormat) => {
        navigator.clipboard.writeText(getDownloadUrl(passport.structId, format, linkLang));
        setCopiedFormat(format);
        setTimeout(() => setCopiedFormat((prev) => (prev === format ? null : prev)), 1500);
    };

    const handleConfirmDownload = () => {
        if (!pendingFormat) return;
        triggerDownload(getDownloadUrl(passport.structId, pendingFormat, i18n.language));
    };

    return (
        <div className="bg-white rounded-xl p-6 mt-6">
            <div>
                <Row label={t("passport.code")} value={passport.name} />
                <Row label={t("passport.dataName")} value={getLocalizedText(passport?.text)} />
                <Row label={t("passport.description")} value={getLocalizedText(passport.description)} />
                <Row label={t("passport.org")} value={getLocalizedText(passport?.orgName)} />
                <Row label={t("passport.owner")} value={passport.fullname} />
                <div className="flex flex-col py-4 border-b border-gray-400/20">
                    <p className="text-subtitle-2 text-primary-dark mb-4">{t("passport.contacts")}</p>
                    <div className="flex items-center gap-2">
                        <p className="text-subtitle-2">{t("passport.phone")}</p>
                        <p className="text-subtitle-2">{passport.telephone}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <p className="text-subtitle-2">E-mail:</p>
                        <p className="text-subtitle-2 border-b border-transparent text-primary-light hover:border-primary-light ">{passport.ogrEmail}</p>
                    </div>
                    <p className=" text-subtitle-2">{t("passport.webLink")}</p>
                </div>
                {hasFormats && (
                    <div className="py-4 border-b border-gray-400/20">
                        <p className="text-subtitle-2 text-primary-dark mb-2">{t("passport.dataFormat")}</p>
                        <div className="mb-4">
                            <DownloadFormatChips onSelect={setPendingFormat} />
                        </div>
                        <div className="overflow-x-auto rounded">
                            <table className="w-full min-w-[520px] border-collapse text-subtitle-3 table-fixed">
                                <thead>
                                    <tr className="bg-primary text-white">
                                        <th className="px-4 py-2 text-left font-normal whitespace-nowrap">{t("passport.downloadLinks")}</th>
                                        {DOWNLOAD_LANGUAGES.map(({ code, label }) => (
                                            <th key={code} className="w-20 p-0">
                                                <button
                                                    type="button"
                                                    onClick={() => setLinkLang(code)}
                                                    className={`w-full px-2 py-2 border-l border-white/10 cursor-pointer transition-colors truncate ${linkLang === code ? "bg-primary-dark" : "hover:bg-primary-dark/60"
                                                        }`}
                                                >
                                                    {label}
                                                </button>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {LINK_FORMATS.map((format, i) => (
                                        <tr key={format} className={i % 2 === 1 ? "bg-bg-gray" : "bg-white"}>
                                            <td className="px-4 py-2 uppercase font-medium text-primary-dark">{format}</td>
                                            <td colSpan={DOWNLOAD_LANGUAGES.length} className="px-4 py-2">
                                                <div className="flex items-center justify-between gap-3 min-w-0">
                                                    <span className="min-w-0 flex-1 truncate text-text-60">
                                                        {getDownloadUrl(passport.structId, format, linkLang)}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopyLink(format)}
                                                        title={t("common.copyLink") as string}
                                                        className="shrink-0 text-primary hover:text-primary-dark transition-colors cursor-pointer"
                                                    >
                                                        {copiedFormat === format ? <FiCheck className="text-success" /> : <FiCopy />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                <Row label={t("passport.published")} value={passport.createDate?.slice(0, 10)} />
                <Row label={t("passport.keywords")} value={passport.metaTags} />
                <Row label={t("passport.updated")} value={passport.updateDate?.slice(0, 10)} />
            </div>
            {/* rating */}
            <div className="my-4 py-4 border-b border-gray-400/20 ">
                <p className="text-primary-dark text-body-1 mb-3">{t("passport.rateDataset")}</p>

                {/* stars + average */}
                <div className="flex items-center gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            disabled={isPending}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => submitRating(star)}
                            className="text-xl transition-all cursor-pointer hover:scale-110 disabled:cursor-default disabled:opacity-60"
                        >
                            {star <= (hoverRating || Math.round(passport.rating))
                                ? <GoStarFill className="text-primary-light" />
                                : <GoStar className="text-primary-light"/>
                            }
                        </button>
                    ))}
                </div>
                <p className="text-body-1 mb-4">
                    {passport.rating.toFixed(1)} ({passport.ratingCount} {t("passport.votes")})
                </p>

                {/* distribution */}
                <div className="flex flex-col gap-1">
                    {[
                        { star: 5, count: passport.fiveCount },
                        { star: 4, count: passport.fourCount },
                        { star: 3, count: passport.threeCount },
                        { star: 2, count: passport.secondCount },
                        { star: 1, count: passport.firstCount },
                    ].map(({ star, count }) => {
                        const max = Math.max(
                            passport.fiveCount, passport.fourCount, passport.threeCount,
                            passport.secondCount, passport.firstCount, 1,
                        );
                        return (
                            <div key={star} className="flex items-center gap-2 text-body-">
                               <div className="flex items-center gap-1 ">
                                <GoStarFill className="text-primary-light text-xl "/>
                                 <span className="text-black  text-md font-semibold"> {star}</span>
                               </div>
                                <div className="max-w-[120px] w-full h-1 bg-text-5 rounded">
                                    <div
                                        className="h-full bg-primary-light rounded transition-all"
                                        style={{ width: `${(count / max) * 100}%` }}
                                    />
                                </div>
                                <span className="w-10 text-right">{count}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
            <div className="">
                <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t("passport.commentPlaceholder")}
                    className="w-full border border-gray-400/30 rounded-md p-3 min-h-[120px] resize-y"
                />
                <button
                    onClick={() => submitComment()}
                    disabled={isCommentPending || !commentText.trim()}
                    className="bg-secondary-dark text-white px-6 py-2 rounded-md mt-3 disabled:opacity-50"
                >
                    {t("passport.submit")}
                </button>
            </div>
            <div className="py-4">

                <p className="text-subtitle-2 text-primary-dark mb-4">{t("passport.comments")}</p>

                {comments?.data.length ? (
                    <div className="flex flex-col gap-4">
                        {comments.data.map((comment, i) => (
                            <div key={i} className="border-b border-gray-400/20 pb-3">
                                <div className="flex items-center gap-3 mb-1">
                                    <span className="font-medium">{comment.fullname}</span>
                                    <span className="text-text-40 text-body-3">
                                        {comment.createDate?.slice(0, 10)}
                                    </span>
                                </div>
                                <p className="text-subtitle-3">{comment.description}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-text-60">{t("passport.noComments")}</p>
                )}
            </div>

            <DownloadPurposeModal
                open={pendingFormat !== null}
                onClose={() => setPendingFormat(null)}
                onConfirm={handleConfirmDownload}
            />
        </div>
    );
};

export default PassportView;
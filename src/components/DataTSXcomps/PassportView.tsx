import { useLocalizedText, triggerDownload } from "../../utils";
import { useTranslation } from "react-i18next";
import type { StructInfo } from "../../types/data";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getComments, postComment, postRating, getDownloadUrl, type DownloadFormat } from "../../api/dataApi";
import DownloadPurposeModal from "../ui/DownloadPurposeModal";
import { GoStar } from "react-icons/go";
import { GoStarFill } from "react-icons/go";

interface PassportViewProps {
    passport: StructInfo | undefined;
}

const FILE_FORMATS: DownloadFormat[] = ["xml", "csv", "json", "xls", "rdf"];
const FILE_FORMAT_OPACITY = [1, 0.9, 0.8, 0.6, 0.5];

const DOWNLOAD_LANGUAGES: { code: string; label: string }[] = [
    { code: "uz", label: "Uzb" },
    { code: "uzkr", label: "UzbKr" },
    { code: "ru", label: "Rus" },
    { code: "en", label: "Eng" },
];

const PassportView = ({ passport }: PassportViewProps) => {
    const [commentText, setCommentText] = useState("");
    const [hoverRating, setHoverRating] = useState(0);
    const [pendingFormat, setPendingFormat] = useState<DownloadFormat | null>(null);
    const queryClient = useQueryClient();
    const { getLocalizedText } = useLocalizedText();
    const { t, i18n } = useTranslation();

    console.log("Паспорт", passport);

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
                        <div className="flex items-center flex-wrap gap-1.5 mb-4">
                            {FILE_FORMATS.map((format, i) => (
                                <span
                                    key={format}
                                    onClick={() => setPendingFormat(format)}
                                    style={{ opacity: FILE_FORMAT_OPACITY[i] }}
                                    className="bg-primary text-white text-xs font-medium px-2.5 py-3 rounded uppercase cursor-pointer"
                                >
                                    {format}
                                </span>
                            ))}
                        </div>
                        <div className="flex items-center justify-between bg-primary text-white  overflow-hidden">
                            <span className="px-4 py-2 text-subtitle-3">{t("passport.downloadLinks")}</span>
                            <div className="flex items-center">
                                {DOWNLOAD_LANGUAGES.map(({ code, label }) => (
                                    <button
                                        key={code}
                                        type="button"
                                        onClick={() => {
                                            i18n.changeLanguage(code);
                                            localStorage.setItem("language", code);
                                        }}
                                        className={`px-7 py-2 text-subtitle-3  border-l bg-gray-400/30 z-90 cursor-pointer transition-colors ${i18n.language === code ? "bg-primary" : "hover:bg-primary"
                                            }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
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
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="text-xl transition-all cursor-pointer hover:scale-110 "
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
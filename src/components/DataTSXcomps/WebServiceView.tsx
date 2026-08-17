import { useState, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getWebServiceToken, callWebService } from "../../api/dataApi";

// data.egov.uz's own Web service panel always uses these fixed defaults —
// only accessToken is interactive there, so we match that exactly.
const LIMIT = 5;
const OFFSET = 0;
const LANG_MAP: Record<string, string> = { uz: "uz", ru: "ru", uzkr: "kr", en: "eng" };

const WebServiceView = ({ datasetCode }: { datasetCode: string | undefined }) => {
    const { t, i18n } = useTranslation();
    const [token, setToken] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);
    const [resultError, setResultError] = useState<string | null>(null);

    const lang = LANG_MAP[i18n.language] ?? "uz";

    const tokenMutation = useMutation({
        mutationFn: getWebServiceToken,
        onSuccess: (newToken) => setToken(newToken),
    });

    const sendMutation = useMutation({
        mutationFn: () =>
            callWebService({ token: token!, name: datasetCode ?? "", limit: LIMIT, offset: OFFSET, lang }),
        onSuccess: (data) => {
            setResult(JSON.stringify(data, null, 2));
            setResultError(null);
        },
        onError: () => {
            setResult(null);
            setResultError(t("webservice.sendError"));
        },
    });

    if (!datasetCode) return null;

    const url = token
        ? `https://data.egov.uz/apiPartner/Partner/WebService?token=${token}&name=${encodeURIComponent(datasetCode)}&offset=${OFFSET}&limit=${LIMIT}&lang=${lang}`
        : "";

    const rows: { key: string; value: ReactNode }[] = [
        {
            key: "accessToken",
            value: token ? (
                <span className="break-all">{token}</span>
            ) : (
                <button
                    type="button"
                    onClick={() => tokenMutation.mutate()}
                    disabled={tokenMutation.isPending}
                    className="bg-primary text-white text-sm font-semibold px-4 py-1.5 rounded hover:bg-primary transition-colors disabled:opacity-50 cursor-pointer"
                >
                    {tokenMutation.isPending ? "…" : t("webservice.getToken")}
                </button>
            ),
        },
        { key: "lang", value: "uz / ru / kr / eng" },
        { key: "limit", value: LIMIT },
        { key: "offset", value: OFFSET },
    ];

    return (
        <div className="flex flex-col lg:flex-row gap-6 mt-6 items-start">
            <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-black/5 w-full lg:max-w-[820px] shrink-0">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-primary">
                            <th className="p-3 text-xs text-white font-semibold uppercase tracking-wide border-r border-white/10">
                                {t("webservice.fieldName")}
                            </th>
                            <th className="p-3 text-xs text-white font-semibold uppercase tracking-wide">
                                {t("webservice.value")}
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {rows.map((row, i) => (
                            <tr key={row.key} className={i % 2 === 1 ? "bg-bg-gray" : "bg-white"}>
                                <td className="p-3 text-body-3 text-primary font-medium">{row.key}</td>
                                <td className="p-3 text-body-3">{row.value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {token && (
                    <div className="p-4 border-t border-black/5">
                        <p className="text-body-3 font-semibold mb-2">{t("webservice.url")}</p>
                        <textarea
                            readOnly
                            value={url}
                            rows={2}
                            className="w-full text-body-3 border border-gray-200 rounded p-2 outline-none resize-none bg-bg-gray"
                        />
                        <div className="flex justify-end mt-3">
                            <button
                                type="button"
                                onClick={() => sendMutation.mutate()}
                                disabled={sendMutation.isPending}
                                className="bg-primary text-white text-sm font-semibold px-6 py-2 rounded hover:bg-primary transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                {sendMutation.isPending ? "…" : t("webservice.send")}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-white rounded-2xl shadow-md border border-black/5 flex-1 w-full min-h-[200px] p-4 overflow-x-auto">
                {result ? (
                    <pre className="text-body-3 whitespace-pre-wrap break-words">{result}</pre>
                ) : resultError ? (
                    <p className="text-error text-body-3">{resultError}</p>
                ) : (
                    <p className="text-text-40 text-body-3">{t("webservice.responsePlaceholder")}</p>
                )}
            </div>
        </div>
    );
};

export default WebServiceView;

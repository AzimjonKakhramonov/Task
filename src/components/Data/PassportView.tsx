import { useLocalizedText } from "../../utils";
import { useTranslation } from "react-i18next";
import type { StructInfo } from "../../types/data";

interface PassportViewProps {
    passport: StructInfo | undefined;
}

const PassportView = ({ passport }: PassportViewProps) => {
    const { getLocalizedText } = useLocalizedText();
    const { t } = useTranslation();

    console.log("Паспорт", passport);
    

    // маленький компонент строки паспорта — внутри PassportView
    const Row = ({ label, value }: { label: string; value?: string }) => {

        return (
            <div className="py-4 border-b border-gray-400/10">
                <p className="text-subtitle-2 text-primary-dark mb-2">{label}</p>
                <p className=" text-subtitle-3">{value || "—"}</p>
            </div>
        );
    };

    if (!passport) return null;

    return (
        <div className="bg-white rounded-xl p-6 mt-6">
            <Row label={t("passport.code")} value={passport.name} />
            <Row label={t("passport.dataName")} value={getLocalizedText(passport?.text)} />
            <Row label={t("passport.description")} value={getLocalizedText(passport.description)} />
            <Row label={t("passport.org")} value={getLocalizedText(passport?.orgName)} />
            <Row label={t("passport.owner")} value={passport.fullname} />
            <div className="flex flex-col py-4 border-b border-gray-400/10">
                <p className="text-subtitle-2 text-primary-dark mb-4">{t("passport.contacts")}</p>
                <div className="flex items-center gap-2">
                    <p className="text-subtitle-2">{t("passport.phone")}</p>
                    <p className="text-subtitle-2">{passport.telephone}</p>
                </div>
                <div className="flex items-center gap-2">
                    <p className="text-subtitle-2">E-mail:</p>
                    <p className="text-subtitle-2 border-b border-transparent text-primary-light hover:border-primary-light ">{passport.ogrEmail}</p>
                </div>
                <p  className=" text-subtitle-2">{t("passport.webLink")}</p>
            </div>
            <Row label={t("passport.published")} value={passport.createDate?.slice(0, 10)} />
            <Row label={t("passport.keywords")} value={passport.metaTags} />
            <Row label={t("passport.updated")} value={passport.updateDate?.slice(0, 10)} />
        </div>
    );
};

export default PassportView;
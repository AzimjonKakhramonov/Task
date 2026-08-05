import Container from '../shared/Container'
import { useTranslation } from "react-i18next";

const Footer = () => {
    const { t } = useTranslation();

    return (
        <footer className='bg-primary'>
            <Container>
                <div className='flex flex-col lg:flex-row lg:flex-wrap lg:justify-between gap-8 lg:gap-6 py-10 lg:py-17'>

                    {/* Логотип и копирайт */}
                    <div className='w-full sm:w-1/2 lg:w-62 flex flex-col justify-start'>
                        <div className="flex items-center gap-4 mb-4">
                            <img className="w-12 h-12" src="/Frame1.svg" alt={t("footer.portalDescription")} />
                            <p className="flex flex-col items-start text-white">
                                {t("nav.portal")
                                    .trim()
                                    .split(/\s+/)
                                    .map((word) => (
                                        <span className="text-text-subtitle-3 font-semibold" key={word}>
                                            {word}
                                        </span>
                                    ))}
                            </p>
                        </div>
                        <p className='text-white'>{t("footer.copyright")}</p>
                        <p className='text-white'>{t("footer.portalDescription")}</p>
                    </div>

                    {/* Контакты */}
                    <div className='flex flex-col w-full sm:w-1/2 lg:w-62 justify-start items-start'>
                        <p className='text-subtitle-2  text-white/70 mb-4'>{t("footer.contacts")}</p>
                        <div className='flex flex-col gap-3'>
                            <ul>
                                <li className='text-white text-subtitle-3 font-normal'>{t("footer.agency")}</li>
                                <li className='text-white font-semibold'>(+998) 71-203-80-00 (1385)</li>
                            </ul>
                            <ul>
                                <li className='text-white text-subtitle-3 font-normal'>{t("footer.support")}</li>
                                <li className='text-white font-semibold'>(+998) 55-501-36-06 (1075)</li>
                            </ul>
                            <ul>
                                <li className='text-white text-subtitle-3 font-normal'>{t("footer.email")}</li>
                                <li className='text-white font-semibold'>opendata@egov.uz</li>
                            </ul>
                            <ul>
                                <li className='text-white text-subtitle-3 font-normal'>{t("footer.address")}</li>
                                <li className='text-white font-semibold'>{t("footer.addressValue")}</li>
                            </ul>
                        </div>
                    </div>

                    {/* Навигация */}
                    <div className='flex flex-col w-full sm:w-1/2 lg:w-62 justify-start items-start'>
                        <p className='text-subtitle-2 text-semibold text-white/70 mb-4'>{t("footer.navigation")}</p>
                        <ul className='flex flex-col gap-3'>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.aboutOpenData")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.aboutPortal")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.termsOfUse")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.legalActs")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.organizations")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.monitoring")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.statistics")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.news")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.eventsCalendar")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.realTimeData")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.suggestions")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.instructions")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.feedback")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.faq")}</li>
                            <li className='text-white text-subtitle-3 font-normal'>{t("footer.glossary")}</li>
                        </ul>
                    </div>

                    {/* Полезные ссылки */}
                    <div className='flex flex-col w-full sm:w-1/2 lg:w-62 justify-start items-start'>
                        <p className='text-subtitle-2 text-semibold text-white/70 mb-4'>{t("footer.usefulLinks")}</p>
                        <ul className='flex flex-col gap-3'>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <a href="https://olddata.gov.uz/" target="_blank" rel="noopener noreferrer" className='hover:text-white-60 transition'>
                                    old.data.gov.uz
                                </a>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <a href="https://egov.uz/" target="_blank" rel="noopener noreferrer" className='hover:text-white-60 transition'>
                                    egov.uz
                                </a>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <a href="https://id.egov.uz/" target="_blank" rel="noopener noreferrer" className='hover:text-white-60 transition'>
                                    id.egov.uz
                                </a>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <a href="https://cs.egov.uz/#/" target="_blank" rel="noopener noreferrer" className='hover:text-white-60 transition'>
                                    cs.egov.uz
                                </a>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <a href="https://reestr.uz/" target="_blank" rel="noopener noreferrer" className='hover:text-white-60 transition'>
                                    reestr.uz
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Разработчик и логотипы */}
                    <div className='flex flex-col w-full lg:w-62 justify-start items-start lg:items-end gap-10'>
                        <p className='text-sm text-white/70 font-semibold'>{t("footer.rightsNotice")}</p>
                        <div className='flex items-center gap-2'>
                            <img className='opacity-40 w-29' src="https://data.egov.uz/_nuxt/img/ep.15a6f3c.svg" alt={t("footer.developedBy")} />
                            <p className='text-white/70 text-xs w-37'>{t("footer.developedBy")}</p>
                        </div>
                        <a href="https://digital.uz/"><img src="/vazirligreference.png" alt="Логотип министерства" className='opacity-40' /></a>
                        <img src="/collect.png" alt="Логотип" />
                    </div>
                </div>
            </Container>
        </footer>
    )
}

export default Footer
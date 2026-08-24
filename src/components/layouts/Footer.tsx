import { useState } from "react";
import Container from '../shared/Container'
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import FeedbackModal from '../ui/FeedbackModal'

const Footer = () => {
    const { t } = useTranslation();
    const [feedbackOpen, setFeedbackOpen] = useState(false);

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

                        {/* Соц. сети */}
                        <div className='flex items-center gap-4 mt-4'>
                            <a href="https://www.youtube.com/c/Davlatstatistikaqomitasi" target="_blank" rel="noopener noreferrer" className='text-white hover:text-white/70 transition' aria-label="YouTube">
                                <svg width="30" height="30" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M14.1667 4.16669H5.83333C3.99238 4.16669 2.5 5.65907 2.5 7.50002V12.5C2.5 14.341 3.99238 15.8334 5.83333 15.8334H14.1667C16.0076 15.8334 17.5 14.341 17.5 12.5V7.50002C17.5 5.65907 16.0076 4.16669 14.1667 4.16669Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M8.33325 7.5L12.4999 10L8.33325 12.5V7.5Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </a>
                            <a href="https://www.instagram.com/uzstataxborot/" target="_blank" rel="noopener noreferrer" className='text-white hover:text-white/70 transition' aria-label="Instagram">
                                <svg width="30" height="30" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M13.3333 3.33331H6.66659C4.82564 3.33331 3.33325 4.8257 3.33325 6.66665V13.3333C3.33325 15.1743 4.82564 16.6666 6.66659 16.6666H13.3333C15.1742 16.6666 16.6666 15.1743 16.6666 13.3333V6.66665C16.6666 4.8257 15.1742 3.33331 13.3333 3.33331Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M10 12.5C11.3807 12.5 12.5 11.3807 12.5 10C12.5 8.61929 11.3807 7.5 10 7.5C8.61929 7.5 7.5 8.61929 7.5 10C7.5 11.3807 8.61929 12.5 10 12.5Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M13.75 6.25V6.251" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </a>
                            <a href="https://www.facebook.com/uzstataxborot" target="_blank" rel="noopener noreferrer" className='text-white hover:text-white/70 transition' aria-label="Facebook">
                                <svg width="16" height="33" viewBox="0 0 11 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M0.833252 7.33333V10.6667H3.33325V16.5H6.66658V10.6667H9.16658L9.99992 7.33333H6.66658V5.66667C6.66658 5.44565 6.75438 5.23369 6.91066 5.07741C7.06694 4.92113 7.2789 4.83333 7.49992 4.83333H9.99992V1.5H7.49992C6.39485 1.5 5.33504 1.93899 4.55364 2.72039C3.77224 3.50179 3.33325 4.5616 3.33325 5.66667V7.33333H0.833252Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </a>
                            <a href="https://t.me/opendatasupport" target="_blank" rel="noopener noreferrer" className='text-white hover:text-white/70 transition' aria-label="Telegram">
                                <svg width="26" height="30" viewBox="0 0 18 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M11.5 6.33331L8.16667 9.66665L13.1667 14.6666L16.5 1.33331L1.5 7.16665L4.83333 8.83331L6.5 13.8333L9 10.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </a>
                        </div>

                        {/* Лицензия Creative Commons */}
                        <a rel="license" href="http://creativecommons.org/licenses/by-sa/4.0/" className='flex items-center gap-2 text-white mt-4'>
                            {t("footer.license")}
                            <img src="https://i.creativecommons.org/l/by-sa/4.0/88x31.png" alt="Creative Commons License" className='border-0' />
                        </a>

                        {/* ODI Open Data Certificate */}
                        <a
                            rel="license"
                            href="https://certificates.theodi.org/datasets/68a42604c7e57e437365f822/certificates/68a42604c7e57e437365f827"
                            className='flex items-center gap-2 text-white mt-4'
                        >
                            <img
                                src="https://certificates.theodi.org/datasets/68a42604c7e57e437365f822/certificates/68a42604c7e57e437365f827/badge.png"
                                alt="Open Data Certificate badge"
                                width={70}
                            />
                            Gold
                        </a>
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
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/about-open-data" className='hover:text-white-60 transition'>{t("footer.aboutOpenData")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/about" className='hover:text-white-60 transition'>{t("footer.aboutPortal")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/termsofuse" className='hover:text-white-60 transition'>{t("footer.termsOfUse")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/legislativeacts" className='hover:text-white-60 transition'>{t("footer.legalActs")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/organization" className='hover:text-white-60 transition'>{t("footer.organizations")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/monitoring" className='hover:text-white-60 transition'>{t("footer.monitoring")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/statistics" className='hover:text-white-60 transition'>{t("footer.statistics")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/news" className='hover:text-white-60 transition'>{t("footer.news")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/calendar" className='hover:text-white-60 transition'>{t("footer.eventsCalendar")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/real-time" className='hover:text-white-60 transition'>{t("footer.realTimeData")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/offers" className='hover:text-white-60 transition'>{t("footer.suggestions")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/instractions" className='hover:text-white-60 transition'>{t("footer.instructions")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <button type="button" onClick={() => setFeedbackOpen(true)} className='hover:text-white-60 transition cursor-pointer text-left'>{t("footer.feedback")}</button>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/faq" className='hover:text-white-60 transition'>{t("footer.faq")}</Link>
                            </li>
                            <li className='text-white text-subtitle-3 font-normal'>
                                <Link to="/glossary" className='hover:text-white-60 transition'>{t("footer.glossary")}</Link>
                            </li>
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
                        <a href="https://egov.uz/">
                            <div className='flex items-center gap-2'>
                                <img className='opacity-40 w-29' src="https://data.egov.uz/_nuxt/img/ep.15a6f3c.svg" alt={t("footer.developedBy")} />
                                <p className='text-white/70 text-xs w-37'>{t("footer.developedBy")}</p>
                            </div>
                        </a>
                        <a href="https://digital.uz/"><img src="/vazirligreference.png" alt="Логотип министерства" className='opacity-40' /></a>
                        <a href="http://www.uz/ru/res/visitor/index?id=45852"><img src="https://cnt0.www.uz/counter/collect?id=45852&r=https%3A//www.google.com/&pg=https%3A//data.egov.uz/eng/about&c=Y&j=N&wh=1666x306&px=24&js=1.3&col=0063AF&t=ffffff&p=DD7900" alt="Логотип" /></a>
                    </div>
                </div>
            </Container>
            <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
        </footer>
    )
}

export default Footer
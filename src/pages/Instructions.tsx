import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BsFileEarmarkArrowDown, BsFileEarmarkPlay } from 'react-icons/bs'
import { IoMdClose } from 'react-icons/io'
import Container from '../components/shared/Container'
import Breadcrumbs from '../components/shared/Breadcrumbs'
import { useBreadcrumbs } from '../hooks/useBreadcrumbs'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

type InstructionRow = {
  id: 'author' | 'user'
  titleKey: 'instructions.authorTitle' | 'instructions.userTitle'
  roleKey: 'instructions.authorRole' | 'instructions.userRole'
}

const rows: InstructionRow[] = [
  { id: 'author', titleKey: 'instructions.authorTitle', roleKey: 'instructions.authorRole' },
  { id: 'user', titleKey: 'instructions.userTitle', roleKey: 'instructions.userRole' },
]

const Instructions = () => {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  // the source videos have no English narration, so the live site drops the Video column entirely in English
  const hasVideo = lang !== 'en'
  // no Cyrillic Uzbek files exist yet — fall back to Latin Uzbek, same language different script
  const fileLang = lang === 'uzkr' ? 'uz' : lang
  const [openVideoId, setOpenVideoId] = useState<InstructionRow['id'] | null>(null)

  useBreadcrumbs([
    { label: t('common.home'), to: '/' },
    { label: t('infoButtons.instructions'), to: undefined },
  ])
  useDocumentTitle(t('infoButtons.instructions'))

  return (
    <div className="bg-bg-gray flex-1">
      <Container>
        <Breadcrumbs />
        <div className="max-w-[75%] mx-auto pb-10">
          <p className="text-h6 my-10">{t('infoButtons.instructions')}</p>

          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="bg-primary text-white">
                  <th className="w-16 px-4 py-3 text-center text-button-medium font-medium">
                    {t('instructions.colNumber')}
                  </th>
                  <th className="px-4 py-3 text-button-medium font-medium">{t('instructions.colDescription')}</th>
                  <th className="w-40 px-4 py-3 text-button-medium font-medium">{t('instructions.colRole')}</th>
                  <th className="w-32 px-4 py-3 text-center text-button-medium font-medium">
                    {t('instructions.colDownload')}
                  </th>
                  {hasVideo && (
                    <th className="w-28 px-4 py-3 text-center text-button-medium font-medium">
                      {t('instructions.colVideo')}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={row.id} className={i % 2 === 1 ? 'bg-bg-gray/60' : undefined}>
                    <td className="px-4 py-4 text-center text-text-60">{i + 1}</td>
                    <td className="px-4 py-4">{t(row.titleKey)}</td>
                    <td className="px-4 py-4">{t(row.roleKey)}</td>
                    <td className="px-4 py-4 text-center">
                      <a
                        href={`/instructions/${row.id}/${row.id}-${fileLang}.pdf`}
                        download
                        title={t('instructions.colDownload')}
                        className="inline-flex text-primary transition-colors hover:text-primary-dark"
                      >
                        <BsFileEarmarkArrowDown className="text-2xl" />
                      </a>
                    </td>
                    {hasVideo && (
                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => setOpenVideoId(row.id)}
                          title={t('instructions.colVideo')}
                          className="inline-flex cursor-pointer text-primary transition-colors hover:text-primary-dark"
                        >
                          <BsFileEarmarkPlay className="text-2xl" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 flex items-center gap-2 text-text-60">
            {t('instructions.geodataFootnote')}
            <a
              href="/instructions/geodata/geo-data.pdf"
              download
              title={t('instructions.colDownload')}
              className="inline-flex text-primary transition-colors hover:text-primary-dark"
            >
              <BsFileEarmarkArrowDown className="text-2xl" />
            </a>
          </p>
        </div>
      </Container>

      {openVideoId && (
        <div onClick={(e) => e.stopPropagation()}>
          <div
            className="fixed inset-0 z-[998] bg-black/70 transition-opacity duration-300"
            onClick={() => setOpenVideoId(null)}
          />
          <div className="fixed inset-0 z-[999] flex items-center justify-center px-4">
            <div className="animate-fade-in-up relative w-full max-w-3xl">
              <button
                type="button"
                onClick={() => setOpenVideoId(null)}
                className="absolute -top-10 right-0 cursor-pointer text-3xl text-white"
              >
                <IoMdClose />
              </button>
              <video
                key={openVideoId}
                src={`/instructions/${openVideoId}/${openVideoId}-${fileLang}.mp4`}
                controls
                autoPlay
                className="w-full rounded-xl bg-black"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Instructions

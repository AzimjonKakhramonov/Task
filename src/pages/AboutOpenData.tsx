import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import Container from '../components/shared/Container'
import NarrowContainer from '../components/shared/NarrowContainer'
import EmptyState from '../components/shared/EmptyState'
import Breadcrumbs from '../components/shared/Breadcrumbs'
import { useBreadcrumbs } from '../hooks/useBreadcrumbs'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getNewsBySlug } from '../api/dataApi'
import { useLocalizedText } from '../utils'
import Skeleton from '../components/shared/Skeleton'

const SKELETON_LINE_WIDTHS = ['100%', '95%', '88%', '100%', '60%', '100%', '92%', '40%']

const ABOUT_OPEN_DATA_SLUG = 'portal-haqida-2'

const AboutOpenData = () => {
  const { t } = useTranslation()
  const { getLocalizedText } = useLocalizedText()

  const { data: page, isLoading, error } = useQuery({
    queryKey: ['aboutOpenData'],
    queryFn: () => getNewsBySlug(ABOUT_OPEN_DATA_SLUG),
  })

  useBreadcrumbs([
    { label: t('common.home'), to: '/' },
    { label: t('footer.aboutOpenData'), to: undefined },
  ])
  useDocumentTitle(t('footer.aboutOpenData'))

  return (
    <div className="bg-bg-gray flex-1">
      <Container>
        <Breadcrumbs />
        <NarrowContainer className="pb-10">
          <div className="bg-white rounded-xl p-7 mt-7">
            <p className="text-h6 mb-6">{t('footer.aboutOpenData')}</p>

            {isLoading ? (
              <div className="flex flex-col gap-3">
                {SKELETON_LINE_WIDTHS.map((width, i) => (
                  <div key={i} className="animate-fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
                    <Skeleton className="h-4" style={{ width }} />
                  </div>
                ))}
              </div>
            ) : error || !page ? (
              <EmptyState message={t('common.notFound')} />
            ) : (
              <div
                className="news-content"
                dangerouslySetInnerHTML={{ __html: getLocalizedText(page.fullText) }}
              />
            )}
          </div>
        </NarrowContainer>
      </Container>
    </div>
  )
}

export default AboutOpenData

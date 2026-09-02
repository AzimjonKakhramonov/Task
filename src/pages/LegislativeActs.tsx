import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import Container from '../components/shared/Container'
import NarrowContainer from '../components/shared/NarrowContainer'
import EmptyState from '../components/shared/EmptyState'
import Breadcrumbs from '../components/shared/Breadcrumbs'
import { useBreadcrumbs } from '../hooks/useBreadcrumbs'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getLaws } from '../api/dataApi'
import { useLocalizedText } from '../utils'
import Skeleton from '../components/shared/Skeleton'

const LegislativeActs = () => {
  const { t } = useTranslation()
  const { getLocalizedText } = useLocalizedText()

  const { data, isLoading, error } = useQuery({
    queryKey: ['laws'],
    queryFn: () => getLaws({ limit: 100, offset: 0 }),
  })

  useBreadcrumbs([
    { label: t('common.home'), to: '/' },
    { label: t('infoButtons.legislativeActs'), to: undefined },
  ])
  useDocumentTitle(t('infoButtons.legislativeActs'))

  const laws = data?.data ?? []

  return (
    <div className="bg-bg-gray flex-1">
      <Container>
        <Breadcrumbs />
        <NarrowContainer className="pb-10">
          <div className="bg-white rounded-xl p-7 mt-7">
            <p className="text-h6 mb-6">{t('infoButtons.legislativeActs')}</p>

            {isLoading ? (
              <ul className="flex flex-col gap-6">
                {Array.from({ length: 7 }).map((_, i) => (
                  <li
                    key={i}
                    className="flex flex-col gap-2 animate-fade-in-up"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </li>
                ))}
              </ul>
            ) : error || laws.length === 0 ? (
              <EmptyState message={t('common.notFound')} />
            ) : (
              <ul className="flex flex-col gap-6">
                {laws.map((law) => (
                  <li key={law.id}>
                    <a
                      href={law.links}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary font-medium leading-relaxed hover:underline"
                    >
                      • {getLocalizedText(law.title)}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </NarrowContainer>
      </Container>
    </div>
  )
}

export default LegislativeActs

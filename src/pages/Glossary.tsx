import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import Container from '../components/shared/Container'
import NarrowContainer from '../components/shared/NarrowContainer'
import EmptyState from '../components/shared/EmptyState'
import Breadcrumbs from '../components/shared/Breadcrumbs'
import AccordionList from '../components/shared/AccordionList'
import AccordionListSkeleton from '../components/shared/AccordionListSkeleton'
import { useBreadcrumbs } from '../hooks/useBreadcrumbs'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getGlossary } from '../api/dataApi'

const Glossary = () => {
  const { t } = useTranslation()

  const { data, isLoading, error } = useQuery({
    queryKey: ['glossary'],
    queryFn: () => getGlossary({ limit: 100, offset: 0 }),
  })

  useBreadcrumbs([
    { label: t('common.home'), to: '/' },
    { label: t('infoButtons.glossary'), to: undefined },
  ])
  useDocumentTitle(t('infoButtons.glossary'))

  const terms = data?.data ?? []

  return (
    <div className="bg-bg-gray flex-1">
      <Container>
        <Breadcrumbs />
        <NarrowContainer className="pb-10">
          <p className="text-h6 my-10">{t('infoButtons.glossary')}</p>

          {isLoading ? (
            <AccordionListSkeleton />
          ) : error || terms.length === 0 ? (
            <EmptyState message={t('common.notFound')} />
          ) : (
            <AccordionList items={terms} />
          )}
        </NarrowContainer>
      </Container>
    </div>
  )
}

export default Glossary

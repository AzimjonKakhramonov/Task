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
import { getFaq } from '../api/dataApi'

const Faq = () => {
  const { t } = useTranslation()

  const { data, isLoading, error } = useQuery({
    queryKey: ['faq'],
    queryFn: () => getFaq({ limit: 100, offset: 0 }),
  })

  useBreadcrumbs([
    { label: t('common.home'), to: '/' },
    { label: t('infoButtons.faq'), to: undefined },
  ])
  useDocumentTitle(t('infoButtons.faq'))

  const questions = data?.data ?? []

  return (
    <div className="bg-bg-gray flex-1">
      <Container>
        <Breadcrumbs />
        <NarrowContainer className="pb-10">
          <p className="text-h6 my-10">{t('infoButtons.faq')}</p>

          {isLoading ? (
            <AccordionListSkeleton />
          ) : error || questions.length === 0 ? (
            <EmptyState message={t('common.notFound')} />
          ) : (
            <AccordionList items={questions} />
          )}
        </NarrowContainer>
      </Container>
    </div>
  )
}

export default Faq

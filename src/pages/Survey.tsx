import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import Container from '../components/shared/Container'
import NarrowContainer from '../components/shared/NarrowContainer'
import Breadcrumbs from '../components/shared/Breadcrumbs'
import { useBreadcrumbs } from '../hooks/useBreadcrumbs'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getCategory, postPoll } from '../api/dataApi'
import { useLocalizedText } from '../utils'

const Survey = () => {
  const { t } = useTranslation()
  const { getLocalizedText } = useLocalizedText()

  const [isEasy, setIsEasy] = useState<boolean | null>(null)
  const [isFound, setIsFound] = useState<boolean | null>(null)
  const [interests, setInterests] = useState<string[]>([])

  const { data: categories } = useQuery({
    queryKey: ['getCategory'],
    queryFn: getCategory,
    staleTime: Infinity,
  })

  const { mutate: submitPoll, data: pollResult, isPending, isError } = useMutation({
    mutationFn: () =>
      postPoll({
        isEasy: isEasy ?? false,
        isFound: isFound ?? false,
        interests,
        username: null,
      }),
  })

  const toggleInterest = (id: string) => {
    setInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const canSubmit = isEasy !== null && isFound !== null && interests.length > 0 && !isPending

  useBreadcrumbs([
    { label: t('common.home'), to: '/' },
    { label: t('infoButtons.survey'), to: undefined },
  ])
  useDocumentTitle(t('infoButtons.survey'))

  return (
    <div className="bg-bg-gray flex-1">
      <Container>
        <Breadcrumbs />
        <NarrowContainer className="pb-10">
          <p className="text-h6 my-10">{t('infoButtons.survey')}</p>

          <div className="bg-white rounded-xl p-8">
            <p className="text-subtitle-3 mb-8">{t('survey.intro')}</p>

            <div className="mb-8">
              <p className="text-subtitle-2 text-primary-dark mb-4">{t('survey.easyQuestion')}</p>
              <div className="flex flex-col gap-3">
                {[
                  { value: true, label: t('survey.easy') },
                  { value: false, label: t('survey.hard') },
                ].map(({ value, label }) => (
                  <label key={label} className="flex items-center gap-3 cursor-pointer w-fit">
                    <input
                      type="radio"
                      name="isEasy"
                      checked={isEasy === value}
                      onChange={() => setIsEasy(value)}
                      className="w-5 h-5 accent-primary cursor-pointer outline-none"
                    />
                    <span className="text-subtitle-3">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <p className="text-subtitle-2 text-primary-dark mb-4">{t('survey.foundQuestion')}</p>
              <div className="flex flex-col gap-3 mb-3">
                {[
                  { value: true, label: t('survey.yes') },
                  { value: false, label: t('survey.no') },
                ].map(({ value, label }) => (
                  <label key={label} className="flex items-center gap-3 cursor-pointer w-fit">
                    <input
                      type="radio"
                      name="isFound"
                      checked={isFound === value}
                      onChange={() => setIsFound(value)}
                      className="w-5 h-5 accent-primary cursor-pointer outline-none"
                    />
                    <span className="text-subtitle-3">{label}</span>
                  </label>
                ))}
              </div>
              <p className="text-body-3 text-text-60">
                {t('survey.notFoundNote')}{' '}
                <Link to="/requests" className="text-primary hover:underline">
                  {t('survey.notFoundLink')}
                </Link>
              </p>
            </div>

            <div className="mb-8">
              <p className="text-subtitle-2 text-primary-dark mb-4">{t('survey.interestsQuestion')}</p>
              <div className="flex flex-col gap-3">
                {categories?.map((cat) => (
                  <label key={cat.id} className="flex items-center gap-3 cursor-pointer w-fit">
                    <input
                      type="checkbox"
                      checked={interests.includes(cat.id)}
                      onChange={() => toggleInterest(cat.id)}
                      className="w-5 h-5 accent-primary cursor-pointer outline-none"
                    />
                    <span className="text-subtitle-3">{getLocalizedText(cat.categoryName)}</span>
                  </label>
                ))}
              </div>
            </div>

            {pollResult && (
              <p className={`mb-4 ${pollResult.isSuccess ? 'text-green-600' : 'text-red-600'}`}>
                {pollResult.isSuccess ? t('survey.success') : t('survey.error')}
              </p>
            )}
            {isError && <p className="text-red-600 mb-4">{t('survey.error')}</p>}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => submitPoll()}
                disabled={!canSubmit}
                className="bg-secondary-dark text-white px-8 py-3 rounded-md font-medium disabled:opacity-50 cursor-pointer"
              >
                {t('survey.submit')}
              </button>
            </div>
          </div>
        </NarrowContainer>
      </Container>
    </div>
  )
}

export default Survey

import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import Container from '../components/shared/Container'
import NarrowContainer from '../components/shared/NarrowContainer'
import Breadcrumbs from '../components/shared/Breadcrumbs'
import { useBreadcrumbs } from '../hooks/useBreadcrumbs'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getSphereList, getOrgTypes, postOffer } from '../api/dataApi'
import { useLocalizedText } from '../utils'
import type { OfferPeriodEntry } from '../types/data'

const PERIOD_TYPES = [
  { value: 2, labelKey: 'offerRequest.periodMonthly' },
  { value: 3, labelKey: 'offerRequest.periodQuarterly' },
  { value: 4, labelKey: 'offerRequest.periodAnnual' },
] as const

const DAY_OPTIONS = Array.from({ length: 28 }, (_, i) => i + 1)
const YEAR_PERIOD_OPTIONS = [1, 2, 3, 4, 5]

const inputClass = 'w-full border border-gray-300 rounded-md px-4 py-3 text-black placeholder:text-text-40 outline-none'
const selectClass = 'border border-gray-300 rounded-md px-4 py-3 text-black bg-white outline-none'

const OfferRequest = () => {
  const { t } = useTranslation()
  const { getLocalizedText } = useLocalizedText()
  const months = t('offerRequest.months', { returnObjects: true }) as string[]

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [description, setDescription] = useState('')
  const [sphereId, setSphereId] = useState('')
  const [orgType, setOrgType] = useState(0)

  const [periodType, setPeriodType] = useState(2)
  const [monthlyDay, setMonthlyDay] = useState(0)
  const [quarters, setQuarters] = useState(
    [1, 4, 7, 10].map((month) => ({ month, day: 0 })),
  )
  const [annualDate, setAnnualDate] = useState('')
  const [annualYears, setAnnualYears] = useState(0)

  const { data: spheres } = useQuery({ queryKey: ['getSphereList'], queryFn: () => getSphereList() })
  const { data: orgTypes } = useQuery({ queryKey: ['getOrgTypes'], queryFn: getOrgTypes })

  const selectedSphere = spheres?.find((s) => s.guidId === sphereId)

  const buildPeriod = (): OfferPeriodEntry[] => {
    if (periodType === 2) {
      return Array.from({ length: 12 }, (_, i) => ({ day: monthlyDay, month: i + 1, year: 0 }))
    }
    if (periodType === 3) {
      return quarters.map((q) => ({ day: q.day, month: q.month, year: 0 }))
    }
    const [, m, d] = annualDate.split('-').map(Number)
    return [{ day: d || 0, month: m || 0, year: annualYears }]
  }

  const { mutate: submitOffer, data: offerResult, isPending, isError } = useMutation({
    mutationFn: () =>
      postOffer({
        name,
        description,
        email,
        fullName: 'Anonim',
        orgId: '',
        orgName: { uzbText: '', uzbKrText: '', rusText: '', engText: '' },
        orgType,
        sphereId,
        sphereName: selectedSphere?.title ?? { uzbText: '', uzbKrText: '', rusText: '', engText: '' },
        period: buildPeriod(),
        periodType,
        userOrgId: 0,
      }),
  })

  const isPeriodFilled =
    periodType === 2
      ? monthlyDay > 0
      : periodType === 3
        ? quarters.every((q) => q.day > 0)
        : annualDate !== '' && annualYears > 0

  const canSubmit =
    name.trim() !== '' &&
    email.trim() !== '' &&
    description.trim() !== '' &&
    sphereId !== '' &&
    orgType !== 0 &&
    isPeriodFilled &&
    !isPending

  useBreadcrumbs([
    { label: t('common.home'), to: '/' },
    { label: t('offerRequest.pageTitle'), to: undefined },
  ])
  useDocumentTitle(t('offerRequest.pageTitle'))

  return (
    <div className="bg-bg-gray flex-1">
      <Container>
        <Breadcrumbs />
        <NarrowContainer className="pb-10">
          <p className="text-h6 my-10">{t('offerRequest.pageTitle')}</p>

          <div className="bg-white rounded-xl p-8 flex flex-col gap-8">
            <div>
              <p className="text-subtitle-3 mb-2">{t('offerRequest.intro1')}</p>
              <p className="text-subtitle-3">{t('offerRequest.intro2')}</p>
            </div>

            <div>
              <p className="text-subtitle-2 text-primary-dark mb-3">{t('offerRequest.nameLabel')}</p>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('offerRequest.namePlaceholder')}
                className={inputClass}
              />
            </div>

            <div>
              <p className="text-subtitle-2 text-primary-dark mb-3">{t('offerRequest.emailLabel')}</p>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('offerRequest.emailPlaceholder')}
                className={inputClass}
              />
            </div>

            <div>
              <p className="text-subtitle-2 text-primary-dark mb-3">{t('offerRequest.descriptionLabel')}</p>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('offerRequest.descriptionPlaceholder')}
                className={`${inputClass} min-h-[140px] resize-y`}
              />
              <p className="text-body-3 text-text-40 mt-2">{t('offerRequest.descriptionFootnote')}</p>
            </div>

            <div>
              <p className="text-subtitle-2 text-primary-dark mb-4">{t('offerRequest.sphereQuestion')}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">
                {spheres?.map((sphere) => (
                  <label key={sphere.guidId} className="flex items-center gap-3 cursor-pointer w-fit">
                    <input
                      type="checkbox"
                      checked={sphereId === sphere.guidId}
                      onChange={() => setSphereId(sphere.guidId ?? '')}
                      className="w-5 h-5 accent-primary cursor-pointer outline-none"
                    />
                    <span className="text-subtitle-3">{getLocalizedText(sphere.title)}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-subtitle-2 text-primary-dark mb-3">{t('offerRequest.orgStructureLabel')}</p>
              <select
                value={orgType}
                onChange={(e) => setOrgType(Number(e.target.value))}
                className={`${selectClass} w-full`}
              >
                <option value={0}>{t('offerRequest.selectPlaceholder')}</option>
                {orgTypes?.map((o) => (
                  <option key={o.orgType} value={o.orgType}>
                    {getLocalizedText(o.text)}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-gray-400/20 pt-8 flex flex-col gap-6">
              <p className="text-body-1 text-primary-dark">{t('offerRequest.publicationHeading')}</p>

              <div>
                <p className="text-subtitle-2 mb-3">{t('offerRequest.periodTypeLabel')}</p>
                <select
                  value={periodType}
                  onChange={(e) => setPeriodType(Number(e.target.value))}
                  className={`${selectClass} w-full`}
                >
                  {PERIOD_TYPES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {t(p.labelKey)}
                    </option>
                  ))}
                </select>
              </div>

              {periodType === 2 && (
                <div>
                  <p className="text-subtitle-2 text-primary-dark mb-3">{t('offerRequest.chooseDate')}</p>
                  <select
                    value={monthlyDay}
                    onChange={(e) => setMonthlyDay(Number(e.target.value))}
                    className={selectClass}
                  >
                    <option value={0}>-</option>
                    {DAY_OPTIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>

                  {monthlyDay > 0 && (
                    <div className="mt-6">
                      <p className="text-subtitle-2 text-primary-dark mb-3">{t('offerRequest.resultsHeading')}</p>
                      <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                        {months.map((m, i) => (
                          <div key={i} className="bg-primary-light/90 text-white text-center py-2 rounded-sm">
                            {m} {monthlyDay}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {periodType === 3 && (
                <div className="flex flex-col gap-6">
                  {quarters.map((q, i) => (
                    <div key={i}>
                      <p className="text-subtitle-2 text-primary-dark mb-3">
                        {t('offerRequest.quarterLabel', { n: i + 1 })}
                      </p>
                      <div className="flex flex-wrap gap-4">
                        <div>
                          <p className="text-body-3 mb-2">{t('offerRequest.chooseMonth')}</p>
                          <select
                            value={q.month}
                            onChange={(e) => {
                              const month = Number(e.target.value)
                              setQuarters((prev) => prev.map((p, idx) => (idx === i ? { ...p, month } : p)))
                            }}
                            className={selectClass}
                          >
                            {months.map((m, idx) => (
                              <option key={idx} value={idx + 1}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <p className="text-body-3 mb-2">{t('offerRequest.chooseDate')}</p>
                          <select
                            value={q.day}
                            onChange={(e) => {
                              const day = Number(e.target.value)
                              setQuarters((prev) => prev.map((p, idx) => (idx === i ? { ...p, day } : p)))
                            }}
                            className={selectClass}
                          >
                            <option value={0}>-</option>
                            {DAY_OPTIONS.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}

                  {quarters.every((q) => q.day > 0) && (
                    <div>
                      <p className="text-subtitle-2 text-primary-dark mb-3">{t('offerRequest.resultsHeading')}</p>
                      <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                        {quarters.map((q, i) => (
                          <div key={i} className="bg-primary-light/90 text-white text-center py-2 rounded-sm">
                            {months[q.month - 1]} {q.day}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {periodType === 4 && (
                <div className="flex flex-wrap gap-6">
                  <div>
                    <p className="text-subtitle-2 text-primary-dark mb-3">{t('offerRequest.firstReceptionDate')}</p>
                    <input
                      type="date"
                      value={annualDate}
                      onChange={(e) => setAnnualDate(e.target.value)}
                      className={selectClass}
                    />
                  </div>
                  <div>
                    <p className="text-subtitle-2 text-primary-dark mb-3">{t('offerRequest.yearsPeriod')}</p>
                    <select
                      value={annualYears}
                      onChange={(e) => setAnnualYears(Number(e.target.value))}
                      className={selectClass}
                    >
                      <option value={0}>-</option>
                      {YEAR_PERIOD_OPTIONS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {offerResult && (
              <p className={offerResult.isSuccess ? 'text-green-600' : 'text-red-600'}>
                {offerResult.isSuccess ? t('offerRequest.success') : t('offerRequest.error')}
              </p>
            )}
            {isError && <p className="text-red-600">{t('offerRequest.error')}</p>}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => submitOffer()}
                disabled={!canSubmit}
                className="bg-secondary-dark text-white px-8 py-3 rounded-md font-medium disabled:opacity-50 cursor-pointer"
              >
                {t('offerRequest.submit')}
              </button>
            </div>
          </div>
        </NarrowContainer>
      </Container>
    </div>
  )
}

export default OfferRequest

import { useState } from 'react'
import { IoChevronForward } from 'react-icons/io5'
import type { GlossaryItem } from '../../types/data'
import { useLocalizedText } from '../../utils'

const AccordionList = ({ items }: { items: GlossaryItem[] }) => {
  const { getLocalizedText } = useLocalizedText()
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-3 mb-10">
      {items.map((item) => {
        const isOpen = openId === item.id
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full flex items-center justify-between gap-4 rounded-xl bg-white px-6 py-4 text-left cursor-pointer hover:shadow-2xl hover:shadow-primary-dark/10 duration-300"
            >
              <span className="text-subtitle-1 font-medium text-gray-800">
                {getLocalizedText(item.title)}
              </span>
              <IoChevronForward
                className={`shrink-0 text-primary-light text-xl transition-transform duration-300 ${
                  isOpen ? 'rotate-90' : ''
                }`}
              />
            </button>

            <div
              className={`grid transition-all duration-300 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="rounded-xl bg-bg-primary px-6 py-5 leading-relaxed text-text-60">
                  {getLocalizedText(item.fullText)}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default AccordionList

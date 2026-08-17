import React from 'react'
import { NewsItem } from '../../types/data'
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { useNavigate } from 'react-router-dom';
import { useLocalizedText } from '../../utils';
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { useTranslation } from 'react-i18next';

interface NewsPreviewProps {
  preview: NewsItem[]
}

const NewsPreview = ({ preview }: NewsPreviewProps) => {
  const navigate = useNavigate();
  const { getLocalizedText } = useLocalizedText();
   const { t } = useTranslation();

  return (
    <div className='mt-20'>
      <div className='flex items-center justify-between text-subtitle-3'>
        <p className='text-h5 mb-5'>{t("news.portalNews")}</p>
        <button onClick={() => navigate(`/news`)} className='text-primary cursor-pointer'>{t("news.AllNews")}</button>
      </div>
      <div className='flex items-center'>
        <Swiper
          modules={[Pagination]}   // включаем фичи
          spaceBetween={24}                    // расстояние между слайдами (px)
          pagination={{ clickable: true }}
          className="!pb-16"   // ← padding-bottom 48px под точки    // точки + можно кликать
          breakpoints={{
            0: { slidesPerView: 1 },     // от 0px — 1 карточка видна
            768: { slidesPerView: 2 },   // от 768px — 2 карточки
            1024: { slidesPerView: 3 },  // от 1024px — 3 карточки
          }}
        >
          {preview.map((item) => (
            <SwiperSlide key={item.slug}>
              {/* твоя карточка новости */}
              <div className='flex flex-col items-start h-[465px]  rounded-2xl bg-white hover:hover:shadow-2xl shadow-primary/20  duration-300 ' onClick={() => navigate(`/news/${item.slug}`)}>
                <img className='h-[250px] w-full rounded-t-xl ' src={`https://data.egov.uz/files/news/${item.picture}`} />
                <div className='flex flex-col justify-between p-5  h-full'>
                  <div className='flex flex-col justify-between h-full'>
                    <p className='text-subtitle-1 line-clamp-3'>{getLocalizedText(item.title)}</p>
                    <p className='mb-5 text-gray-400  text-sm font-normal line-clamp-2'>{getLocalizedText(item.shortText)}</p>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-gray-400 '>{item.createDate?.slice(0, 10)}</span>
                    <button  onClick={() => navigate(`/news/${item.slug}`)} className='text-primary-light border-b border-transparent cursor-pointer z-99 hover:border-primary-light '>
                      {t("news.readMore")}
                    </button>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  )
}

export default NewsPreview
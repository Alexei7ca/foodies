import { useRef, useState, PointerEvent } from 'react';
import clsx from 'clsx';
import { useAppSelector } from '../../hooks/redux-hooks';
import { selectTestimonials } from '../../redux/catalog/catalog-selectors';
import SectionTitle from '../section-title';
import SubTitle from '../sub-title';
import { Icon } from '../icon/icon.tsx';
import css from './testimonials.module.css';

const SWIPE_THRESHOLD = 50;

const Testimonials = () => {
  const testimonials = useAppSelector(selectTestimonials);

  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startXRef = useRef<number | null>(null);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (testimonials.length <= 1) return;
    startXRef.current = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null) return;
    setDragOffset(e.clientX - startXRef.current);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;

    if (dragOffset < -SWIPE_THRESHOLD) {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    } else if (dragOffset > SWIPE_THRESHOLD) {
      setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    }

    startXRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  if (testimonials.length === 0) return null;

  const currentItem = testimonials[activeIndex] ?? testimonials[0];

  return (
    <section className={clsx('container', css.section)}>
      <div className={css.wrapper}>
        <SubTitle className={css.subTitle} text="What our customer say" />
        <SectionTitle className={css.sectionTitle} text="TESTIMONIALS" />

        <div
          className={clsx(css.sliderArea, isDragging && css.grabbing)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <Icon className={css.quoteIcon} name="icon-quotes" />

          <div
            key={currentItem.id}
            className={clsx(css.slide, isDragging && css.noTransition)}
            style={{
              transform: dragOffset !== 0 ? `translateX(${dragOffset}px)` : undefined,
              opacity: isDragging ? Math.max(0.4, 1 - Math.abs(dragOffset) / 300) : undefined,
            }}
          >
            <blockquote className={css.text}>{currentItem.testimonial}</blockquote>
            <p className={css.author}>{currentItem.ownerName}</p>
          </div>
        </div>

        {testimonials.length > 1 && (
          <div className={css.dots} role="tablist" aria-label="Testimonials navigation">
            {testimonials.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Show testimonial ${idx + 1}`}
                className={clsx(css.dot, idx === activeIndex && css.activeDot)}
                onClick={() => setActiveIndex(idx)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;

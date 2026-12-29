"use client";

import { type MouseEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/podie/uitripled--cards-slider/support/card";

export interface SliderCard {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
}

interface CardsSliderProps {
  items: readonly SliderCard[];
  selectedId: string;
  detailsId: string;
  label: string;
  onSelect: (id: string) => void;
}

// The original UI TripleD source and MIT notice accompany this adaptation.
export function CardsSlider({ items, selectedId, detailsId, label, onSelect }: CardsSliderProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const dragged = useRef(false);
  const handledTouchClick = useRef(false);
  const [width, setWidth] = useState(0);
  const x = useMotionValue(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    function measure() {
      if (!viewport || !track) return;
      const overflow = Math.max(0, track.scrollWidth - viewport.clientWidth);
      setWidth(overflow);
      const clamped = Math.max(-overflow, Math.min(0, x.get()));
      if (x.get() !== clamped) x.jump(clamped);
    }

    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    resize.observe(track);
    measure();
    return () => resize.disconnect();
  }, [x]);

  function moveTo(position: number) {
    const nextX = Math.max(-width, Math.min(0, position));
    if (reduceMotion) {
      x.jump(nextX);
      return;
    }

    animate(x, nextX, { type: "spring", stiffness: 300, damping: 30, mass: 1 });
  }

  function scrollTo(direction: "left" | "right") {
    const distance = (viewportRef.current?.clientWidth ?? 0) * 0.8;
    moveTo(x.get() + (direction === "left" ? distance : -distance));
  }

  function finishArrowTouch(event: PointerEvent<HTMLButtonElement>, direction: "left" | "right") {
    if (event.pointerType !== "touch") return;
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) return;

    // Some touch browsers suppress the click after a horizontal drag.
    handledTouchClick.current = true;
    scrollTo(direction);
  }

  function revealFocusedCard(button: HTMLButtonElement) {
    if (!button.matches(":focus-visible")) return;
    const slide = button.closest<HTMLElement>(".podie-cards-slide");
    const viewport = viewportRef.current;
    if (!slide || !viewport) return;

    const leftEdge = -x.get();
    const rightEdge = leftEdge + viewport.clientWidth;
    if (slide.offsetLeft < leftEdge) moveTo(-slide.offsetLeft);
    else if (slide.offsetLeft + slide.offsetWidth > rightEdge) {
      moveTo(viewport.clientWidth - slide.offsetLeft - slide.offsetWidth);
    }
  }

  function selectCard(event: MouseEvent<HTMLButtonElement>, id: string) {
    if (event.detail === 0 || !dragged.current) onSelect(id);
  }

  return (
    <section className="podie-cards-slider" aria-label={label}>
      <div className="podie-cards-toolbar">
        <p>左右拖动或使用按钮，选择一项查看详情。</p>
        <div className="podie-cards-controls">
          {([
            { direction: "left", label: "向左滑动", Icon: ChevronLeft },
            { direction: "right", label: "向右滑动", Icon: ChevronRight },
          ] as const).map(({ direction, label, Icon }) => (
            <button
              key={direction}
              type="button"
              aria-label={label}
              onPointerDown={() => { handledTouchClick.current = false; }}
              onPointerUp={(event) => finishArrowTouch(event, direction)}
              onClick={(event) => {
                if (event.detail === 0 || !handledTouchClick.current) scrollTo(direction);
              }}
            >
              <Icon aria-hidden="true" size={20} />
            </button>
          ))}
        </div>
      </div>
      <motion.div className="podie-cards-viewport" ref={viewportRef} whileTap={{ cursor: "grabbing" }}>
        <motion.ul
          ref={trackRef}
          className="podie-cards-track"
          drag={width > 0 ? "x" : false}
          dragConstraints={{ right: 0, left: -width }}
          dragElastic={reduceMotion ? 0 : 0.1}
          dragMomentum={!reduceMotion}
          style={{ x }}
          onPointerDown={() => { dragged.current = false; }}
          onDragStart={() => { dragged.current = true; }}
        >
          {items.map((card) => (
            <motion.li
              key={card.id}
              className="podie-cards-slide"
              whileHover={reduceMotion ? undefined : { y: -10, transition: { duration: 0.3 } }}
            >
              <Card className="podie-slider-card" data-selected={selectedId === card.id}>
                <div className="podie-slider-cover">
                  <motion.img
                    src={card.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                  <span className="podie-slider-category">{card.category}</span>
                  <div className="podie-slider-overlay" aria-hidden="true">
                    <span>查看功能</span>
                  </div>
                </div>
                <div className="podie-slider-copy">
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  <button
                    type="button"
                    className="podie-slider-select"
                    aria-label={card.title}
                    aria-controls={detailsId}
                    aria-pressed={selectedId === card.id}
                    onFocus={(event) => revealFocusedCard(event.currentTarget)}
                    onClick={(event) => selectCard(event, card.id)}
                  >
                    {selectedId === card.id ? "正在查看" : "查看功能"}
                  </button>
                </div>
              </Card>
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}

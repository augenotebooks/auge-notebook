import { RefObject } from 'react';
import { MotionValue, useScroll, useSpring } from 'motion/react';

type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

export function useSmoothScrollProgress(
  target: RefObject<HTMLElement | null>,
  offset: ScrollOffset
): MotionValue<number> {
  const { scrollYProgress } = useScroll({ target, offset });
  return useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    mass: 0.2,
    restDelta: 0.0005,
  });
}

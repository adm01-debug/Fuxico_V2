export const DURATION = {
  fast: 0.15,
  base: 0.2,
  slow: 0.25,
} as const;

export const EASE = [0.16, 1, 0.3, 1] as const;

export const TRANSITIONS = {
  default: { duration: DURATION.base, ease: EASE },
  gentle: { duration: DURATION.slow, ease: EASE },
  slow: { duration: DURATION.slow, ease: 'easeInOut' },
};

export const VARIANTS = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: TRANSITIONS.default },
    exit: { opacity: 0, transition: TRANSITIONS.default },
  },
  fadeInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: TRANSITIONS.default },
    exit: { opacity: 0, y: -20, transition: TRANSITIONS.default },
  },
  scaleUp: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1, transition: TRANSITIONS.default },
    exit: { opacity: 0, scale: 0.95, transition: TRANSITIONS.default },
  },
};

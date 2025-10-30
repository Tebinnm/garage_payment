// Professional animation utilities for a 10+ year experienced designer

export const animations = {
  // Fade in animations
  fadeIn: "animate-in fade-in duration-500",
  fadeInUp: "animate-in fade-in slide-in-from-bottom-4 duration-500",
  fadeInDown: "animate-in fade-in slide-in-from-top-4 duration-500",
  fadeInLeft: "animate-in fade-in slide-in-from-left-4 duration-500",
  fadeInRight: "animate-in fade-in slide-in-from-right-4 duration-500",

  // Scale animations
  scaleIn: "animate-in zoom-in-95 duration-300",
  scaleInFadeIn: "animate-in zoom-in-95 fade-in duration-300",

  // Stagger delays for list items
  stagger: {
    1: "animate-in fade-in slide-in-from-bottom-2 duration-500 delay-[50ms]",
    2: "animate-in fade-in slide-in-from-bottom-2 duration-500 delay-[100ms]",
    3: "animate-in fade-in slide-in-from-bottom-2 duration-500 delay-[150ms]",
    4: "animate-in fade-in slide-in-from-bottom-2 duration-500 delay-[200ms]",
    5: "animate-in fade-in slide-in-from-bottom-2 duration-500 delay-[250ms]",
    6: "animate-in fade-in slide-in-from-bottom-2 duration-500 delay-[300ms]",
  },

  // Hover effects
  hoverLift: "transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:-translate-y-1",
  hoverGlow: "transition-all duration-300 hover:shadow-lg hover:shadow-primary/20",
  hoverScale: "transition-transform duration-200 hover:scale-105 active:scale-95",
  hoverBrightness: "transition-all duration-200 hover:brightness-110",

  // Button animations
  buttonPress: "transition-all duration-100 active:scale-95",
  buttonRipple: "relative overflow-hidden transition-all duration-300",

  // Loading animations
  pulse: "animate-pulse",
  spin: "animate-spin",
  bounce: "animate-bounce",
  shimmer: "animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent bg-[length:200%_100%]",

  // Page transitions
  pageEnter: "animate-in fade-in slide-in-from-right-4 duration-400",
  pageExit: "animate-out fade-out slide-out-to-left-4 duration-400",

  // Modal animations
  modalEnter: "animate-in fade-in zoom-in-95 duration-300",
  modalExit: "animate-out fade-out zoom-out-95 duration-200",

  // Dropdown animations
  dropdownEnter: "animate-in fade-in slide-in-from-top-2 duration-200",
  dropdownExit: "animate-out fade-out slide-out-to-top-2 duration-150",
}

// Keyframe animations
export const keyframes = {
  shimmer: {
    '0%': { backgroundPosition: '-200% 0' },
    '100%': { backgroundPosition: '200% 0' },
  },
  float: {
    '0%, 100%': { transform: 'translateY(0)' },
    '50%': { transform: 'translateY(-10px)' },
  },
  slideUpFade: {
    '0%': { opacity: '0', transform: 'translateY(10px)' },
    '100%': { opacity: '1', transform: 'translateY(0)' },
  },
}

// Utility function to get stagger delay
export const getStaggerDelay = (index: number): string => {
  return animations.stagger[Math.min(index + 1, 6) as keyof typeof animations.stagger] || animations.fadeInUp
}


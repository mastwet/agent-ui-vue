import { ref, onMounted, onUnmounted, type Ref } from 'vue'

interface AnimationOptions {
  duration?: number
  delay?: number
  easing?: string
}

export function useAnimation() {
  const isAnimating = ref(false)

  function animate(
    element: HTMLElement,
    keyframes: Keyframe[],
    options: AnimationOptions & { fill?: 'forwards' | 'none' | 'both' }
  ): Promise<void> {
    return new Promise((resolve) => {
      isAnimating.value = true
      const animation = element.animate(keyframes, {
        fill: 'forwards',
        ...options
      })
      
      animation.onfinish = () => {
        isAnimating.value = false
        resolve()
      }
    })
  }

  return {
    isAnimating,
    animate
  }
}

export function useFade(options: AnimationOptions = {}) {
  const { duration = 300, delay = 0, easing = 'ease' } = options

  function fadeIn(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      element.animate(
        [
          { opacity: 0 },
          { opacity: 1 }
        ],
        { duration, delay, easing, fill: 'forwards' }
      ).onfinish = () => resolve()
    })
  }

  function fadeOut(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      element.animate(
        [
          { opacity: 1 },
          { opacity: 0 }
        ],
        { duration, delay, easing, fill: 'forwards' }
      ).onfinish = () => resolve()
    })
  }

  return {
    fadeIn,
    fadeOut
  }
}

export function useSlide(options: AnimationOptions = {}) {
  const { duration = 300, delay = 0, easing = 'ease' } = options

  function slideInFromLeft(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      element.animate(
        [
          { transform: 'translateX(-20px)', opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 }
        ],
        { duration, delay, easing, fill: 'forwards' }
      ).onfinish = () => resolve()
    })
  }

  function slideInFromRight(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      element.animate(
        [
          { transform: 'translateX(20px)', opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 }
        ],
        { duration, delay, easing, fill: 'forwards' }
      ).onfinish = () => resolve()
    })
  }

  function slideInFromTop(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      element.animate(
        [
          { transform: 'translateY(-20px)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 }
        ],
        { duration, delay, easing, fill: 'forwards' }
      ).onfinish = () => resolve()
    })
  }

  function slideInFromBottom(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      element.animate(
        [
          { transform: 'translateY(20px)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 }
        ],
        { duration, delay, easing, fill: 'forwards' }
      ).onfinish = () => resolve()
    })
  }

  return {
    slideInFromLeft,
    slideInFromRight,
    slideInFromTop,
    slideInFromBottom
  }
}

export function useScale(options: AnimationOptions = {}) {
  const { duration = 200, delay = 0, easing = 'ease' } = options

  function scaleIn(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      element.animate(
        [
          { transform: 'scale(0.95)', opacity: 0 },
          { transform: 'scale(1)', opacity: 1 }
        ],
        { duration, delay, easing, fill: 'forwards' }
      ).onfinish = () => resolve()
    })
  }

  function scaleOut(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      element.animate(
        [
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(0.95)', opacity: 0 }
        ],
        { duration, delay, easing, fill: 'forwards' }
      ).onfinish = () => resolve()
    })
  }

  function pulse(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      element.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.05)' },
          { transform: 'scale(1)' }
        ],
        { duration: 500, delay, easing: 'ease-in-out', fill: 'forwards' }
      ).onfinish = () => resolve()
    })
  }

  return {
    scaleIn,
    scaleOut,
    pulse
  }
}

export function useRotate(options: AnimationOptions = {}) {
  const { duration = 500, delay = 0, easing = 'linear' } = options

  function rotate(element: HTMLElement, degrees: number = 360): Promise<void> {
    return new Promise((resolve) => {
      element.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: `rotate(${degrees}deg)` }
        ],
        { duration, delay, easing, fill: 'forwards' }
      ).onfinish = () => resolve()
    })
  }

  return {
    rotate
  }
}

export function useTransition() {
  function onEnter(element: HTMLElement, done: () => void) {
    element.animate(
      [
        { opacity: 0, transform: 'translateY(-10px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { duration: 200, easing: 'ease-out', fill: 'forwards' }
    ).onfinish = done
  }

  function onLeave(element: HTMLElement, done: () => void) {
    element.animate(
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(10px)' }
      ],
      { duration: 200, easing: 'ease-in', fill: 'forwards' }
    ).onfinish = done
  }

  return {
    onEnter,
    onLeave
  }
}

import gsap from 'gsap';

export function animateCardsIn(
  cards: HTMLElement[],
  reduceMotion: boolean,
  direction = 1,
): void {
  if (!cards.length) {
    return;
  }

  if (reduceMotion) {
    gsap.set(cards, {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      rotationX: 0,
      rotationY: 0,
    });
    return;
  }

  const directions = [
    { x: -55, y: 18, rotationY: -3 },
    { x: 55, y: 18, rotationY: 3 },
    { x: 0, y: 55, rotationX: 3 },
    { x: 0, y: -55, rotationX: -3 },
  ];

  cards.forEach((card, index) => {
    const preset = directions[index % directions.length];
    gsap.fromTo(
      card,
      {
        opacity: 1,
        x: preset.x * direction,
        y: preset.y,
        scale: 0.94,
        rotationX: preset.rotationX ?? 0,
        rotationY: preset.rotationY ?? 0,
        filter: 'blur(5px)',
      },
      {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        rotationX: 0,
        rotationY: 0,
        filter: 'blur(0px)',
        // بيشيل الـ filter بعد الدخول: المظهر نفسه من غير effect دايم على الكارت
        clearProps: 'filter',
        duration: 0.65,
        delay: index * 0.065,
        ease: 'power3.out',
      },
    );
  });
}

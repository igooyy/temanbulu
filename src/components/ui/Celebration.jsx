import { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart } from 'lucide-react';
import { PawPrintIcon } from './Icons';

const PARTICLE_COUNT = 22;

/**
 * Lightweight celebratory burst (max 22 particles) using transform & opacity only.
 */
export function Celebration({ active }) {
  const particles = useMemo(() => {
    const colors = ['#E87A24', '#1D7874', '#E55A5A', '#E8B84A', '#D97B9F'];
    return Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
      const angle = (Math.PI * 2 * i) / PARTICLE_COUNT + (i % 3) * 0.14;
      const distance = 90 + (i % 4) * 42;
      return {
        id: i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance - 36,
        rotate: (i % 2 === 0 ? 1 : -1) * (25 + (i % 5) * 18),
        scale: 0.72 + (i % 3) * 0.2,
        color: colors[i % colors.length],
        isHeart: i % 2 === 0,
        delay: (i % 5) * 0.03,
      };
    });
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {active &&
          particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.3, rotate: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: p.x,
                y: p.y,
                scale: [0.3, p.scale, p.scale * 0.9],
                rotate: p.rotate,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1.15,
                delay: p.delay,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ color: p.color }}
              className="absolute"
            >
              {p.isHeart ? (
                <Heart className="h-5 w-5 fill-current" />
              ) : (
                <PawPrintIcon className="h-5 w-5" />
              )}
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  );
}

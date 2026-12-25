

import type { ReactNode } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface Props {
  tab: string;
  children: ReactNode;
  className?: string;
}

export default function AnimatedTabContent({ tab, children, className = '' }: Props) {
    const reduceMotion = useReducedMotion();

    return (
        <AnimatePresence mode="wait" initial={false}>
        <motion.div
            key={tab}
            className={className}
            initial={{
            opacity: 0,
            y: reduceMotion ? 0 : 16,
            }}
            animate={{
            opacity: 1,
            y: 0,
            }}
            exit={{
            opacity: 0,
            y: reduceMotion ? 0 : -8,
            }}
            transition={{
            duration: reduceMotion ? 0 : 0.28,
            ease: [0.16, 1, 0.3, 1],
            }}
        >
            {children}
        </motion.div>
        </AnimatePresence>
    );

}
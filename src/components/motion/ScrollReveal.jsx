import { motion } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1]

const variants = {
  up: {
    hidden: { opacity: 0, y: 32 },
    visible: { opacity: 1, y: 0 },
  },
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.96 },
    visible: { opacity: 1, scale: 1 },
  },
  left: {
    hidden: { opacity: 0, x: 24 },
    visible: { opacity: 1, x: 0 },
  },
  right: {
    hidden: { opacity: 0, x: -24 },
    visible: { opacity: 1, x: 0 },
  },
}

/** Cinematic scroll entrance with optional stagger via custom index */
export default function ScrollReveal({
  children,
  variant = 'up',
  delay = 0,
  duration = 0.75,
  className = '',
  as = 'div',
  once = true,
  margin = '-80px',
}) {
  const v = variants[variant] ?? variants.up
  const Comp = motion[as] ?? motion.div

  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin }}
      variants={v}
      transition={{ duration, delay, ease }}
    >
      {children}
    </Comp>
  )
}

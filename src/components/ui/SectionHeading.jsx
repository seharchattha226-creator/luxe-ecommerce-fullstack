import { motion } from 'framer-motion'

const ease = [0.16, 1, 0.3, 1]

const fadeUp = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease },
}

export default function SectionHeading({
  eyebrow,
  title,
  titleAccent,
  description,
  action,
  dark = false,
  align = 'left',
  className = '',
  id,
}) {
  const isCenter = align === 'center'

  return (
    <motion.header
      {...fadeUp}
      id={id}
      className={[
        'flex flex-col gap-8 lg:gap-10',
        isCenter ? 'items-center text-center' : 'lg:flex-row lg:items-end lg:justify-between',
        className,
      ].join(' ')}
    >
      <div className={isCenter ? 'max-w-2xl' : 'max-w-2xl lg:max-w-xl'}>
        {eyebrow && (
          <div className="flex items-center gap-4 mb-6">
            <span className="premium-eyebrow">
              {eyebrow}
            </span>
            <span
              className="premium-eyebrow-rule"
              aria-hidden
            />
          </div>
        )}

        <h2 className="premium-heading">
          {title}{' '}
          {titleAccent && (
            <span className="italic text-[#C5A059]">
              {titleAccent}
            </span>
          )}
        </h2>
        {description && (
          <p className="premium-subtitle">
            {description}
          </p>
        )}
      </div>

      {action && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15, ease }}
          className="flex-shrink-0"
        >
          {action}
        </motion.div>
      )}
    </motion.header>
  )
}

import { motion } from 'framer-motion';
import logoImg from '@/assets/logo.webp';

export const AuthHeader = () => (
  <motion.div
    className="mb-6 flex flex-col items-center"
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: 'easeOut' }}
  >
    <motion.div
      className="relative"
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 400 }}
    >
      <div className="absolute -inset-2 rounded-lg bg-gradient-to-r from-primary/50 to-primary/30 opacity-50 blur-xl" />
      <img src={logoImg} alt="FUXICO" className="relative h-12 w-12 rounded-lg shadow-md" />
    </motion.div>

    <motion.h1
      className="mt-3 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text font-display text-2xl font-bold text-transparent"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      FUXICO
    </motion.h1>

    <motion.p
      className="mt-1 text-center text-sm text-muted-foreground"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
    >
      Saiba quando seus emails são lidos
    </motion.p>
  </motion.div>
);

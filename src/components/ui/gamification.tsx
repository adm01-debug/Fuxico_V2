import { motion } from 'framer-motion';
import { Trophy, Flame, Target, Star, Zap, Medal, Crown, Rocket, Award } from 'lucide-react';
import { Badge } from './badge';
import { matchFirst } from '@/lib/variant';
import { formatNumber } from '@/lib/br-formats';

// Streak indicator
interface StreakProps {
  count: number;
  label?: string;
}

export const StreakIndicator = ({ count, label = 'dias seguidos' }: StreakProps) => {
  const isActive = count > 0;

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`flex items-center gap-2 rounded-full px-3 py-1.5 ${
        isActive ? 'border border-warning/20 bg-warning/10' : 'border border-border bg-muted'
      }`}
    >
      <motion.div
        animate={isActive ? { scale: [1, 1.2, 1] } : {}}
        transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
      >
        <Flame
          className={`h-4 w-4 ${isActive ? 'text-warning-strong' : 'text-muted-foreground'}`}
        />
      </motion.div>
      <span
        className={`text-sm font-medium ${isActive ? 'text-warning-strong' : 'text-muted-foreground'}`}
      >
        {count} {label}
      </span>
    </motion.div>
  );
};

// Achievement badge
interface AchievementBadgeProps {
  title: string;
  description: string;
  icon: 'trophy' | 'star' | 'target' | 'zap' | 'medal' | 'crown' | 'rocket' | 'award';
  unlocked: boolean;
  progress?: number; // 0-100
}

const iconMap = {
  trophy: Trophy,
  star: Star,
  target: Target,
  zap: Zap,
  medal: Medal,
  crown: Crown,
  rocket: Rocket,
  award: Award,
};

export const AchievementBadge = ({
  title,
  description,
  icon,
  unlocked,
  progress = 0,
}: AchievementBadgeProps) => {
  const Icon = iconMap[icon];

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`relative rounded-lg border-2 p-4 transition-all duration-200 ${
        unlocked
          ? 'border-warning/30 bg-gradient-to-br from-warning/10 to-warning/10'
          : 'border-border bg-muted/50 grayscale'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`rounded-lg p-2 ${
            unlocked ? 'bg-gradient-to-br from-warning/40 to-warning/40' : 'bg-muted'
          }`}
        >
          <Icon className={`h-5 w-5 ${unlocked ? 'text-white' : 'text-muted-foreground'}`} />
        </div>
        <div className="flex-1">
          <h4 className={`text-sm font-semibold ${!unlocked && 'text-muted-foreground'}`}>
            {title}
          </h4>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        {unlocked && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
          >
            <Badge variant="warning">✓</Badge>
          </motion.div>
        )}
      </div>

      {!unlocked && progress > 0 && (
        <div className="mt-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full bg-gradient-to-r from-warning/40 to-warning/40"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, delay: 0.3 }}
            />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{progress}% completo</p>
        </div>
      )}
    </motion.div>
  );
};

// Progress level indicator
interface LevelProgressProps {
  level: number;
  currentXP: number;
  requiredXP: number;
  title?: string;
}

export const LevelProgress = ({
  level,
  currentXP,
  requiredXP,
  title = 'Nível',
}: LevelProgressProps) => {
  const progress = (currentXP / requiredXP) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-lg border border-primary/20 bg-gradient-to-br from-primary/10 to-accent/10 p-4"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="gradient-primary flex h-10 w-10 items-center justify-center rounded-lg">
            <span className="font-bold text-white">{level}</span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="font-semibold">Explorador</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Próximo nível</p>
          <p className="font-mono text-sm">
            {currentXP}/{requiredXP} XP
          </p>
        </div>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="gradient-primary h-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
    </motion.div>
  );
};

// Quick stats with animation
interface QuickStatProps {
  value: number;
  label: string;
  icon: 'trophy' | 'star' | 'target' | 'zap' | 'medal';
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

export const QuickStat = ({ value, label, icon, trend, trendValue }: QuickStatProps) => {
  const Icon = iconMap[icon];

  return (
    <motion.div whileHover={{ y: -2 }} className="rounded-lg border border-border bg-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <Icon className="h-5 w-5 text-primary" />
        {trend && trendValue && (
          <span
            className={`text-xs font-medium ${matchFirst(
              [
                [trend === 'up', () => 'text-success-strong'],
                [trend === 'down', () => 'text-destructive-strong'],
              ],
              () => 'text-muted-foreground'
            )}`}
          >
            {matchFirst(
              [
                [trend === 'up', () => '↑'],
                [trend === 'down', () => '↓'],
              ],
              () => '→'
            )}{' '}
            {trendValue}
          </span>
        )}
      </div>
      <motion.p
        className="font-display text-2xl font-bold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {formatNumber(value)}
      </motion.p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </motion.div>
  );
};

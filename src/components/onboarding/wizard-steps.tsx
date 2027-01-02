import React from 'react';
import { motion } from 'framer-motion';
import { Label } from '@/components/ui/label';
import {
  Mail,
  Eye,
  MousePointerClick,
  Bell,
  Globe,
  Zap,
  Check,
  Sparkles,
  Rocket,
  Star,
  Shield,
  BarChart3,
  Trophy,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PulseRing, CelebrationBurst } from '@/components/ui/confetti';
import { ArrowRight } from 'lucide-react';
import { FeatureCard } from './FeatureCard';

export interface WizardStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  color: string;
}

interface Preferences {
  notifyOnOpen: boolean;
  notifyOnClick: boolean;
  desktopNotifications: boolean;
  emailDigest: boolean;
  installExtension: boolean;
}

export function createWizardSteps(
  preferences: Preferences,
  setPreferences: React.Dispatch<React.SetStateAction<Preferences>>
): WizardStep[] {
  return [
    {
      id: 'welcome',
      title: 'Bem-vindo ao FUXICO! 🎉',
      description: 'O sistema mais completo de rastreamento de emails',
      icon: <Sparkles className="h-8 w-8" />,
      color: 'from-primary/20 to-primary/5',
      content: (
        <div className="space-y-6 text-center">
          <motion.div
            className="flex justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          >
            <div className="relative">
              <PulseRing show={true} color="primary" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 shadow-lg">
                  <Mail className="h-12 w-12 text-primary-foreground" />
                </div>
              </div>
            </div>
          </motion.div>
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h3 className="text-xl font-semibold">Saiba exatamente quando seus emails são lidos</h3>
            <p className="text-muted-foreground">
              O FUXICO usa tecnologia de pixel invisível para rastrear aberturas e cliques sem que o
              destinatário perceba.
            </p>
          </motion.div>
          <div className="grid grid-cols-3 gap-3 pt-4">
            <FeatureCard
              icon={Eye}
              title="Aberturas"
              description="Saiba quando leem"
              color="from-info/10 to-info/5"
              delay={0.5}
            />
            <FeatureCard
              icon={MousePointerClick}
              title="Cliques"
              description="Monitore links"
              color="from-success to-success"
              delay={0.6}
            />
            <FeatureCard
              icon={Bell}
              title="Alertas"
              description="Em tempo real"
              color="from-accent/10 to-accent/5"
              delay={0.7}
            />
          </div>
        </div>
      ),
    },
    {
      id: 'how-it-works',
      title: 'Como Funciona',
      description: 'Entenda o processo de rastreamento',
      icon: <Zap className="h-8 w-8" />,
      color: 'from-warning/20 to-warning/5',
      content: (
        <div className="space-y-4">
          {[
            {
              step: 1,
              title: 'Crie um rastreamento',
              description: 'Gere um pixel único para cada email',
              icon: <Mail className="h-5 w-5" />,
              color: 'from-info to-info',
            },
            {
              step: 2,
              title: 'Adicione ao seu email',
              description: 'Insira o pixel ou use nossa extensão',
              icon: <Globe className="h-5 w-5" />,
              color: 'from-success to-success',
            },
            {
              step: 3,
              title: 'Receba notificações',
              description: 'Alertas em tempo real quando abrem',
              icon: <Bell className="h-5 w-5" />,
              color: 'from-accent to-accent-strong',
            },
          ].map((item, index) => (
            <motion.div
              key={item.step}
              className="flex items-start gap-4 rounded-lg border border-border/50 bg-muted/30 p-4 transition-all hover:border-primary/30"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              whileHover={{ x: 5 }}
            >
              <motion.div
                className={cn(
                  'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br font-bold text-white shadow-lg',
                  item.color
                )}
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                {item.step}
              </motion.div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">{item.icon}</span>
                  <h4 className="font-semibold">{item.title}</h4>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </motion.div>
          ))}
        </div>
      ),
    },
    {
      id: 'notifications',
      title: 'Preferências de Notificação',
      description: 'Configure como deseja ser notificado',
      icon: <Bell className="h-8 w-8" />,
      color: 'from-info/20 to-info/5',
      content: (
        <div className="space-y-3">
          {[
            {
              id: 'notifyOnOpen',
              label: 'Notificar quando email for aberto',
              description: 'Receba um alerta a cada abertura',
              icon: Eye,
              checked: preferences.notifyOnOpen,
            },
            {
              id: 'notifyOnClick',
              label: 'Notificar quando link for clicado',
              description: 'Saiba quando clicam nos seus links',
              icon: MousePointerClick,
              checked: preferences.notifyOnClick,
            },
            {
              id: 'desktopNotifications',
              label: 'Notificações no desktop',
              description: 'Receba notificações mesmo fora do app',
              icon: Bell,
              checked: preferences.desktopNotifications,
            },
            {
              id: 'emailDigest',
              label: 'Resumo diário por email',
              description: 'Receba um resumo das atividades',
              icon: Mail,
              checked: preferences.emailDigest,
            },
          ].map((pref, index) => (
            <motion.button
              key={pref.id}
              type="button"
              aria-pressed={pref.checked}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className={cn(
                'flex w-full cursor-pointer items-center gap-3 rounded-lg border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                pref.checked
                  ? 'border-primary/30 bg-primary/5'
                  : 'border-border/50 bg-muted/30 hover:border-primary/20'
              )}
              onClick={() =>
                setPreferences((prev) => ({
                  ...prev,
                  [pref.id]: !prev[pref.id as keyof typeof prev],
                }))
              }
            >
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg transition-colors',
                  pref.checked ? 'bg-primary/10' : 'bg-muted'
                )}
              >
                <pref.icon
                  className={cn('h-5 w-5', pref.checked ? 'text-primary' : 'text-muted-foreground')}
                />
              </div>
              <div className="flex-1">
                <Label htmlFor={pref.id} className="cursor-pointer font-medium">
                  {pref.label}
                </Label>
                <p className="text-xs text-muted-foreground">{pref.description}</p>
              </div>
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded-sm border',
                  pref.checked
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-input bg-background'
                )}
              >
                {pref.checked && <Check className="h-4 w-4" />}
              </span>
            </motion.button>
          ))}
        </div>
      ),
    },
    {
      id: 'extension',
      title: 'Extensão do Chrome',
      description: 'Rastreie emails automaticamente no Gmail',
      icon: <Globe className="h-8 w-8" />,
      color: 'from-success to-success',
      content: (
        <div className="space-y-6 text-center">
          <motion.div
            className="flex justify-center"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200 }}
          >
            <div className="relative">
              <div className="absolute -inset-4 rounded-lg bg-gradient-to-r from-success to-info/20 blur-2xl" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-lg bg-gradient-to-br from-success to-info shadow-lg">
                <Globe className="h-12 w-12 text-white" />
              </div>
            </div>
          </motion.div>
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-lg font-semibold">Automatize seu rastreamento</h3>
            <p className="text-sm text-muted-foreground">
              Nossa extensão injeta automaticamente o pixel de rastreamento em todos os emails que
              você envia pelo Gmail.
            </p>
          </motion.div>
          <motion.div
            className="flex items-center justify-center gap-2 rounded-lg border border-success/20 bg-success/10 p-3 text-success-strong"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Check className="h-5 w-5" />
            <span className="font-medium">100% automático e invisível</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className={cn(
              'flex w-full cursor-pointer items-center gap-3 rounded-lg border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              preferences.installExtension
                ? 'border-primary/30 bg-primary/5'
                : 'border-border/50 bg-muted/30 hover:border-primary/20'
            )}
            aria-pressed={preferences.installExtension}
            onClick={() =>
              setPreferences((prev) => ({ ...prev, installExtension: !prev.installExtension }))
            }
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex h-5 w-5 items-center justify-center rounded-sm border',
                preferences.installExtension
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-background'
              )}
            >
              {preferences.installExtension && <Check className="h-4 w-4" />}
            </span>
            <Label htmlFor="installExtension" className="flex-1 cursor-pointer text-left">
              <span className="font-medium">Quero instalar a extensão depois</span>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Vamos te lembrar quando terminar o tour
              </p>
            </Label>
          </motion.div>
        </div>
      ),
    },
    {
      id: 'ready',
      title: 'Tudo Pronto! 🚀',
      description: 'Você está pronto para começar',
      icon: <Rocket className="h-8 w-8" />,
      color: 'from-accent/20 to-accent/5',
      content: (
        <div className="space-y-6 text-center">
          <motion.div
            className="flex justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          >
            <div className="relative">
              <CelebrationBurst trigger={true} />
              <motion.div
                className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent shadow-lg"
                animate={{
                  boxShadow: [
                    '0 0 0 0 rgba(var(--primary), 0.4)',
                    '0 0 0 20px rgba(var(--primary), 0)',
                  ],
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.4 }}
                >
                  <Trophy className="h-14 w-14 text-white" />
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="bg-gradient-to-r from-primary to-accent bg-clip-text text-xl font-semibold text-transparent">
              Configuração concluída!
            </h3>
            <p className="text-sm text-muted-foreground">
              Suas preferências foram salvas. Agora você pode começar a rastrear seus emails e ter
              total controle sobre suas comunicações.
            </p>
          </motion.div>
          <motion.div
            className="grid grid-cols-2 gap-3 pt-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            {[
              {
                icon: Mail,
                label: 'Emails ilimitados',
                value: '∞',
                color: 'from-info/10 to-info/5',
              },
              {
                icon: Zap,
                label: 'Tempo real',
                value: '⚡',
                color: 'from-warning/10 to-warning/5',
              },
              {
                icon: Shield,
                label: 'Dados seguros',
                value: '🔒',
                color: 'from-success to-success',
              },
              {
                icon: BarChart3,
                label: 'Analytics',
                value: '📊',
                color: 'from-accent/10 to-accent/5',
              },
            ].map((item, index) => (
              <motion.div
                key={item.label}
                className={cn('rounded-lg bg-gradient-to-br p-3', item.color)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
              >
                <p className="text-2xl font-bold">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </motion.div>
            ))}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="inline-flex items-center gap-2 rounded-full border border-warning/20 bg-gradient-to-r from-warning/10 to-warning/10 px-4 py-2"
          >
            <Star className="h-4 w-4 text-warning-strong" />
            <span className="text-sm font-medium">+50 XP - Primeira Configuração</span>
          </motion.div>
        </div>
      ),
    },
  ];
}

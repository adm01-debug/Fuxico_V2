import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:mr-0 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-border bg-background hover:bg-muted hover:text-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-muted hover:text-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 rounded-md px-3',
        lg: 'h-12 rounded-md px-8',
        icon: 'h-10 w-10',
        'icon-sm': 'h-8 w-8',
        touch: 'h-11 min-w-[44px] px-4',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

interface ButtonBaseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  /** Mostra o giro no lugar do primeiro item e desativa o botao. Ignorado com asChild. */
  loading?: boolean;
  /** Texto exibido durante o carregamento; o padrao mantem o rotulo atual. */
  loadingText?: string;
}

/** Botao somente com icone: o nome acessivel e obrigatorio. */
interface IconButtonProps extends ButtonBaseProps, ButtonVariantProps {
  size: 'icon' | 'icon-sm';
  'aria-label': string;
  'aria-labelledby'?: string;
}

interface TextButtonProps extends ButtonBaseProps, ButtonVariantProps {
  size?: ButtonVariantProps['size'];
  'aria-label'?: string;
}

export type ButtonProps = IconButtonProps | TextButtonProps;

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      loadingText,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    if (asChild) {
      return (
        <Slot className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props}>
          {children}
        </Slot>
      );
    }

    let conteudo: ReactNode = children;
    if (loading) {
      const filhos = Array.isArray(children) ? [...children] : [children];
      const texto = loadingText ?? filhos.filter((f) => typeof f === 'string').join('');
      conteudo = (
        <>
          <Loader2 className="animate-spin" aria-hidden="true" />
          {texto ? <span>{texto}</span> : null}
        </>
      );
    }

    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {conteudo}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };

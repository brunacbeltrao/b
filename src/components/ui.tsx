// Shared UI primitives for the Bruna OS design system.
// Zine y2k: cartões de papel com contorno cacau e sombra dura, stickers em pílula, rosa choque e cereja.
import React from 'react';
import { ArrowRight } from 'lucide-react';

export const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** A white section with a plain heading row. Never nest one Panel inside another. */
export const Panel: React.FC<{
  title?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
}> = ({ title, meta, actions, children, className, bodyClassName, id }) => (
  <section id={id} className={cx('bg-white border-2 border-[#2a1215] rounded-xl shadow-[5px_5px_0_0_#2a1215]', className)}>
    {(title || actions) && (
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 pt-4 pb-3">
        <div className="flex items-baseline gap-2 min-w-0 max-w-full shrink-0">
          {title && (
            <h2 className="text-[19px] font-extrabold tracking-tight lowercase text-[#2a1215] truncate">{title}</h2>
          )}
          {meta !== undefined && meta !== null && meta !== '' && (
            <span className="sticker sticker--tint !shadow-none !text-[10px] !py-0.5 -rotate-2 tabular-nums">{meta}</span>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </header>
    )}
    <div className={cx('px-5 pb-5', !title && !actions && 'pt-5', bodyClassName)}>{children}</div>
  </section>
);

/** Row above a page's content: optional short context on the left, page actions on the right. */
export const PageActions: React.FC<{ children?: React.ReactNode; aside?: React.ReactNode }> = ({ children, aside }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
    <div className="min-w-0 text-sm text-stone-600">{aside}</div>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </div>
);

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#ff2e88] text-[#2a1215] border-2 border-[#2a1215] shadow-[3px_3px_0_0_#2a1215] hover:-translate-y-0.5 hover:shadow-[4px_5px_0_0_#2a1215] active:translate-y-0 active:shadow-[1px_1px_0_0_#2a1215]',
  secondary:
    'bg-white text-[#2a1215] border-2 border-[#2a1215] shadow-[3px_3px_0_0_#2a1215] hover:bg-[#d9f45a] hover:-translate-y-0.5 active:translate-y-0 active:shadow-[1px_1px_0_0_#2a1215]',
  ghost: 'text-stone-600 hover:text-[#2a1215] hover:bg-[#ffb3d1] border-2 border-transparent',
  danger:
    'bg-white text-[#c8102e] border-2 border-[#c8102e] shadow-[3px_3px_0_0_#c8102e] hover:bg-[#c8102e] hover:text-white',
};

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: 'sm' | 'md';
    icon?: React.ElementType;
  }
> = ({ variant = 'secondary', size = 'md', icon: Icon, className, children, type = 'button', ...rest }) => (
  <button
    type={type}
    className={cx(
      'inline-flex items-center justify-center gap-1.5 rounded-full font-semibold lowercase transition-all disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap',
      size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-10 px-4 text-sm',
      BUTTON_STYLES[variant],
      className,
    )}
    {...rest}
  >
    {Icon && <Icon className="w-4 h-4 shrink-0" />}
    {children}
  </button>
);

/** Text link with an arrow, for "go to section" actions */
export const LinkButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button onClick={onClick} className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#6b3a44] hover:text-[#c8102e] hover:underline decoration-wavy underline-offset-4">
    {children}
    <ArrowRight className="w-3.5 h-3.5" />
  </button>
);

export const Segmented = <T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: React.ReactNode }[];
  className?: string;
}) => (
  <div role="tablist" className={cx('inline-flex p-1 gap-1 rounded-full bg-[#fff8f0] border-2 border-[#2a1215] text-[13px]', className)}>
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        role="tab"
        aria-selected={value === o.value}
        onClick={() => onChange(o.value)}
        className={cx(
          'h-7 px-3 rounded-full transition-colors whitespace-nowrap lowercase',
          value === o.value ? 'bg-[#ff2e88] text-[#2a1215] font-bold' : 'text-stone-600 hover:bg-[#ffb3d1] hover:text-[#2a1215]',
        )}
      >
        {o.label}
      </button>
    ))}
  </div>
);

/** Horizontal section tabs used inside a module (Faculdade, Liga, Rotina) */
export const SectionTabs = <T extends string>({
  value,
  onChange,
  tabs,
  trailing,
}: {
  value: T;
  onChange: (value: T) => void;
  tabs: { id: T; label: string; icon?: React.ElementType }[];
  /** Extra control at the end of the bar (e.g. a link that opens a dialog) */
  trailing?: React.ReactNode;
}) => (
  <div className="-mx-4 sm:mx-0 mb-7 overflow-x-auto">
    <div role="tablist" className="flex gap-2 px-4 sm:px-1 pt-1 pb-2 min-w-max">
      {tabs.map((t) => {
        const active = t.id === value;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={cx(
              'relative flex items-center gap-1.5 h-9 px-4 rounded-full text-sm lowercase border-2 transition-all',
              active
                ? 'bg-[#2a1215] text-[#ffb3d1] font-bold border-[#2a1215] shadow-[3px_3px_0_0_#ff2e88] -rotate-1'
                : 'bg-white text-[#2a1215] border-[#2a1215] hover:bg-[#ffb3d1]',
            )}
          >
            {Icon && <Icon className={cx('w-4 h-4', active ? 'text-[#d9f45a]' : 'text-[#c8102e]')} />}
            {t.label}
          </button>
        );
      })}
      {trailing && <div className="ml-auto pl-4 flex items-center">{trailing}</div>}
    </div>
  </div>
);

export const Label: React.FC<{ htmlFor?: string; children: React.ReactNode }> = ({ htmlFor, children }) => (
  <label htmlFor={htmlFor} className="block zine-label text-[#6b3a44] mb-1.5">
    {children}
  </label>
);

const FIELD =
  'w-full h-10 px-3 text-sm rounded-lg border-2 border-[#2a1215] bg-white text-[#2a1215] focus:outline-none focus:border-[#ff2e88] focus:shadow-[3px_3px_0_0_#ff2e88]';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...rest }, ref) => <input ref={ref} className={cx(FIELD, className)} {...rest} />,
);
Input.displayName = 'Input';

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className, children, ...rest }) => (
  <select className={cx(FIELD, 'pr-8', className)} {...rest}>
    {children}
  </select>
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className, ...rest }) => (
  <textarea
    className={cx(
      'w-full p-3 text-sm leading-relaxed rounded-lg border-2 border-[#2a1215] bg-white text-[#2a1215] focus:outline-none focus:border-[#ff2e88] focus:shadow-[3px_3px_0_0_#ff2e88]',
      className,
    )}
    {...rest}
  />
);

export const EmptyState: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="font-hand text-[22px] text-[#6b3a44] py-6 text-center -rotate-1">{children}</p>
);

/** Small neutral tag; tone="brand" for the single emphasised state */
export const Tag: React.FC<{ children: React.ReactNode; tone?: 'neutral' | 'brand' | 'success' | 'warning' }> = ({
  children,
  tone = 'neutral',
}) => (
  <span
    className={cx(
      'inline-flex items-center h-5 px-2 rounded-full border-[1.5px] border-[#2a1215] font-mono text-[10px] font-medium uppercase tracking-[0.08em] whitespace-nowrap',
      tone === 'neutral' && 'bg-white text-[#2a1215]',
      tone === 'brand' && 'bg-[#ff2e88] text-[#2a1215]',
      tone === 'success' && 'bg-[#d9f45a] text-[#2a1215]',
      tone === 'warning' && 'bg-[#ffb3d1] text-[#8a0b20]',
    )}
  >
    {children}
  </span>
);

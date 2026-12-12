import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { resolveMediaUrl } from '../services/api';

type ButtonVariant = 'primary' | 'blue' | 'purple' | 'outline' | 'danger' | 'ghost';

export function AppButton({
  children,
  variant = 'primary',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = '',
  type = 'button',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}) {
  const variantClasses: Record<ButtonVariant, string> = {
    primary: 'bg-green-600 hover:bg-green-700 text-white shadow-sm',
    blue: 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm',
    purple: 'bg-purple-600 hover:bg-purple-700 text-white shadow-sm',
    outline: 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-300',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm',
    ghost: 'bg-transparent hover:bg-slate-100 text-slate-700',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-green-500/30 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}

export function AppCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

type BadgeVariant = 'green' | 'greenSolid' | 'blue' | 'purple' | 'red' | 'secondary' | 'amber';

export function AppBadge({
  label,
  variant = 'secondary',
  className = '',
}: {
  label: string;
  variant?: BadgeVariant;
  className?: string;
}) {
  const styles: Record<BadgeVariant, string> = {
    green: 'bg-green-50 text-green-700 border border-green-200',
    greenSolid: 'bg-green-600 text-white',
    blue: 'bg-blue-50 text-blue-700 border border-blue-200',
    purple: 'bg-purple-50 text-purple-700 border border-purple-200',
    red: 'bg-red-50 text-red-700 border border-red-200',
    amber: 'bg-amber-50 text-amber-700 border border-amber-200',
    secondary: 'bg-slate-100 text-slate-700 border border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[variant]} ${className}`}
    >
      {label}
    </span>
  );
}

export function AppAvatar({
  label,
  imageUri,
  size = 44,
  className = '',
}: {
  label: string;
  imageUri?: string;
  size?: number;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const initials = (label || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const resolved = resolveMediaUrl(imageUri);

  if (resolved && !imgError) {
    return (
      <img
        src={resolved}
        alt={label}
        onError={() => setImgError(true)}
        style={{ width: size, height: size }}
        className={`rounded-full object-cover border border-slate-200 bg-slate-100 ${className}`}
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-full bg-green-600 font-bold text-white ${className}`}
    >
      {initials}
    </div>
  );
}

export function ImageWithFallback({
  uri,
  alt = 'AgriBid image',
  className = '',
}: {
  uri?: string;
  alt?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const fallback =
    'https://images.unsplash.com/photo-1560493676-04071c5f467b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080';
  const resolved = !failed ? resolveMediaUrl(uri) || fallback : fallback;

  return (
    <img
      src={resolved}
      alt={alt}
      onError={() => setFailed(true)}
      className={`object-cover bg-slate-100 ${className}`}
    />
  );
}

export function AppInput({
  label,
  error,
  leftIcon,
  className = '',
  multiline = false,
  ...props
}: {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  className?: string;
  multiline?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="space-y-1.5">
      {label ? (
        <label className="block text-sm font-semibold text-slate-700">
          {label}
        </label>
      ) : null}
      <div
        className={`flex items-center gap-2 rounded-xl border bg-slate-50 px-3.5 transition focus-within:bg-white focus-within:ring-2 ${
          error
            ? 'border-red-400 focus-within:ring-red-200'
            : 'border-slate-200 focus-within:border-green-500 focus-within:ring-green-500/20'
        }`}
      >
        {leftIcon ? <span className="shrink-0 text-slate-400">{leftIcon}</span> : null}
        {multiline ? (
          <textarea
            rows={3}
            className={`w-full bg-transparent py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${className}`}
            {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            className={`w-full bg-transparent py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${className}`}
            {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
          />
        )}
      </div>
      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}

export function ProgressBar({
  value,
  colorClass = 'bg-green-600',
}: {
  value: number;
  colorClass?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
      <div
        className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function SimpleBarChart({
  data,
  color = '#16a34a',
}: {
  data: { label: string; value: number }[];
  color?: string;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-slate-400">
        No chart data yet
      </div>
    );
  }
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex h-44 items-end gap-2 sm:gap-3 pt-4">
      {data.map((item) => {
        const pct = Math.max(6, Math.round((item.value / maxVal) * 100));
        return (
          <div key={item.label} className="flex flex-1 flex-col items-center gap-1.5 h-full justify-end">
            <span className="text-[11px] font-medium text-slate-500">
              {item.value >= 1000 ? `${(item.value / 1000).toFixed(1)}k` : item.value}
            </span>
            <div className="w-full flex-1 flex items-end">
              <div
                className="w-full rounded-t-lg transition-all duration-300"
                style={{ height: `${pct}%`, backgroundColor: color }}
                title={`${item.label}: ₹${item.value.toLocaleString()}`}
              />
            </div>
            <span className="text-xs font-medium text-slate-600 truncate max-w-full">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function SimpleLineChart({
  labels,
  series,
}: {
  labels: string[];
  series: { key: string; label?: string; color: string; values: number[] }[];
}) {
  if (labels.length === 0 || series.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center text-sm text-slate-400">
        No trend data yet
      </div>
    );
  }

  const allValues = series.flatMap((s) => s.values);
  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);
  const range = Math.max(maxVal - minVal, 1);

  const width = 520;
  const height = 180;
  const padX = 28;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
        {[0, 0.5, 1].map((step) => {
          const y = padY + innerH * step;
          return (
            <line
              key={step}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />
          );
        })}

        {series.map((s) => {
          const points = s.values
            .map((v, idx) => {
              const x =
                s.values.length === 1
                  ? width / 2
                  : padX + (idx / (s.values.length - 1)) * innerW;
              const y = padY + innerH - ((v - minVal) / range) * innerH;
              return `${x},${y}`;
            })
            .join(' ');
          return (
            <g key={s.key}>
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
              {s.values.map((v, idx) => {
                const x =
                  s.values.length === 1
                    ? width / 2
                    : padX + (idx / (s.values.length - 1)) * innerW;
                const y = padY + innerH - ((v - minVal) / range) * innerH;
                return <circle key={idx} cx={x} cy={y} r="4" fill={s.color} />;
              })}
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex justify-between px-4 text-xs text-slate-500">
        {labels.map((lbl, idx) => (
          <span key={`${lbl}-${idx}`}>{lbl}</span>
        ))}
      </div>
    </div>
  );
}

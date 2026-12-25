

import { Loader2, Save } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface SubmitButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  disabled?: boolean;
  label?: string;
  loadingLabel?: string;
  icon?: ReactNode;
  loadingIcon?: ReactNode;
  variant?: 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: ReactNode;
}

export const SubmitButton = ({ loading = false, disabled = false, label = 'Enregistrer', loadingLabel = 'Enregistrement...',  icon,  loadingIcon,  variant = 'primary',  size = 'lg',  className = '',  children,  ...rest}: SubmitButtonProps) => {
  const isDisabled = loading || disabled;

  return (
    <button
      type="submit"
      className={`btn btn_${variant} btn_${size} btn_glow radius_large ${className}`.trim()}
      disabled={isDisabled}
      {...rest}>
        
      {loading ? (
        <>
          {loadingIcon ?? <Loader2 size={18} className="spin" />}
          <span>{loadingLabel}</span>
        </>
      ) : (
        <>
          {icon ?? <Save size={18} />}
          <span>{children ?? label}</span>
        </>
      )}
    </button>
  );
};
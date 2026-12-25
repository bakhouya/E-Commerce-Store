

import { forwardRef, type InputHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AlertTriangle } from 'lucide-react';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    icon?: React.ComponentType<{ size?: number; className?: string }>;
    error?: string;
    hint?: string;
    warn?: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ label, icon: Icon, error, hint, warn, id, className = '', ...rest }, ref) => {
    const inputId = id || rest.name;

    return (
      <div className="input_field">
        <label htmlFor={inputId} className="text text_body">
          {label}
        </label>

        <div className={`input_wrapper ${error ? 'input_wrapper_error' : ''}`}>
          {Icon && <Icon size={19} className="input_icon" />}
          <input ref={ref} id={inputId} className={`input ${className}`} aria-invalid={!!error} aria-describedby={error ? `${inputId}-error` : undefined} {...rest}/>
        </div>
        {!error && warn &&(
          <div className="flex items_center gap_7">
              <AlertTriangle size={14} />
              <span id={`${inputId}-warn`} className="text fs_sm text_muted"> {warn} </span>
          </div>
        )}
        {error && (
          <span id={`${inputId}-error`} className="text fs_sm text_danger"> {error} </span>
        )}

        {!error && hint && (<span className="text fs_sm text_muted">{hint}</span>)}
      </div>
    );
  }
);

TextInput.displayName = 'TextInput';


import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  error?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ label, error, id, className = '', ...rest }, ref) => {
    const [show, setShow] = useState(false);
    const inputId = id || rest.name;

    return (
      <div className="input_field">
        <label htmlFor={inputId} className="text text_body">
          {label}
        </label>

        <div className={`input_wrapper ${error ? 'input_wrapper_error' : ''}`}>
          <LockKeyhole size={19} className="input_icon" />

          <input
            ref={ref}
            id={inputId}
            type={show ? 'text' : 'password'}
            className={`input ${className}`}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            {...rest}
          />

          <button
            type="button"
            className="password_toggle"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            tabIndex={-1}
          >
            {show ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>

        {error && (
          <span id={`${inputId}-error`} className="text fs_sm text_danger">
            {error}
          </span>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = 'PasswordInput';
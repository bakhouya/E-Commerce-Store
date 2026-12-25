

import { forwardRef, type InputHTMLAttributes } from 'react';

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
  error?: string;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, description, error, id, name, className = '', ...rest }, ref) => {
    const inputId = id || name || `switch-${label.toLowerCase().replace(/\s+/g, '-')}`;

    return (
      <div className="field_switch_wrapper">
        <label htmlFor={inputId} className={`field_switch flex items_center justify_between ${className}`} >
          <div>
            <div className="text text_body">{label}</div>
            {description && <div className="text fs_sm">{description}</div>}
          </div>

          <input ref={ref} id={inputId} name={name} type="checkbox" {...rest} />
          <span className="field_switch_track" />
        </label>

        {error && <span className="text fs_sm text_danger">{error}</span>}
      </div>
    );
  }
);

Switch.displayName = 'Switch';
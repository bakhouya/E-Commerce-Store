
import { useId } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';

export interface FilterTabOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface FilterBlocksProps<T extends string> {
  options: FilterTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export default function FilterBlocks<T extends string>({ options, value, onChange, ariaLabel, className = ''}: FilterBlocksProps<T>) {

    const groupId = useId();
    const shouldReduceMotion = useReducedMotion();

    return (
        <section className="filter_blocks_wrapper">

            <div className="text text_base text_muted"> {ariaLabel} </div>
            <div className="hr my_8"></div>
            <LayoutGroup id={groupId}>
                <div className={`filter_blocks ${className}`} role="group" aria-label={ariaLabel}>
                {options.map((option) => {
                    const active = value === option.value;

                    return (
                    <button key={option.value} type="button" className={`filter_block ${active ? 'is_active' : ''}`} onClick={() => onChange(option.value)} disabled={option.disabled} aria-pressed={active}>
                        {active && (
                        <motion.span
                            className="filter_block_bg"
                            layoutId={`${groupId}-active-bg`}
                            transition={ shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 35, mass: 0.8 }}/>
                        )}

                        <span className="filter_block_indicator" />

                        <span className="filter_block_content">
                        <span className="text text_body"> {option.label} </span>
                        </span>
                        <span className="filter_block_check">  {active && <span />} </span>

                    </button>
                    );

                })}
                </div>
            </LayoutGroup>

        </section>
    );
    
}

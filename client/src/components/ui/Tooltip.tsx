


import * as RadixTooltip from '@radix-ui/react-tooltip';

interface TooltipProps {
  content: string;
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

export const Tooltip = ({ content, children, side = 'left' }: TooltipProps) => {
    return (
        <RadixTooltip.Root delayDuration={200}>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
            <RadixTooltip.Content className="tooltip_content" side={side} sideOffset={6}>
                {content}
                <RadixTooltip.Arrow className="tooltip_arrow" />
            </RadixTooltip.Content>
        </RadixTooltip.Portal>
        </RadixTooltip.Root>
    );
};


import { useCallback, useRef } from 'react';
import { useSidebarStore, SIDEBAR_MIN_WIDTH, SIDEBAR_MAX_WIDTH } from './useSidebar';

export const useSidebarResize = () => {
    const setWidth = useSidebarStore((s) => s.setWidth);
    const dragging = useRef(false);

    const onMouseDown = useCallback(
            (e: React.MouseEvent) => {
                e.preventDefault();
                dragging.current = true;
                document.body.style.cursor = 'col-resize';
                document.body.style.userSelect = 'none';

                const onMouseMove = (ev: MouseEvent) => {
                        if (!dragging.current) return;
                        const w = Math.min(
                        SIDEBAR_MAX_WIDTH,
                        Math.max(SIDEBAR_MIN_WIDTH, ev.clientX)
                        );
                        setWidth(w);
                };

                const onMouseUp = () => {
                        dragging.current = false;
                        document.body.style.cursor = '';
                        document.body.style.userSelect = '';
                        document.removeEventListener('mousemove', onMouseMove);
                        document.removeEventListener('mouseup', onMouseUp);
                };

                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onMouseUp);
            },
            [setWidth]
    );

    return { onMouseDown };
};


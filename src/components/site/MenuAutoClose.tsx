'use client';

import { useEffect } from 'react';

// Anchor links stay on the same page, so the popover would otherwise stay open over the target section.
export function MenuAutoClose({ id }: { id: string }) {
  useEffect(() => {
    const menu = document.getElementById(id);
    const close = (event: Event) => { if ((event.target as Element).closest('a')) menu?.hidePopover(); };
    menu?.addEventListener('click', close);
    return () => menu?.removeEventListener('click', close);
  }, [id]);
  return null;
}

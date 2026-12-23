import type {ComponentProps} from 'react';
import clsx from 'clsx';
import ColorModeToggle from '@theme-original/Navbar/ColorModeToggle';

export default function ColorModeToggleWrapper(props: ComponentProps<typeof ColorModeToggle>) {
  return <ColorModeToggle {...props} className={clsx(props.className, 'navbar-color-mode-toggle')} />;
}

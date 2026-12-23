import type {ReactNode} from 'react';
import clsx from 'clsx';
import {useColorMode} from '@docusaurus/theme-common';

type ColorModeChoice = ReturnType<typeof useColorMode>['colorModeChoice'];

const icon = (children: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true">
    {children}
  </svg>
);

const OPTIONS: {choice: ColorModeChoice; label: string; icon: ReactNode}[] = [
  {
    choice: 'light',
    label: 'Light mode',
    icon: icon(
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </>,
    ),
  },
  {
    choice: null,
    label: 'System mode',
    icon: icon(
      <>
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </>,
    ),
  },
  {
    choice: 'dark',
    label: 'Dark mode',
    icon: icon(<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />),
  },
];

export default function ThemeSwitcher({className}: {className?: string}) {
  const {colorModeChoice, setColorMode} = useColorMode();
  return (
    <div className={clsx('theme-switcher', className)} role="radiogroup" aria-label="Color theme">
      {OPTIONS.map((option) => (
        <button
          key={option.label}
          type="button"
          role="radio"
          aria-checked={colorModeChoice === option.choice}
          aria-label={option.label}
          title={option.label}
          className={clsx(
            'theme-switcher__button',
            colorModeChoice === option.choice && 'theme-switcher__button--active',
          )}
          onClick={() => setColorMode(option.choice)}>
          {option.icon}
        </button>
      ))}
    </div>
  );
}

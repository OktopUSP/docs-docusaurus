import type {ComponentProps} from 'react';
import Content from '@theme-original/DocSidebar/Desktop/Content';
import ThemeSwitcher from '@site/src/components/ThemeSwitcher';

export default function ContentWrapper(props: ComponentProps<typeof Content>) {
  return (
    <>
      <Content {...props} />
      <ThemeSwitcher className="theme-switcher--sidebar" />
    </>
  );
}

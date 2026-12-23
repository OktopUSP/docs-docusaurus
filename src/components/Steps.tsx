import type {ReactNode} from 'react';

export function Steps({children}: {children: ReactNode}) {
  return <ol className="steps">{children}</ol>;
}

export function Step({children}: {children: ReactNode}) {
  return <li className="step">{children}</li>;
}

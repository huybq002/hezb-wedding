import { Fragment } from 'react';

/** Renders `*phrase*` as an emphasised span so admins can highlight part of a headline. */
export function RichTitle({ text }: { text: string }) {
  return (
    <>
      {text.split('*').map((part, index) => (index % 2 === 1 ? <em key={index}>{part}</em> : <Fragment key={index}>{part}</Fragment>))}
    </>
  );
}

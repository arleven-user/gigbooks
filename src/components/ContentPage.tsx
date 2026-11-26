/** Shared layout for text pages (about, legal, help). */
export default function ContentPage({
  eyebrow,
  title,
  intro,
  updated,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="content-page">
      <header className="page-head">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </header>
      {updated && <p className="updated">Last updated: {updated}</p>}
      {children}
    </article>
  );
}

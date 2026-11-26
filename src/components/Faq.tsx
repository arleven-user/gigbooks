import Icon from "./Icon";

export interface FaqItem {
  q: string;
  a: string;
}

export default function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q}>
          <summary>
            {f.q}
            <Icon name="chevron-down" size={18} />
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

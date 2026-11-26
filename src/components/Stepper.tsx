import { Fragment } from "react";
import Icon from "./Icon";

const STEPS = ["Choose seats", "Payment", "E-ticket"];

export default function Stepper({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="stepper" aria-label="Booking progress" style={{ listStyle: "none", padding: 0 }}>
      {STEPS.map((label, i) => (
        <Fragment key={label}>
          {i > 0 && <span className="sep" aria-hidden />}
          <li className={`step ${i < current ? "done" : i === current ? "current" : ""}`} aria-current={i === current ? "step" : undefined}>
            <span className="dot">{i < current ? <Icon name="check" size={14} strokeWidth={3} /> : i + 1}</span>
            {label}
          </li>
        </Fragment>
      ))}
    </ol>
  );
}

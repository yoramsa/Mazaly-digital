"use client";

const DIGITS = "0123456789";

export default function RollingPrice({ value }) {
  const cut = value.lastIndexOf("\u00a0");
  const chars = [...value.slice(0, cut)];
  return (
    <span className="pr-roll">
      <span className="pr-sr">{value}</span>
      <span className="pr-roll-row" aria-hidden="true">
        <span className="pr-roll-number" dir="ltr">
          {chars.map((c, i) => {
            const key = chars.length - i;
            if (!DIGITS.includes(c)) return <span className="pr-roll-char" key={key}>{c}</span>;
            return (
              <span className="pr-roll-digit" key={key}>
                <span className="pr-roll-reel" style={{ "--n": Number(c), "--i": i }}>
                  {[...DIGITS].map((d) => <span key={d}>{d}</span>)}
                </span>
              </span>
            );
          })}
        </span>
        <span className="pr-roll-char">{value.slice(cut)}</span>
      </span>
    </span>
  );
}

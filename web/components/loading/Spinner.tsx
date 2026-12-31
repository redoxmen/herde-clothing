import Image from "next/image";

type SpinnerProps = {
  full?: boolean;
  label?: string;
};

// Small ring and disc spinner, the same look as the old .mini loader.
export default function Spinner({ full = false, label = "Loading" }: SpinnerProps) {
  return (
    <div className={full ? "mini load" : "mini"} role="status" aria-label={label}>
      <div className="disc">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="49.5" pathLength={314} />
        </svg>
        <Image src="/herde-symbol.png" alt="" width={375} height={500} />
      </div>
    </div>
  );
}

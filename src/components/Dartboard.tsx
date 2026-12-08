// Championship dartboard artwork used in the darts page hero.
export default function Dartboard({ className = '' }: { className?: string }) {
  return (
    <img
      src="/mp-mess-darts-logo.jpg"
      alt="MP Mess Darts championship dartboard logo"
      className={className}
      loading="eager"
      decoding="async"
    />
  );
}

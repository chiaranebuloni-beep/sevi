import wordmark from "@/art/wordmark.json";

export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <svg className={`wordmark ${className}`} viewBox={`0 0 ${wordmark.w} ${wordmark.h}`} role="img" aria-label="SEVI">
      {wordmark.paths.map((p, i) => (
        <path key={i} d={p.d} fill="currentColor" />
      ))}
    </svg>
  );
}

const PIECES = Array.from({ length: 28 }, (_, index) => ({
  left: (index * 37) % 100,
  delay: (index % 7) * 0.08,
  hue: (index * 47) % 360,
  rotate: (index * 53) % 360,
}));

/** A short burst on success. Purely decorative; hidden when reduced motion is preferred. */
export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((piece, index) => (
        <span
          key={index}
          style={{
            left: `${piece.left}%`,
            animationDelay: `${piece.delay}s`,
            background: `hsl(${piece.hue} 85% 60%)`,
            rotate: `${piece.rotate}deg`,
          }}
        />
      ))}
    </div>
  );
}

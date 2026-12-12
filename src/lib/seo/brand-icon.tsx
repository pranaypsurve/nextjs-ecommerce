/** JSX for `ImageResponse` favicons / touch icons (not a React client component). */
export function brandIconMarkup(size: number) {
  const letterSize = Math.round(size * 0.56);
  const radius = Math.round(size * 0.22);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(145deg, #2c1810 0%, #5c2e1a 50%, #9a6b2f 100%)",
        borderRadius: radius,
      }}
    >
      <div
        style={{
          color: "#f5efe6",
          fontSize: letterSize,
          fontWeight: 700,
          fontFamily: "Georgia, 'Times New Roman', serif",
          lineHeight: 1,
          marginTop: Math.round(size * 0.04),
          letterSpacing: "-0.04em",
        }}
      >
        P
      </div>
    </div>
  );
}
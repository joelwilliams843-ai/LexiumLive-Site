import React from "react";

/**
 * Lexium Live Logo — SVG recreation faithful to the original brand mark.
 *
 * Original wordmark characteristics preserved exactly:
 *   • "LEXIUM LIVE" in heavy sans-serif, deep navy
 *   • "Inc." subscript to the right
 *   • Thin accent-blue underline rule below the wordmark
 *
 * Colors come strictly from the logo palette (no tint, no filter, no overlay).
 *
 * Usage:
 *   <Logo variant="dark" />  // for light backgrounds
 *   <Logo variant="light" /> // for dark sections
 */
const Logo = ({ variant = "dark", className = "", showInc = true }) => {
  const isLight = variant === "light";
  const wordmarkColor = isLight ? "#FFFFFF" : "#12316E";
  const incColor = isLight ? "rgba(255,255,255,0.95)" : "#0E1629";
  const ruleColor = isLight ? "#9DB5E8" : "#2E5EAA";

  return (
    <span
      className={`inline-flex items-baseline select-none ${className}`}
      aria-label="Lexium Live, Inc."
      data-testid="lexium-logo"
    >
      <span
        className="ll-display-sans"
        style={{
          color: wordmarkColor,
          fontSize: "1.35em",
          lineHeight: 1,
          letterSpacing: "-0.025em",
          position: "relative",
          display: "inline-block",
          paddingBottom: "0.18em",
        }}
      >
        LEXIUM&nbsp;LIVE
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            right: "14%",
            bottom: "0.02em",
            height: "1.5px",
            background: ruleColor,
          }}
        />
      </span>
      {showInc && (
        <span
          style={{
            color: incColor,
            fontFamily: "'Fraunces', Georgia, serif",
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: "0.7em",
            marginLeft: "0.35em",
            letterSpacing: "0.01em",
          }}
        >
          Inc.
        </span>
      )}
    </span>
  );
};

export default Logo;

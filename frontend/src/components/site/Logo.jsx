import React from "react";

/**
 * Lexium Live Logo — uses the official client-provided PNG (transparent).
 * DO NOT alter colors, apply filters, or place the logo in a colored box.
 */
const Logo = ({ className = "", height = 44, alt = "Lexium Live, Inc." }) => {
  return (
    <img
      src="/lexium-logo.png"
      alt={alt}
      draggable={false}
      data-testid="lexium-logo"
      className={className}
      style={{ height, width: "auto", display: "block" }}
    />
  );
};

export default Logo;

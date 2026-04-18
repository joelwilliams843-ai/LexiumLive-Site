import React from "react";

/**
 * Lexium Live Logo — uses the official client-provided PNG (transparent).
 * DO NOT alter colors, apply filters, or place the logo in a colored box.
 */
const Logo = ({ className = "", height = 56, alt = "Lexium Live, Inc." }) => {
  return (
    <img
      src="/lexium-logo.png"
      alt={alt}
      draggable={false}
      data-testid="lexium-logo"
      className={`block ${className}`}
      style={{ height, width: "auto" }}
    />
  );
};

export default Logo;

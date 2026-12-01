export function Icon({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "icon",
    "aria-hidden": "true",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  if (name === "home") {
    return (
      <svg {...common}>
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />
      </svg>
    );
  }
  if (name === "chat") {
    return (
      <svg {...common}>
        <path d="M6 17.5 4 20V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6z" />
      </svg>
    );
  }
  if (name === "mood") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M8.5 13.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2" />
        <path d="M9 10h.01M15 10h.01" />
      </svg>
    );
  }
  if (name === "meds") {
    return (
      <svg {...common}>
        <rect x="4" y="8" width="16" height="10" rx="5" />
        <path d="M12 8v10" />
      </svg>
    );
  }
  if (name === "person") {
    return (
      <svg {...common}>
        <circle cx="12" cy="8" r="3" />
        <path d="M6 19c1.2-2.6 3.2-4 6-4s4.8 1.4 6 4" />
      </svg>
    );
  }
  if (name === "chart") {
    return (
      <svg {...common}>
        <path d="M4 19h16" />
        <path d="M7 16v-4M12 16V8M17 16v-6" />
      </svg>
    );
  }
  if (name === "bell") {
    return (
      <svg {...common}>
        <path d="M6 16V11a6 6 0 1 1 12 0v5l1 2H5l1-2z" />
        <path d="M10 18a2 2 0 0 0 4 0" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
      <path d="M14 3v6h6M8 13h8M8 17h5" />
    </svg>
  );
}

export function Bloom({ size = 84 }) {
  return (
    <svg className="bloom" width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      <ellipse cx="40" cy="42" rx="8" ry="18" fill="#CDBBEA" transform="rotate(0 40 42)" />
      <ellipse cx="40" cy="42" rx="8" ry="18" fill="#B7D8E8" transform="rotate(72 40 42)" />
      <ellipse cx="40" cy="42" rx="8" ry="18" fill="#B7E0D8" transform="rotate(144 40 42)" />
      <ellipse cx="40" cy="42" rx="8" ry="18" fill="#F0D5C6" transform="rotate(216 40 42)" />
      <ellipse cx="40" cy="42" rx="8" ry="18" fill="#E7D7A8" transform="rotate(288 40 42)" />
      <circle cx="40" cy="42" r="7" fill="#FFF9F1" />
    </svg>
  );
}

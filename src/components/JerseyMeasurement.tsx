export function JerseyMeasurement() {
  return (
    <svg
      className="measurement-photo"
      viewBox="0 0 1254 1254"
      role="img"
      aria-label="Ukur L dari ketiak kiri ke kanan, dan P dari bahu tertinggi ke ujung bawah jersey"
    >
      <image href="/media/size-guide/measurement-jersey.webp" width="1254" height="1254" />
      <g fill="none" stroke="#c4ef00" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M220 560H835 M248 538 220 560 248 582 M807 538 835 560 807 582" />
      </g>
      <rect x="477" y="477" width="102" height="64" rx="32" fill="#111d2d" />
      <text x="528" y="523" textAnchor="middle" fill="#c4ef00" fontSize="44" fontWeight="700">
        L
      </text>
      <g fill="none" stroke="#182b3c" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1055 151V1095 M1033 179 1055 151 1077 179 M1033 1067 1055 1095 1077 1067" />
      </g>
      <g stroke="#334c5c" strokeWidth="3" strokeDasharray="12 12" opacity=".65">
        <path d="M656 151H1078 M835 1095H1078" />
      </g>
      <rect x="1080" y="589" width="102" height="64" rx="32" fill="#182b3c" />
      <text x="1131" y="635" textAnchor="middle" fill="#fff" fontSize="44" fontWeight="700">
        P
      </text>
    </svg>
  );
}

interface AugeLogo2DProps {
  className?: string;
  compact?: boolean;
}

export function AugeLogo2D({
  className = 'h-12 w-auto',
  compact = false,
}: AugeLogo2DProps) {
  return (
    <svg
      viewBox={compact ? '0 0 360 205' : '0 0 360 232'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="AUGE Notebooks"
      className={className}
    >
      {/* 2D Geometric Mountain Peak Silhouette */}
      <path
        d="M28 144 L96 76 L112 90 L132 62 L148 72 L180 14 L216 74 L230 56 L334 144"
        className="stroke-[#9ecae1] dark:stroke-[#6fb6db]"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Left Facet Ridge */}
      <path
        d="M98 134 L126 96 L142 104 L164 68 L178 86 L194 60 L214 96 L180 14 Z"
        className="fill-white dark:fill-[#1d1d1f]"
      />
      {/* Right Facet Fill with 2D Circuit Geometry */}
      <path
        d="M180 14 L216 74 L230 56 L334 144 L212 144 L224 102 L198 66 Z"
        className="fill-[#d6e6f0] dark:fill-[#13293d]"
      />
      {/* 2D Circuit Traces */}
      <g
        className="stroke-[#0071e3] dark:stroke-[#2997ff]"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M204 42 L222 60 L222 76" />
        <circle cx="222" cy="80" r="3" className="fill-[#0071e3] dark:fill-[#2997ff]" />
        <path d="M236 70 L262 96 L262 114 L288 132" />
        <circle cx="233" cy="67" r="3.5" className="fill-white dark:fill-[#0c0c0e]" />
        <circle cx="292" cy="135" r="3.5" className="fill-white dark:fill-[#0c0c0e]" />
        <path d="M214 96 L236 118 L236 132" />
        <rect
          x="246"
          y="112"
          width="11"
          height="11"
          transform="rotate(45 251.5 117.5)"
          strokeWidth="2"
        />
      </g>

      {/* 2D Flat Geometric Wordmark: A U G E */}
      <g className="fill-[#0071e3] dark:fill-[#2997ff]">
        {/* A */}
        <path d="M22 184 L62 128 L100 184 H80 L71 170 H45 L53 158 H64 L57 146 L36 184 Z" />
        {/* U */}
        <path d="M108 128 H126 V160 C126 169 131 173 139 173 C147 173 152 169 152 160 V128 H170 V160 C170 177 158 186 139 186 C120 186 108 177 108 160 Z" />
        {/* G */}
        <path d="M236 141 C230 137 223 135 216 135 C202 135 193 144 193 156 C193 168 202 175 216 175 C225 175 231 172 234 166 H214 V154 H251 V162 C251 178 238 187 216 187 C192 187 176 174 176 156 C176 138 192 125 216 125 C228 125 239 128 247 134 Z" />
        {/* E */}
        <path d="M266 128 H332 L322 141 H266 Z M266 149 H318 L309 162 H266 Z M266 171 H326 L336 184 H266 Z" />
      </g>

      {/* 2D Minimalist Laptop Base Line */}
      <path
        d="M24 194 H336 L326 203 H34 Z"
        className="stroke-[#b8c4ce] dark:stroke-[#525257]"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect
        x="162"
        y="196"
        width="36"
        height="4"
        rx="2"
        className="fill-[#98a6b3] dark:fill-[#6e6e73]"
      />

      {/* Subtitle: N O T E B O O K S */}
      {!compact && (
        <text
          x="180"
          y="224"
          textAnchor="middle"
          className="fill-[#0071e3] dark:fill-[#2997ff]"
          fontSize="14.5"
          fontWeight="700"
          letterSpacing="6.5"
          fontFamily="Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif"
        >
          NOTEBOOKS
        </text>
      )}
    </svg>
  );
}

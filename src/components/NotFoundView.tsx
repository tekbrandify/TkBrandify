import React from 'react';

interface NotFoundViewProps {
  pathname: string;
  onGoHome: () => void;
  onNavigateSection?: (hash: string) => void;
}

export default function NotFoundView({
  pathname,
  onGoHome,
  onNavigateSection,
}: NotFoundViewProps) {
  const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    if (onNavigateSection) {
      onNavigateSection(hash);
    } else {
      onGoHome();
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-white text-[#111111] overflow-x-clip">
      {/* Left Half: Edge-to-edge Sky-Blue Illustration Panel matching reference */}
      <div className="relative bg-[#B5F4FF] h-[380px] sm:h-[440px] lg:h-auto lg:min-h-screen overflow-hidden border-b lg:border-b-0 lg:border-r border-[#111111]/10">
        <svg
          viewBox="0 0 600 660"
          role="img"
          aria-label="Editorial illustration of a surprised character with colorful floating shapes above an open head"
          className="absolute inset-0 w-full h-full block select-none"
          preserveAspectRatio="xMidYMax slice"
        >
          {/* Sky Canvas */}
          <rect x="-120" y="-120" width="840" height="900" fill="#B5F4FF" />

          {/* Background Clouds (Left & Right extending past edges) */}
          <g fill="#FFFFFF" stroke="#111111" strokeWidth="4.5" strokeLinejoin="round">
            {/* Left Cloud */}
            <path d="M-120 140 L30 140 C58 140, 74 162, 74 188 C108 188, 130 214, 122 246 C142 266, 128 308, 90 310 C72 332, 22 332, 4 310 L-120 310 Z" />
            {/* Right Cloud */}
            <path d="M720 124 L592 124 C562 124, 544 150, 546 184 C510 184, 482 214, 492 248 C466 270, 482 312, 524 310 C544 332, 592 330, 622 310 L720 310 Z" />
          </g>

          {/* Floating Bubbles & Lava Shapes */}
          {/* Top-Left Giant Magenta/Pink Blob anchored cleanly off top-left */}
          <g className="notfound-float-slow">
            <path
              d="M-90 -110 L235 -110 C250 18, 226 124, 158 152 C178 182, 174 222, 146 238 C118 254, 80 244, 62 216 C40 198, 24 174, 24 148 C-28 128, -80 68, -90 -110 Z"
              fill="#FF5C8A"
              stroke="#111111"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          </g>

          {/* Top-Center Small Coral Circle */}
          <circle
            cx="296"
            cy="22"
            r="24"
            fill="#FF7B6B"
            stroke="#111111"
            strokeWidth="4.5"
            className="notfound-float-fast"
          />

          {/* Top-Right Cropped Gold & Coral Blobs */}
          <g className="notfound-float-slow">
            <circle cx="448" cy="14" r="48" fill="#FFD56B" stroke="#111111" strokeWidth="4.5" />
            <circle cx="576" cy="54" r="72" fill="#FF7B6B" stroke="#111111" strokeWidth="4.5" />
          </g>

          {/* Mid-Left Small Teal Bubble */}
          <circle
            cx="236"
            cy="112"
            r="35"
            fill="#00E6BE"
            stroke="#111111"
            strokeWidth="4.5"
            className="notfound-float-mid"
          />

          {/* Mid-Right Connected Coral Double-Blob */}
          <g className="notfound-float-mid">
            <path
              d="M372 44 C418 44, 452 78, 452 122 C452 162, 424 194, 388 198 C402 214, 404 242, 386 258 C368 274, 338 272, 324 252 C312 234, 316 208, 334 196 C306 184, 290 156, 290 122 C290 78, 326 44, 372 44 Z"
              fill="#FF7B6B"
              stroke="#111111"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          </g>

          {/* Far-Right Teal Bubble */}
          <circle
            cx="474"
            cy="192"
            r="38"
            fill="#00E6BE"
            stroke="#111111"
            strokeWidth="4.5"
            className="notfound-float-fast"
          />

          {/* Lower-Left Gold Bubble */}
          <circle
            cx="192"
            cy="226"
            r="46"
            fill="#FFD56B"
            stroke="#111111"
            strokeWidth="4.5"
            className="notfound-float-fast"
          />

          {/* Character Bust */}
          <g>
            {/* Neck & Coral Turtleneck Collar */}
            <path
              d="M210 680 L210 610 C210 582, 230 570, 258 570 L342 570 C370 570, 390 582, 390 610 L390 680 Z"
              fill="#FF5C8A"
              stroke="#111111"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M210 612 C258 624, 342 624, 390 612"
              fill="none"
              stroke="#111111"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Left & Right Ears */}
            <g>
              <circle cx="110" cy="442" r="46" fill="#FDE0DA" stroke="#111111" strokeWidth="4.5" />
              <path
                d="M96 440 C106 436, 118 442, 124 452"
                fill="none"
                stroke="#FF5C8A"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M96 440 C106 436, 118 442, 124 452"
                fill="none"
                stroke="#111111"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              <circle cx="486" cy="442" r="46" fill="#FDE0DA" stroke="#111111" strokeWidth="4.5" />
              <path
                d="M500 440 C490 436, 478 442, 472 452"
                fill="none"
                stroke="#FF5C8A"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M500 440 C490 436, 478 442, 472 452"
                fill="none"
                stroke="#111111"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>

            {/* Head / Face Silhouette */}
            <path
              d="M122 332 L474 332 L474 470 C474 562, 396 618, 298 618 C200 618, 122 562, 122 470 Z"
              fill="#FDE0DA"
              stroke="#111111"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />

            {/* Side Brown Hair & Forehead Swoop overlapping cleanly behind bowl rim */}
            <path
              d="M114 304 L482 304 L486 408 C472 396, 456 396, 444 408 C444 374, 428 354, 404 348 C362 338, 240 342, 178 360 C166 398, 146 416, 114 408 Z"
              fill="#6C3B2B"
              stroke="#111111"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />

            {/* Open Head Bowl Rim */}
            <ellipse
              cx="298"
              cy="306"
              rx="184"
              ry="34"
              fill="#111111"
              stroke="#111111"
              strokeWidth="4.5"
            />

            {/* Teal Dome Emerging Inside Open Head */}
            <path
              d="M210 316 C216 254, 254 220, 298 220 C342 220, 380 254, 386 316 C332 328, 264 328, 210 316 Z"
              fill="#00E6BE"
              stroke="#111111"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />

            {/* Thick Rounded Eyebrows */}
            <rect
              x="184"
              y="366"
              width="78"
              height="24"
              rx="12"
              transform="rotate(-4 223 378)"
              fill="#6C3B2B"
              stroke="#111111"
              strokeWidth="4"
            />
            <rect
              x="332"
              y="366"
              width="78"
              height="24"
              rx="12"
              transform="rotate(4 371 378)"
              fill="#6C3B2B"
              stroke="#111111"
              strokeWidth="4"
            />

            {/* Crossed X Eyes */}
            <g stroke="#111111" strokeWidth="18" strokeLinecap="round">
              <line x1="202" y1="424" x2="252" y2="474" />
              <line x1="252" y1="424" x2="202" y2="474" />
              <line x1="344" y1="424" x2="394" y2="474" />
              <line x1="394" y1="424" x2="344" y2="474" />
            </g>

            {/* Vertical Coral Nose Mark */}
            <line
              x1="298"
              y1="452"
              x2="298"
              y2="486"
              stroke="#FF5C8A"
              strokeWidth="12"
              strokeLinecap="round"
            />

            {/* Shocked Open Oval Mouth with White Top Highlight */}
            <g>
              <rect
                x="270"
                y="518"
                width="56"
                height="40"
                rx="20"
                fill="#111111"
                stroke="#111111"
                strokeWidth="4"
              />
              <path d="M280 532 C284 522, 312 522, 316 532 Z" fill="#FFFFFF" />
            </g>
          </g>
        </svg>
      </div>

      {/* Right Half: Minimal Crisp White 404 Typography & Primary Action */}
      <div className="flex flex-col justify-between bg-white text-[#111111] px-6 py-8 sm:px-12 lg:px-16 min-h-[420px] lg:min-h-screen">
        {/* Top Clean Nav Strip */}
        <nav aria-label="404 Page Navigation" className="w-full flex items-center justify-center">
          <ul className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-sm font-medium text-[#111111]">
            <li>
              <button
                type="button"
                onClick={onGoHome}
                className="min-h-[44px] inline-flex items-center px-1 hover:text-[#F16B0D] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded"
              >
                Home
              </button>
            </li>
            <li>
              <a
                href="/#portfolio"
                onClick={(e) => handleSectionClick(e, '#portfolio')}
                className="min-h-[44px] inline-flex items-center px-1 hover:text-[#F16B0D] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded"
              >
                Work
              </a>
            </li>
            <li>
              <a
                href="/#services"
                onClick={(e) => handleSectionClick(e, '#services')}
                className="min-h-[44px] inline-flex items-center px-1 hover:text-[#F16B0D] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded"
              >
                Services
              </a>
            </li>
            <li>
              <a
                href="/#footer"
                onClick={(e) => handleSectionClick(e, '#footer')}
                className="min-h-[44px] inline-flex items-center px-1 hover:text-[#F16B0D] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded"
              >
                Contact
              </a>
            </li>
          </ul>
        </nav>

        {/* Center Hero Block matching Reference Layout */}
        <main className="my-auto py-12 sm:py-16 flex flex-col items-center text-center">
          <h1 className="text-[clamp(5.25rem,11vw,9.5rem)] font-bold leading-none tracking-tight text-[#111111] tabular-nums select-none">
            404.
          </h1>
          <p className="mt-4 text-lg sm:text-xl font-semibold text-[#111111] tracking-tight">
            Oooooooops!
          </p>
          <p className="mt-3 text-sm text-[#555555] max-w-sm leading-relaxed">
            The page <span className="font-mono text-[#111111] break-all">{pathname}</span> does not
            exist on TekBrandify®.
          </p>

          <div className="mt-9">
            <button
              type="button"
              onClick={onGoHome}
              className="min-w-[200px] min-h-[54px] px-10 py-4 bg-[#191919] hover:bg-[#F16B0D] active:scale-[0.98] text-white text-sm sm:text-base font-semibold tracking-tight transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111111]"
            >
              Go Back
            </button>
          </div>
        </main>

        {/* Quiet Studio Footer Line */}
        <footer className="w-full flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/10 text-xs text-[#666666]">
          <p>TekBrandify® — Lagos, Nigeria</p>
          <a
            href="mailto:support@tekbrandify.com.ng"
            className="hover:text-[#111111] transition-colors"
          >
            support@tekbrandify.com.ng
          </a>
        </footer>
      </div>
    </div>
  );
}

let uid = 0;

const wheel = (cx, id) => `
  <g class="wheel" transform="translate(${cx} 250)">
    <circle r="64" fill="#050506"/>
    <circle r="60" fill="#0b0b0d" stroke="#1d1d22" stroke-width="3"/>
    <g class="rim">
      <circle r="44" fill="url(#rim${id})"/>
      ${Array.from({ length: 10 }, (_, i) =>
        `<path transform="rotate(${i * 36})" d="M-3 -10 L-7 -42 L7 -42 L3 -10Z" fill="#2a2b30" stroke="#55565e" stroke-width=".8"/>`
      ).join('')}
      <circle r="42" fill="none" stroke="#6b6c74" stroke-width="1.2"/>
      <circle r="12" fill="#17171b" stroke="#8a8b93" stroke-width="1.2"/>
      <circle r="4" fill="#d4af6a"/>
    </g>
    <path d="M-38 -46 A60 60 0 0 1 38 -46" fill="none" stroke="#8a2a20" stroke-width="7" stroke-linecap="round" opacity=".85" transform="rotate(200)"/>
  </g>`;

export function carSVG() {
  const id = ++uid;
  return `
<svg viewBox="0 0 1000 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Svart Lexus ES 300h sedan">
  <defs>
    <linearGradient id="body${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a3b42"/>
      <stop offset=".18" stop-color="#16171b"/>
      <stop offset=".5" stop-color="#07070a"/>
      <stop offset=".62" stop-color="#1e1f25"/>
      <stop offset=".72" stop-color="#0a0a0d"/>
      <stop offset="1" stop-color="#020203"/>
    </linearGradient>
    <linearGradient id="glass${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1c2230"/>
      <stop offset=".45" stop-color="#07090e"/>
      <stop offset=".55" stop-color="#2a3142"/>
      <stop offset=".62" stop-color="#07090e"/>
      <stop offset="1" stop-color="#0d1018"/>
    </linearGradient>
    <linearGradient id="sweep${id}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".55"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="rim${id}" cx=".4" cy=".35" r=".8">
      <stop offset="0" stop-color="#6d6e76"/>
      <stop offset=".6" stop-color="#2b2c31"/>
      <stop offset="1" stop-color="#121215"/>
    </radialGradient>
    <radialGradient id="shadow${id}" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#000" stop-opacity=".85"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="clip${id}">
      <path d="M58 236 C46 222 44 200 50 186 C54 172 66 160 88 154 L196 140 C238 118 290 90 340 80 C420 66 520 66 580 74 C632 82 680 104 724 130 L880 148 C918 152 944 162 956 178 C966 192 966 212 958 228 L944 238 L842 238 A73 73 0 0 0 698 238 L302 238 A73 73 0 0 0 158 238 Z"/>
    </clipPath>
  </defs>

  <ellipse cx="505" cy="312" rx="470" ry="18" fill="url(#shadow${id})"/>

  <!-- body -->
  <path d="M58 236 C46 222 44 200 50 186 C54 172 66 160 88 154 L196 140 C238 118 290 90 340 80 C420 66 520 66 580 74 C632 82 680 104 724 130 L880 148 C918 152 944 162 956 178 C966 192 966 212 958 228 L944 238 L842 238 A73 73 0 0 0 698 238 L302 238 A73 73 0 0 0 158 238 Z" fill="url(#body${id})" stroke="#2c2d33" stroke-width="1.2"/>

  <g clip-path="url(#clip${id})">
    <!-- shoulder & character lines -->
    <path d="M70 172 C300 158 650 156 950 176" fill="none" stroke="#5a5b63" stroke-width="1.4" opacity=".7"/>
    <path d="M80 206 C300 196 650 196 940 206" fill="none" stroke="#2f3036" stroke-width="2"/>
    <path d="M160 222 L700 222" stroke="#3a3b42" stroke-width="1"/>
    <!-- door seams -->
    <path d="M470 84 L462 236 M690 118 L684 236 M250 132 L262 236" stroke="#000" stroke-width="2" opacity=".8"/>
    <!-- handles -->
    <rect x="395" y="172" width="44" height="6" rx="3" fill="#2d2e35"/>
    <rect x="605" y="172" width="44" height="6" rx="3" fill="#2d2e35"/>
    <!-- light sweep -->
    <rect class="sweep" x="-260" y="40" width="200" height="220" fill="url(#sweep${id})" transform="skewX(-20)" opacity=".5"/>
  </g>

  <!-- greenhouse -->
  <path d="M214 142 C252 120 296 98 340 90 C420 78 520 78 576 86 C620 94 664 112 704 134 Z" fill="url(#glass${id})" stroke="#9a9ba3" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M466 84 L462 138" stroke="#08080a" stroke-width="9"/>
  <path d="M300 112 L286 140" stroke="#08080a" stroke-width="6"/>
  <path d="M232 138 L700 134" stroke="#b9bac2" stroke-width="1.4" opacity=".8"/>

  <!-- mirror -->
  <path d="M692 134 C700 124 718 122 726 130 L724 142 L700 142 Z" fill="#0b0b0e" stroke="#3a3b42"/>

  <!-- headlight -->
  <path class="headlight" d="M884 156 C912 158 938 164 952 176 L944 182 C924 176 902 170 878 168 Z" fill="#e8eef8"/>
  <path d="M888 172 L940 182" stroke="#fff" stroke-width="2" opacity=".9"/>
  <!-- grille hint -->
  <path d="M954 196 C962 202 962 214 956 224 L940 224 C946 214 946 204 944 196Z" fill="#111" stroke="#55565e"/>
  <!-- DRL glow -->
  <ellipse class="drl" cx="950" cy="178" rx="26" ry="8" fill="#cfe2ff" opacity=".55"/>

  <!-- taillight -->
  <path class="taillight" d="M52 176 C60 164 76 158 104 154 L110 166 C88 168 70 172 56 182 Z" fill="#b3121a"/>
  <path d="M60 174 C76 166 92 162 106 160" stroke="#ff5a5f" stroke-width="2"/>
  <!-- exhaust -->
  <rect x="70" y="228" width="34" height="6" rx="3" fill="#3a3b42"/>

  ${wheel(230, id)}
  ${wheel(770, id)}
</svg>`;
}

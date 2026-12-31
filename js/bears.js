/**
 * ============================================================================
 * BUBU & DUDU INLINE SVG CHARACTERS (Matched to Reference Sticker Style)
 *  - Bubu: White chubby bear/panda with dark-brown ears, bowtie collar, dark-brown feet, pink cheeks
 *  - Dudu: Warm brown chubby bear with dark-brown inner ears, warm peach-pink cheeks
 *  - Shared style: Wide chubby head, wide-set dot eyes, cute "w" mouth with happy pink tongue,
 *    crisp dark-brown (#4A2C23) outlines, and stubby rounded limbs.
 * Poses: waving, sitting, hugging, holding-heart, holding-letter, listening
 * ============================================================================
 */
(function () {
  const OUTLINE = "#4A2C23";

  const PALETTE = {
    bubu: {
      fur: "#FFFFFF",
      ear: "#4A2C23",
      earInner: null,
      cheek: "#FFA6B8",
      foot: "#4A2C23",
      bowtie: true,
    },
    dudu: {
      fur: "#C9936B",
      ear: "#C9936B",
      earInner: "#4A2C23",
      cheek: "#F7B57E",
      foot: "#C9936B",
      bowtie: false,
    },
  };

  function renderFaceDetails(who) {
    const p = PALETTE[who] || PALETTE.bubu;
    return `
      <!-- Cheeks -->
      <ellipse cx="30" cy="64" rx="7.5" ry="6" fill="${p.cheek}" opacity="0.88"/>
      <ellipse cx="90" cy="64" rx="7.5" ry="6" fill="${p.cheek}" opacity="0.88"/>

      <!-- Eyes (wide-set with subtle blink) -->
      <g class="bear-eyes">
        <circle cx="43" cy="58" r="4" fill="${OUTLINE}"/>
        <circle cx="77" cy="58" r="4" fill="${OUTLINE}"/>
      </g>

      <!-- Cute w-mouth with happy pink tongue -->
      <path d="M54 57 Q57 62 60 58 Q63 62 66 57" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M56.5 60 Q60 70 63.5 60 Z" fill="#F27D89" stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round"/>
    `;
  }

  function renderSingleBear(who, pose = "sitting", extraClass = "") {
    const p = PALETTE[who] || PALETTE.bubu;
    const poseClass = `bear-pose-${pose}`;
    const charClass = `bear-${who}`;

    const ears = p.earInner
      ? `<circle cx="30" cy="30" r="11" fill="${p.ear}" stroke="${OUTLINE}" stroke-width="3"/>
         <circle cx="30" cy="30" r="5" fill="${p.earInner}"/>
         <circle cx="90" cy="30" r="11" fill="${p.ear}" stroke="${OUTLINE}" stroke-width="3"/>
         <circle cx="90" cy="30" r="5" fill="${p.earInner}"/>`
      : `<circle cx="30" cy="30" r="11.5" fill="${p.ear}" stroke="${OUTLINE}" stroke-width="3"/>
         <circle cx="90" cy="30" r="11.5" fill="${p.ear}" stroke="${OUTLINE}" stroke-width="3"/>`;

    const bowtie = p.bowtie
      ? `<path d="M35 80 Q60 85 85 80" fill="none" stroke="${OUTLINE}" stroke-width="3.2" stroke-linecap="round"/>
         <path d="M53 81 L60 84 L53 87 Z M67 81 L60 84 L67 87 Z" fill="${OUTLINE}" stroke="${OUTLINE}" stroke-width="1.5" stroke-linejoin="round"/>
         <circle cx="60" cy="84" r="2.6" fill="${OUTLINE}"/>`
      : "";

    const rightArm =
      pose === "waving"
        ? `<g class="bear-arm-wave">
             <path d="M 86 84 Q 108 70 104 54 Q 99 47 91 53 Q 83 61 81 78 Z" fill="${p.fur}" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/>
           </g>`
        : pose === "holding-heart" || pose === "holding-letter"
        ? `<path d="M 84 85 Q 96 93 85 103 Q 75 103 74 92 Z" fill="${p.fur}" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/>`
        : `<path d="M 86 84 Q 100 94 92 103 Q 82 105 79 94 Z" fill="${p.fur}" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/>`;

    const leftArm =
      pose === "holding-heart" || pose === "holding-letter"
        ? `<path d="M 36 85 Q 24 93 35 103 Q 45 103 46 92 Z" fill="${p.fur}" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/>`
        : `<path d="M 34 84 Q 20 94 28 103 Q 38 105 41 94 Z" fill="${p.fur}" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/>`;

    const legs =
      pose === "sitting"
        ? `<ellipse cx="43" cy="116" rx="11" ry="8" fill="${p.foot}" stroke="${OUTLINE}" stroke-width="3"/>
           <ellipse cx="77" cy="116" rx="11" ry="8" fill="${p.foot}" stroke="${OUTLINE}" stroke-width="3"/>`
        : `<ellipse cx="45" cy="117" rx="9.5" ry="7" fill="${p.foot}" stroke="${OUTLINE}" stroke-width="3"/>
           <ellipse cx="75" cy="117" rx="9.5" ry="7" fill="${p.foot}" stroke="${OUTLINE}" stroke-width="3"/>`;

    let prop = "";
    if (pose === "holding-heart") {
      prop = `
        <g class="bear-prop-heart">
          <path d="M60 112 C60 112 43 100 43 90 C43 84 48 80 53 80 C56.5 80 59 82 60 84.5 C61 82 63.5 80 67 80 C72 80 77 84 77 90 C77 100 60 112 60 112 Z"
                fill="#FF6B9D" stroke="${OUTLINE}" stroke-width="2.4"/>
          <path d="M50 87 Q52 84 55 85" stroke="#FFE3EE" stroke-width="2" stroke-linecap="round" fill="none"/>
        </g>`;
    } else if (pose === "holding-letter") {
      prop = `
        <g class="bear-prop-letter">
          <rect x="42" y="85" width="36" height="24" rx="4" fill="#FFF8F0" stroke="${OUTLINE}" stroke-width="2.4"/>
          <path d="M43 86 L60 99 L77 86" fill="none" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M60 101 C60 101 55 97 55 94 C55 92.5 56.5 91.5 58 91.5 C59 91.5 59.7 92.2 60 93 C60.3 92.2 61 91.5 62 91.5 C63.5 91.5 65 92.5 65 94 C65 97 60 101 60 101 Z"
                fill="#FF6B9D"/>
        </g>`;
    } else if (pose === "listening") {
      prop = `
        <g class="bear-headphones">
          <path d="M22 54 C22 18 98 18 98 54" fill="none" stroke="#F4A5C4" stroke-width="5" stroke-linecap="round"/>
          <rect x="15" y="47" width="11" height="20" rx="5" fill="#FF7EA8" stroke="${OUTLINE}" stroke-width="2.4"/>
          <rect x="94" y="47" width="11" height="20" rx="5" fill="#FF7EA8" stroke="${OUTLINE}" stroke-width="2.4"/>
          <text x="104" y="34" font-size="13" fill="#FFD1E3" class="music-note-float">♪</text>
          <text x="8" y="30" font-size="11" fill="#E3D1FF" class="music-note-float-delayed">♫</text>
        </g>`;
    }

    return `
      <svg class="bear-svg ${charClass} ${poseClass} ${extraClass}" viewBox="0 0 120 130" role="img" aria-label="${who} bear ${pose}">
        <ellipse cx="60" cy="123" rx="33" ry="5" fill="rgba(16, 12, 36, 0.28)"/>
        <g class="bear-body-bounce">
          ${legs}
          ${leftArm}
          ${rightArm}
          <!-- Chubby body -->
          <ellipse cx="60" cy="96" rx="28" ry="23" fill="${p.fur}" stroke="${OUTLINE}" stroke-width="3"/>
          ${prop}

          <!-- Wide chubby head -->
          <g class="bear-head">
            ${ears}
            <ellipse cx="60" cy="54" rx="39" ry="31" fill="${p.fur}" stroke="${OUTLINE}" stroke-width="3"/>
            ${renderFaceDetails(who)}
          </g>
          ${bowtie}
        </g>
      </svg>`;
  }

  function renderHuggingDuo(extraClass = "") {
    const b = PALETTE.bubu;
    const d = PALETTE.dudu;
    return `
      <svg class="bear-svg bear-hug-duo ${extraClass}" viewBox="0 0 186 136" role="img" aria-label="Bubu and Dudu hugging">
        <ellipse cx="93" cy="127" rx="60" ry="6" fill="rgba(16, 12, 36, 0.3)"/>

        <path class="hug-heart-pulse" d="M93 26 C93 26 82 17 82 11 C82 7 85.5 4.5 89 4.5 C91 4.5 92.4 5.7 93 7.3 C93.6 5.7 95 4.5 97 4.5 C100.5 4.5 104 7 104 11 C104 17 93 26 93 26 Z"
              fill="#FF6B9D" stroke="#FFE3EE" stroke-width="1.6"/>

        <g class="bear-hug-sway">
          <!-- Dudu (Left, warm brown) -->
          <g transform="translate(4, 10)">
            <ellipse cx="38" cy="112" rx="8.5" ry="6.5" fill="${d.foot}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <ellipse cx="62" cy="112" rx="8.5" ry="6.5" fill="${d.foot}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <path d="M 28 82 Q 16 92 24 100 Q 32 101 35 91 Z" fill="${d.fur}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <ellipse cx="50" cy="94" rx="25" ry="21" fill="${d.fur}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <circle cx="24" cy="32" r="10" fill="${d.ear}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <circle cx="24" cy="32" r="4.5" fill="${d.earInner}"/>
            <circle cx="76" cy="32" r="10" fill="${d.ear}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <circle cx="76" cy="32" r="4.5" fill="${d.earInner}"/>
            <ellipse cx="50" cy="54" rx="35" ry="28" fill="${d.fur}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <ellipse cx="24" cy="63" rx="6.5" ry="5" fill="${d.cheek}" opacity="0.9"/>
            <ellipse cx="76" cy="63" rx="6.5" ry="5" fill="${d.cheek}" opacity="0.9"/>
            <circle cx="35" cy="58" r="3.6" fill="${OUTLINE}"/>
            <circle cx="65" cy="58" r="3.6" fill="${OUTLINE}"/>
            <path d="M44 57 Q47 62 50 58 Q53 62 56 57" fill="none" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M46.8 60 Q50 69 53.2 60 Z" fill="#F27D89" stroke="${OUTLINE}" stroke-width="1.8"/>
          </g>

          <!-- Bubu (Right, white with dark brown ears & bowtie) -->
          <g transform="translate(80, 8)">
            <ellipse cx="38" cy="114" rx="8.5" ry="6.5" fill="${b.foot}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <ellipse cx="62" cy="114" rx="8.5" ry="6.5" fill="${b.foot}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <path d="M 74 84 Q 88 94 80 102 Q 72 103 69 93 Z" fill="${b.fur}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <ellipse cx="50" cy="95" rx="25" ry="21" fill="${b.fur}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <!-- Arm reaching to hold Dudu -->
            <path d="M 28 84 Q 10 86 12 96 Q 15 103 32 97 Z" fill="${b.fur}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <circle cx="24" cy="32" r="10.5" fill="${b.ear}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <circle cx="76" cy="32" r="10.5" fill="${b.ear}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <ellipse cx="50" cy="54" rx="35" ry="28" fill="${b.fur}" stroke="${OUTLINE}" stroke-width="2.8"/>
            <ellipse cx="24" cy="63" rx="6.5" ry="5" fill="${b.cheek}" opacity="0.9"/>
            <ellipse cx="76" cy="63" rx="6.5" ry="5" fill="${b.cheek}" opacity="0.9"/>
            <circle cx="35" cy="58" r="3.6" fill="${OUTLINE}"/>
            <circle cx="65" cy="58" r="3.6" fill="${OUTLINE}"/>
            <path d="M44 57 Q47 62 50 58 Q53 62 56 57" fill="none" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M46.8 60 Q50 69 53.2 60 Z" fill="#F27D89" stroke="${OUTLINE}" stroke-width="1.8"/>
            <path d="M27 78 Q50 83 73 78" fill="none" stroke="${OUTLINE}" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M44 79 L50 82 L44 85 Z M56 79 L50 82 L56 85 Z" fill="${OUTLINE}" stroke="${OUTLINE}" stroke-width="1.2"/>
          </g>
        </g>
      </svg>`;
  }

  window.createBearSVG = function (who, pose = "sitting", extraClass = "") {
    if (who === "hug" || pose === "hugging") {
      return renderHuggingDuo(extraClass);
    }
    return renderSingleBear(who, pose, extraClass);
  };

  window.hydrateBearContainers = function (root = document) {
    const nodes = root.querySelectorAll("[data-bear]");
    nodes.forEach((el) => {
      const who = el.getAttribute("data-bear");
      const pose = el.getAttribute("data-pose") || "sitting";
      const extraClass = el.getAttribute("data-bear-class") || "";
      el.innerHTML = window.createBearSVG(who, pose, extraClass);
    });
  };
})();

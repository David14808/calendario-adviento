// js/app.js
document.addEventListener("DOMContentLoaded", () => {
    const gridContainer = document.getElementById("calendar-grid");
    const modal = document.getElementById("day-modal");
    const modalBody = document.getElementById("modal-body");
    const closeModalBtn = document.getElementById("close-modal");
    const toast = document.getElementById("toast-notification");
    const devToggleBtn = document.getElementById("dev-mode-toggle");

    const urlParams = new URLSearchParams(window.location.search);
    const isPreviewParam = urlParams.get("preview") === "true";

    function readStorageArray(key) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key));
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    let openedDays = readStorageArray("adviento_opened_days");
    let devMode = Boolean(
        isPreviewParam ||
        (typeof CALENDAR_CONFIG !== "undefined" && CALENDAR_CONFIG.unlockAllForTesting)
    );

    if (devToggleBtn) {
        devToggleBtn.textContent = devMode ? "Modo Prueba: ON (Todo abierto)" : "Modo Prueba: OFF";
    }

    function getMaxUnlockedDay() {
        if (devMode || (typeof CALENDAR_CONFIG !== "undefined" && CALENDAR_CONFIG.unlockAllForTesting)) {
            return 31;
        }

        const now = new Date();
        const currentMonth = now.getMonth(); // 11 = Diciembre
        const currentDate = now.getDate();
        const targetMonth = typeof CALENDAR_CONFIG !== "undefined" ? CALENDAR_CONFIG.targetMonth : 11;

        if (currentMonth === targetMonth) {
            return currentDate;
        }
        if (currentMonth > targetMonth) {
            return 31;
        }
        return 0;
    }

    function playChime(type = "open") {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            if (type === "open") {
                osc.type = "sine";
                osc.frequency.setValueAtTime(523.25, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.18);
                gain.gain.setValueAtTime(0.08, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
                osc.start();
                osc.stop(ctx.currentTime + 0.4);
            } else {
                osc.type = "triangle";
                osc.frequency.setValueAtTime(180, ctx.currentTime);
                gain.gain.setValueAtTime(0.06, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
                osc.start();
                osc.stop(ctx.currentTime + 0.15);
            }
        } catch (e) {}
    }

    let toastTimeout;
    let activeModalCleanup = null;

    function showToast(text) {
        if (!toast) return;
        toast.textContent = text;
        toast.classList.add("show");
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);
    }

    function renderCalendar() {
        if (!gridContainer) return;
        if (typeof DAYS_DATA === "undefined") {
            gridContainer.innerHTML = `<p class="subtitle">No se pudo cargar el contenido del calendario (revisa js/data.js).</p>`;
            return;
        }
        gridContainer.innerHTML = "";
        const maxDay = getMaxUnlockedDay();

        DAYS_DATA.forEach((item) => {
            const isUnlocked = item.day <= maxDay;
            const isOpened = openedDays.includes(item.day);
            const isFeatured = item.featured ? "featured" : "";

            const card = document.createElement("button");
            card.className = `day-card ${isUnlocked ? "unlocked" : "locked"} ${isOpened ? "opened" : ""} ${isFeatured}`;
            card.setAttribute("data-day", item.day);

            card.innerHTML = `
                <div class="card-top">
                    <span class="day-number">${item.day < 10 ? "0" + item.day : item.day}</span>
                    ${item.featured ? '<span class="featured-star">✦</span>' : ""}
                </div>
                <div class="card-bottom">
                    <span class="day-status">
                        ${!isUnlocked ? "Bloqueado" : isOpened ? "Abierto" : "Abrir"}
                    </span>
                </div>
            `;

            card.addEventListener("click", () => handleDayClick(item, isUnlocked));
            gridContainer.appendChild(card);
        });
    }

    function handleDayClick(item, isUnlocked) {
        if (!isUnlocked) {
            playChime("locked");
            const card = document.querySelector(`.day-card[data-day="${item.day}"]`);
            if (card) {
                card.classList.add("shake");
                setTimeout(() => card.classList.remove("shake"), 400);
            }
            showToast(`Paciencia... Se abre el ${item.dateLabel.replace(" ★", "")}.`);
            return;
        }

        playChime("open");

        if (!openedDays.includes(item.day)) {
            openedDays.push(item.day);
            localStorage.setItem("adviento_opened_days", JSON.stringify(openedDays));
            renderCalendar();
        }

        openModal(item);
    }

    function openModal(item) {
        if (!item || !modal || !modalBody) return;

        if (typeof activeModalCleanup === "function") {
            activeModalCleanup();
            activeModalCleanup = null;
        }

        let mediaHTML = "";
        const useCalligraphy = Boolean(item.calligraphy || item.type === "letter");
        const calligraphyClass = useCalligraphy ? "carta-caligrafia" : "";

        if (item.type === "photo") {
            mediaHTML = `
                <div class="media-wrapper">
                    <img src="${item.mediaUrl}" alt="${item.title}" onerror="this.src='https://placehold.co/600x400/181312/e8c37e?text=D%C3%ADa+${item.day}'">
                </div>
            `;
        } else if (item.type === "video") {
            mediaHTML = `
                <div class="media-wrapper">
                    <video controls playsinline autoplay>
                        <source src="${item.mediaUrl}" type="video/mp4">
                        Tu navegador no soporta videos.
                    </video>
                </div>
            `;
        } else if (item.type === "audio") {
            mediaHTML = `
                <div class="audio-box">
                    <div class="audio-wave-label">Audio • Reproducir</div>
                    <audio controls autoplay src="${item.mediaUrl}">
                        Tu navegador no soporta audio.
                    </audio>
                </div>
            `;
        } else if (item.type === "coupon") {
            mediaHTML = `
                <div class="coupon-box">
                    <span class="coupon-tag">DETALLE ESPECIAL</span>
                    <p class="coupon-detail">${item.couponDetail}</p>
                    <button class="coupon-code-btn" data-code="${item.couponCode}" title="Clic para copiar">
                        <span>${item.couponCode}</span>
                        <small>Copiar código</small>
                    </button>
                </div>
            `;
        } else if (item.type === "link") {
            mediaHTML = `
                <div class="link-box">
                    <a href="${item.linkUrl}" target="_blank" rel="noopener noreferrer" class="rose-btn">
                        ${item.linkText} ↗
                    </a>
                </div>
            `;
        } else if (item.type === "note" || item.type === "letter") {
            const rawText = item.noteBody || item.message || "";
            const formattedNote = rawText.replace(/\n/g, "<br>");
            mediaHTML = `
                <div class="note-paper ${calligraphyClass}">
                    <p class="${calligraphyClass}">${formattedNote}</p>
                </div>
            `;
        } else if (item.type === "postcard") {
            const rawText = item.noteBody || item.message || "";
            const formattedPostcard = rawText.replace(/\n/g, "<br>");
            mediaHTML = `
                <div class="postcard-note">
                    <div class="postcard-top">
                        <span class="postcard-from">${item.postcardFrom || "Para ti"}</span>
                        <span class="postcard-stamp">${item.postcardStamp || "23 · DIC"}</span>
                    </div>
                    <div class="postcard-body ${calligraphyClass}">
                        <p class="${calligraphyClass}">${formattedPostcard}</p>
                    </div>
                </div>
            `;
        } else if (item.type === "invite") {
            const rawText = item.noteBody || item.message || "";
            const formattedInvite = rawText.replace(/\n/g, "<br>");
            mediaHTML = `
                <div class="invite-card">
                    <span class="invite-badge">${item.inviteBadge || "INVITACIÓN ESPECIAL"}</span>
                    <div class="invite-movie">${item.inviteMovie || "Función Especial"}</div>
                    <p class="invite-text ${calligraphyClass}">${formattedInvite}</p>
                    <div class="invite-meta">
                        <span>📅 ${item.dateLabel}</span>
                        <span>🍿 ${item.invitePlan || "Plan en el cine"}</span>
                    </div>
                </div>
            `;
        } else if (item.type === "sunflowers") {
            mediaHTML = `
                <div class="sunflower-stage">
                    <div class="sparkle s1">✦</div>
                    <div class="sparkle s2">✦</div>
                    <div class="sparkle s3">✧</div>
                    <div class="sparkle s4">✦</div>
                    <div class="sparkle s5">✧</div>

                    <svg class="bouquet-svg" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg">
                        <polygon points="180,310 75,110 180,65 285,110" fill="#c89d6c" opacity="0.9"/>
                        <polygon points="180,310 95,125 180,82 265,125" fill="#dfb686"/>

                        <g class="stems">
                            <path d="M180 280 Q150 200 125 145" stroke="#4a7c44" stroke-width="6" fill="none" stroke-linecap="round"/>
                            <path d="M180 280 Q180 190 180 120" stroke="#568c4f" stroke-width="7" fill="none" stroke-linecap="round"/>
                            <path d="M180 280 Q210 200 235 145" stroke="#4a7c44" stroke-width="6" fill="none" stroke-linecap="round"/>
                            <path d="M180 280 Q165 220 152 185" stroke="#3d6938" stroke-width="6" fill="none" stroke-linecap="round"/>
                            <path d="M180 280 Q195 220 208 185" stroke="#3d6938" stroke-width="6" fill="none" stroke-linecap="round"/>

                            <ellipse cx="135" cy="200" rx="22" ry="10" transform="rotate(-32 135 200)" fill="#5c9454"/>
                            <ellipse cx="225" cy="200" rx="22" ry="10" transform="rotate(32 225 200)" fill="#5c9454"/>
                            <ellipse cx="148" cy="160" rx="18" ry="8" transform="rotate(-25 148 160)" fill="#6ba662"/>
                            <ellipse cx="212" cy="160" rx="18" ry="8" transform="rotate(25 212 160)" fill="#6ba662"/>
                        </g>

                        <g class="flower f1" transform="translate(122, 142)">
                            <g class="petals">
                                <ellipse rx="9" ry="26" fill="#f6b93b" transform="rotate(0)"/>
                                <ellipse rx="9" ry="26" fill="#fad390" transform="rotate(30)"/>
                                <ellipse rx="9" ry="26" fill="#f6b93b" transform="rotate(60)"/>
                                <ellipse rx="9" ry="26" fill="#fad390" transform="rotate(90)"/>
                                <ellipse rx="9" ry="26" fill="#f6b93b" transform="rotate(120)"/>
                                <ellipse rx="9" ry="26" fill="#fad390" transform="rotate(150)"/>
                            </g>
                            <circle r="13" fill="#4a2c18"/>
                            <circle r="9" fill="#2e190c"/>
                            <circle cx="-3" cy="-3" r="2" fill="#e6b963" opacity="0.6"/>
                        </g>

                        <g class="flower f2" transform="translate(238, 142)">
                            <g class="petals">
                                <ellipse rx="9" ry="26" fill="#f6b93b" transform="rotate(15)"/>
                                <ellipse rx="9" ry="26" fill="#fad390" transform="rotate(45)"/>
                                <ellipse rx="9" ry="26" fill="#f6b93b" transform="rotate(75)"/>
                                <ellipse rx="9" ry="26" fill="#fad390" transform="rotate(105)"/>
                                <ellipse rx="9" ry="26" fill="#f6b93b" transform="rotate(135)"/>
                                <ellipse rx="9" ry="26" fill="#fad390" transform="rotate(165)"/>
                            </g>
                            <circle r="13" fill="#4a2c18"/>
                            <circle r="9" fill="#2e190c"/>
                            <circle cx="-3" cy="-3" r="2" fill="#e6b963" opacity="0.6"/>
                        </g>

                        <g class="flower f3" transform="translate(180, 114)">
                            <g class="petals">
                                <ellipse rx="10" ry="30" fill="#f8c246" transform="rotate(0)"/>
                                <ellipse rx="10" ry="30" fill="#ffe082" transform="rotate(30)"/>
                                <ellipse rx="10" ry="30" fill="#f8c246" transform="rotate(60)"/>
                                <ellipse rx="10" ry="30" fill="#ffe082" transform="rotate(90)"/>
                                <ellipse rx="10" ry="30" fill="#f8c246" transform="rotate(120)"/>
                                <ellipse rx="10" ry="30" fill="#ffe082" transform="rotate(150)"/>
                            </g>
                            <circle r="15" fill="#4a2c18"/>
                            <circle r="10" fill="#2e190c"/>
                            <circle cx="-4" cy="-4" r="2.5" fill="#e6b963" opacity="0.6"/>
                        </g>

                        <g class="flower f4" transform="translate(148, 184)">
                            <g class="petals">
                                <ellipse rx="9" ry="27" fill="#f6b93b" transform="rotate(10)"/>
                                <ellipse rx="9" ry="27" fill="#ffe082" transform="rotate(40)"/>
                                <ellipse rx="9" ry="27" fill="#f6b93b" transform="rotate(70)"/>
                                <ellipse rx="9" ry="27" fill="#ffe082" transform="rotate(100)"/>
                                <ellipse rx="9" ry="27" fill="#f6b93b" transform="rotate(130)"/>
                                <ellipse rx="9" ry="27" fill="#ffe082" transform="rotate(160)"/>
                            </g>
                            <circle r="14" fill="#4a2c18"/>
                            <circle r="9.5" fill="#2e190c"/>
                        </g>

                        <g class="flower f5" transform="translate(212, 184)">
                            <g class="petals">
                                <ellipse rx="9" ry="27" fill="#f6b93b" transform="rotate(20)"/>
                                <ellipse rx="9" ry="27" fill="#ffe082" transform="rotate(50)"/>
                                <ellipse rx="9" ry="27" fill="#f6b93b" transform="rotate(80)"/>
                                <ellipse rx="9" ry="27" fill="#ffe082" transform="rotate(110)"/>
                                <ellipse rx="9" ry="27" fill="#f6b93b" transform="rotate(140)"/>
                                <ellipse rx="9" ry="27" fill="#ffe082" transform="rotate(170)"/>
                            </g>
                            <circle r="14" fill="#4a2c18"/>
                            <circle r="9.5" fill="#2e190c"/>
                        </g>

                        <polygon points="180,320 105,195 180,225" fill="#d4aa78"/>
                        <polygon points="180,320 255,195 180,225" fill="#c29563"/>

                        <path d="M180 255 C150 238, 138 265, 180 262 C222 265, 210 238, 180 255 Z" fill="#e6b963"/>
                        <path d="M176 260 L156 296 L167 293 L180 264 Z" fill="#be892d"/>
                        <path d="M184 260 L204 296 L193 293 L180 264 Z" fill="#be892d"/>
                        <circle cx="180" cy="259" r="6" fill="#ffe3a3"/>

                        <g class="gift-tag" transform="translate(215, 266) rotate(12)">
                            <line x1="-28" y1="-6" x2="0" y2="8" stroke="#ffe3a3" stroke-width="1.5"/>
                            <rect x="0" y="0" width="64" height="24" rx="5" fill="#fbf6f4" stroke="#e6b963" stroke-width="1.5"/>
                            <circle cx="7" cy="12" r="2.2" fill="#be892d"/>
                            <text x="36" y="16" text-anchor="middle" font-family="'Cormorant Garamond', serif" font-size="13" font-weight="700" fill="#272038">Para ti ✦</text>
                        </g>
                    </svg>
                </div>
            `;
        } else if (item.type === "draw") {
            mediaHTML = `
                <div class="draw-stage">
                    <div class="draw-toolbar">
                        <div class="color-swatches">
                            <button type="button" class="swatch active" data-color="#ffe3a3" style="background:#ffe3a3;" title="Dorado"></button>
                            <button type="button" class="swatch" data-color="#fbf6f4" style="background:#fbf6f4;" title="Blanco"></button>
                            <button type="button" class="swatch" data-color="#ecc4bc" style="background:#ecc4bc;" title="Rosa"></button>
                            <button type="button" class="swatch" data-color="#e05a6d" style="background:#e05a6d;" title="Rojo"></button>
                            <button type="button" class="swatch" data-color="#6ba662" style="background:#6ba662;" title="Verde"></button>
                            <button type="button" class="swatch" data-color="#7ec8e3" style="background:#7ec8e3;" title="Azul"></button>
                        </div>
                        <label class="brush-control">
                            <span>Pincel</span>
                            <input type="range" id="brush-size" min="2" max="18" value="5">
                        </label>
                    </div>
                    <canvas id="draw-canvas" width="480" height="300"></canvas>
                    <div class="draw-actions">
                        <button type="button" class="draw-btn" id="clear-canvas-btn">Borrar</button>
                        <button type="button" class="rose-btn draw-save-btn" id="save-canvas-btn">Guardar dibujo ↓</button>
                    </div>
                </div>
            `;
        } else if (item.type === "constellation") {
            const stars = Array.isArray(item.stars) && item.stars.length ? item.stars : [];
            const coords = [
                { x: 14, y: 74 },
                { x: 31, y: 44 },
                { x: 52, y: 58 },
                { x: 72, y: 30 },
                { x: 88, y: 52 }
            ];
            const pointsAttr = stars
                .map((_, i) => {
                    const p = coords[i % coords.length];
                    return `${p.x * 4},${p.y * 2.2}`;
                })
                .join(" ");

            const starButtonsHTML = stars
                .map((s, idx) => {
                    const p = coords[idx % coords.length];
                    return `
                        <button
                            type="button"
                            class="constellation-star"
                            data-star-index="${idx}"
                            style="left:${p.x}%; top:${p.y}%;"
                            aria-label="Estrella ${idx + 1} (${s.label || ""})"
                        >
                            <span class="star-dot">✦</span>
                            <span class="star-time">${s.label || ""}</span>
                        </button>
                    `;
                })
                .join("");

            const finalText = (item.noteBody || item.message || "").replace(/\n/g, "<br>");

            mediaHTML = `
                <div class="constellation-stage" id="constellation-stage">
                    <div class="constellation-header">
                        <span class="constellation-progress" id="constellation-progress">0 / ${stars.length} encendidas</span>
                        ${devMode ? '<span class="constellation-dev-tag">Modo prueba: horas omitidas</span>' : ""}
                    </div>
                    <div class="constellation-sky">
                        <svg class="constellation-lines" viewBox="0 0 400 220" preserveAspectRatio="none">
                            <polyline points="${pointsAttr}" fill="none" stroke="rgba(255, 227, 163, 0.35)" stroke-width="2" stroke-dasharray="5 5" />
                        </svg>
                        ${starButtonsHTML}
                    </div>
                    <div class="constellation-readout" id="constellation-readout">
                        Toca una estrella disponible para encenderla.
                    </div>
                    <div class="constellation-final" id="constellation-final" hidden>
                        <h3 class="eve-wish-title">${item.finalTitle || "Deseo de medianoche"}</h3>
                        <div class="constellation-final-body ${calligraphyClass}">
                            <p class="${calligraphyClass}">${finalText}</p>
                        </div>
                        <button type="button" class="rose-btn" id="copy-constellation-btn">Copiar deseo</button>
                    </div>
                </div>
            `;
        } else if (item.type === "starhunt") {
            const goal = Number(item.gameGoal) || 10;
            const duration = Number(item.gameDuration) || 25;
            const finalText = (item.noteBody || item.message || "").replace(/\n/g, "<br>");

            mediaHTML = `
                <div class="starhunt-stage" id="starhunt-stage">
                    <div class="starhunt-hud">
                        <span id="starhunt-score">Luces: 0 / ${goal}</span>
                        <span id="starhunt-timer">${duration}s</span>
                    </div>
                    <div class="starhunt-sky" id="starhunt-sky">
                        <div class="starhunt-overlay" id="starhunt-overlay">
                            <p class="starhunt-prompt">Toca ${goal} luces doradas antes de que termine el tiempo.</p>
                            <button type="button" class="rose-btn" id="start-starhunt-btn">Empezar caza</button>
                        </div>
                    </div>
                    <div class="starhunt-caption" id="starhunt-caption">
                        Cada luz guarda un pequeño recuerdo del año.
                    </div>
                    <div class="constellation-final" id="starhunt-final" hidden>
                        <h3 class="eve-wish-title">${item.finalTitle || "Premio del Día 29"}</h3>
                        <div class="constellation-final-body ${calligraphyClass}">
                            <p class="${calligraphyClass}">${finalText}</p>
                        </div>
                        <div class="starhunt-actions">
                            <button type="button" class="rose-btn" id="copy-starhunt-btn">Copiar nota</button>
                            <button type="button" class="draw-btn" id="replay-starhunt-btn">Jugar de nuevo</button>
                        </div>
                    </div>
                </div>
            `;
        } else if (item.type === "vault") {
            const digits = String(item.vaultCode || "1234").padStart(4, "0").slice(0, 4).split("");
            const hints = Array.isArray(item.vaultHints) && item.vaultHints.length
                ? item.vaultHints
                : [
                    "Pista 1: primer número de su clave",
                    "Pista 2: segundo número de su clave",
                    "Pista 3: tercer número de su clave",
                    "Pista 4: cuarto número de su clave"
                ];
            const finalText = (item.noteBody || item.message || "").replace(/\n/g, "<br>");

            const wheelsHTML = digits.map((_, idx) => `
                <div class="vault-wheel">
                    <button type="button" class="vault-step" data-dir="1" data-index="${idx}" aria-label="Subir dígito ${idx + 1}">▲</button>
                    <div class="vault-digit" id="vault-digit-${idx}">0</div>
                    <button type="button" class="vault-step" data-dir="-1" data-index="${idx}" aria-label="Bajar dígito ${idx + 1}">▼</button>
                </div>
            `).join("");

            const hintsHTML = hints.map((h, idx) => `<li><strong>#${idx + 1}:</strong> ${h}</li>`).join("");

            mediaHTML = `
                <div class="vault-stage" id="vault-stage">
                    <div class="vault-status" id="vault-status">🔒 Introduce la clave de 4 dígitos</div>
                    <div class="vault-wheels">${wheelsHTML}</div>
                    <ul class="vault-hints">${hintsHTML}</ul>
                    <div class="vault-actions">
                        <button type="button" class="rose-btn" id="unlock-vault-btn">Abrir caja fuerte</button>
                    </div>
                    <div class="vault-reward" id="vault-reward" hidden>
                        <div class="coupon-box">
                            <span class="coupon-tag">CAJA ABIERTA • COMODÍN DE ENERO</span>
                            <p class="coupon-detail">${item.couponDetail || ""}</p>
                            <button type="button" class="coupon-code-btn" data-code="${item.couponCode || "ENERO-30"}" title="Clic para copiar">
                                <span>${item.couponCode || "ENERO-30"}</span>
                                <small>Copiar código</small>
                            </button>
                        </div>
                        <div class="constellation-final-body ${calligraphyClass}" style="margin-top: 1rem;">
                            <p class="${calligraphyClass}">${finalText}</p>
                        </div>
                    </div>
                </div>
            `;
        }

        const showFooterMessage =
            item.message &&
            item.type !== "letter" &&
            item.type !== "invite" &&
            item.type !== "postcard" &&
            item.type !== "constellation" &&
            item.type !== "starhunt" &&
            item.type !== "vault" &&
            !(item.type === "note" && item.noteBody);

        const footerMessageHTML = showFooterMessage
            ? `<p class="modal-message ${calligraphyClass}">${item.message.replace(/\n/g, "<br>")}</p>`
            : "";

        modalBody.innerHTML = `
            <div class="modal-header-info">
                <span class="modal-date">${item.dateLabel}</span>
                <h2 class="modal-title">${item.title}</h2>
            </div>
            ${mediaHTML}
            ${footerMessageHTML}
        `;

        if (item.type === "constellation") {
            const stars = Array.isArray(item.stars) ? item.stars : [];
            const storageKey = `adviento_constellation_day_${item.day}`;
            let litIndices = readStorageArray(storageKey);

            const starEls = modalBody.querySelectorAll(".constellation-star");
            const progressEl = modalBody.querySelector("#constellation-progress");
            const readoutEl = modalBody.querySelector("#constellation-readout");
            const finalEl = modalBody.querySelector("#constellation-final");
            const copyBtn = modalBody.querySelector("#copy-constellation-btn");

            function isStarUnlocked(star) {
                if (devMode) return true;
                if (!star || !star.unlockAt) return true;
                return Date.now() >= new Date(star.unlockAt).getTime();
            }

            function syncConstellationUI() {
                let unlockedCount = 0;

                starEls.forEach((btn) => {
                    const idx = Number(btn.dataset.starIndex);
                    const star = stars[idx];
                    const unlocked = isStarUnlocked(star);
                    const isLit = litIndices.includes(idx);

                    if (unlocked) unlockedCount++;
                    btn.classList.toggle("unlocked", unlocked);
                    btn.classList.toggle("locked", !unlocked);
                    btn.classList.toggle("lit", isLit);
                });

                if (progressEl) {
                    progressEl.textContent = `${litIndices.length} / ${stars.length} encendidas (${unlockedCount} disponibles)`;
                }

                if (finalEl && stars.length > 0 && litIndices.length >= stars.length) {
                    finalEl.hidden = false;
                    finalEl.classList.add("revealed");
                }
            }

            starEls.forEach((btn) => {
                btn.addEventListener("click", () => {
                    const idx = Number(btn.dataset.starIndex);
                    const star = stars[idx];
                    if (!star) return;

                    if (!isStarUnlocked(star)) {
                        playChime("locked");
                        btn.classList.add("shake");
                        setTimeout(() => btn.classList.remove("shake"), 400);
                        const msg = `Aún no llega la hora: esta estrella se abre a las ${star.label}.`;
                        if (readoutEl) readoutEl.textContent = msg;
                        showToast(msg);
                        return;
                    }

                    playChime("open");
                    if (!litIndices.includes(idx)) {
                        litIndices.push(idx);
                        localStorage.setItem(storageKey, JSON.stringify(litIndices));
                    }

                    if (readoutEl) {
                        readoutEl.textContent = `✦ ${star.label}: ${star.text}`;
                    }
                    syncConstellationUI();
                });
            });

            if (copyBtn) {
                copyBtn.addEventListener("click", () => {
                    const text = (item.noteBody || item.message || "").trim();
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(text).catch(() => {});
                    }
                    showToast("Deseo de medianoche copiado");
                });
            }

            syncConstellationUI();
        }

        if (item.type === "starhunt") {
            const goal = Number(item.gameGoal) || 10;
            const duration = Number(item.gameDuration) || 25;
            const phrases = Array.isArray(item.gamePhrases) && item.gamePhrases.length
                ? item.gamePhrases
                : ["✦ Luz atrapada."];

            const skyEl = modalBody.querySelector("#starhunt-sky");
            const overlayEl = modalBody.querySelector("#starhunt-overlay");
            const startBtn = modalBody.querySelector("#start-starhunt-btn");
            const scoreEl = modalBody.querySelector("#starhunt-score");
            const timerEl = modalBody.querySelector("#starhunt-timer");
            const captionEl = modalBody.querySelector("#starhunt-caption");
            const finalEl = modalBody.querySelector("#starhunt-final");
            const copyBtn = modalBody.querySelector("#copy-starhunt-btn");
            const replayBtn = modalBody.querySelector("#replay-starhunt-btn");

            let score = 0;
            let timeLeft = duration;
            let finished = false;
            let spawnInterval = null;
            let countdownInterval = null;
            const starTimers = new Set();

            function setOverlayVisible(visible) {
                if (!overlayEl) return;
                overlayEl.hidden = !visible;
                overlayEl.style.display = visible ? "flex" : "none";
            }

            function clearGameTimers() {
                clearInterval(spawnInterval);
                clearInterval(countdownInterval);
                spawnInterval = null;
                countdownInterval = null;
                starTimers.forEach((id) => clearTimeout(id));
                starTimers.clear();
            }

            activeModalCleanup = clearGameTimers;

            function clearStars() {
                if (!skyEl) return;
                skyEl.querySelectorAll(".hunt-star").forEach((el) => el.remove());
            }

            function finishGame(won) {
                if (finished) return;
                finished = true;
                clearGameTimers();
                clearStars();

                if (won) {
                    playChime("open");
                    setOverlayVisible(false);
                    if (captionEl) captionEl.textContent = "¡Meta cumplida! Se encendió la nota del Día 29.";
                    if (finalEl) {
                        finalEl.hidden = false;
                        finalEl.classList.add("revealed");
                    }
                } else {
                    playChime("locked");
                    const faltan = Math.max(0, goal - score);
                    if (captionEl) captionEl.textContent = `Se acabó el tiempo (${score}/${goal}). Toca Reintentar.`;
                    if (overlayEl) {
                        overlayEl.innerHTML = `
                            <p class="starhunt-prompt">Te faltaron ${faltan} ${faltan === 1 ? "luz" : "luces"}.</p>
                            <button type="button" class="rose-btn" id="retry-starhunt-btn">Reintentar</button>
                        `;
                        setOverlayVisible(true);
                        const retryBtn = overlayEl.querySelector("#retry-starhunt-btn");
                        if (retryBtn) {
                            retryBtn.addEventListener("click", (e) => {
                                e.stopPropagation();
                                startGame();
                            });
                        }
                    }
                }
            }

            function spawnStar() {
                if (!skyEl || finished) return;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "hunt-star";
                btn.textContent = Math.random() > 0.35 ? "✦" : "✧";
                btn.style.left = `${12 + Math.random() * 76}%`;
                btn.style.top = `${16 + Math.random() * 68}%`;
                btn.style.zIndex = "1";

                const lifetime = setTimeout(() => {
                    starTimers.delete(lifetime);
                    btn.remove();
                }, 2400);
                starTimers.add(lifetime);

                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (finished) return;
                    clearTimeout(lifetime);
                    starTimers.delete(lifetime);
                    btn.classList.add("caught");
                    score += 1;
                    playChime("open");

                    if (scoreEl) scoreEl.textContent = `Luces: ${score} / ${goal}`;
                    if (captionEl) {
                        const phrase = phrases[(score - 1) % phrases.length];
                        captionEl.textContent = `✦ ${phrase}`;
                    }

                    const removeTimer = setTimeout(() => {
                        starTimers.delete(removeTimer);
                        btn.remove();
                    }, 180);
                    starTimers.add(removeTimer);

                    if (score >= goal) {
                        finishGame(true);
                    }
                });

                skyEl.appendChild(btn);
            }

            function startGame() {
                clearGameTimers();
                clearStars();
                score = 0;
                timeLeft = duration;
                finished = false;

                if (finalEl) {
                    finalEl.hidden = true;
                    finalEl.classList.remove("revealed");
                }
                setOverlayVisible(false);
                if (scoreEl) scoreEl.textContent = `Luces: 0 / ${goal}`;
                if (timerEl) timerEl.textContent = `${timeLeft}s`;
                if (captionEl) captionEl.textContent = "¡Atrapando luces!";

                spawnStar();
                spawnInterval = setInterval(spawnStar, 520);

                countdownInterval = setInterval(() => {
                    timeLeft -= 1;
                    if (timerEl) timerEl.textContent = `${Math.max(0, timeLeft)}s`;
                    if (timeLeft <= 0) {
                        finishGame(score >= goal);
                    }
                }, 1000);
            }

            if (startBtn) {
                startBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    startGame();
                });
            }
            if (replayBtn) {
                replayBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    startGame();
                });
            }
            if (copyBtn) {
                copyBtn.addEventListener("click", () => {
                    const text = (item.noteBody || item.message || "").trim();
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(text).catch(() => {});
                    }
                    showToast("Nota del Día 29 copiada");
                });
            }
        }

        if (item.type === "vault") {
            const secret = String(item.vaultCode || "1234").padStart(4, "0").slice(0, 4);
            const storageKey = `adviento_vault_unlocked_day_${item.day}`;
            const stageEl = modalBody.querySelector("#vault-stage");
            const statusEl = modalBody.querySelector("#vault-status");
            const rewardEl = modalBody.querySelector("#vault-reward");
            const unlockBtn = modalBody.querySelector("#unlock-vault-btn");
            const stepBtns = modalBody.querySelectorAll(".vault-step");
            const digitEls = [0, 1, 2, 3].map((i) => modalBody.querySelector(`#vault-digit-${i}`));

            let current = [0, 0, 0, 0];

            function syncDigits() {
                digitEls.forEach((el, i) => {
                    if (el) el.textContent = String(current[i]);
                });
            }

            function revealVault() {
                if (stageEl) stageEl.classList.add("unlocked");
                if (statusEl) statusEl.textContent = "🔓 ¡Caja fuerte abierta!";
                if (unlockBtn) unlockBtn.hidden = true;
                stepBtns.forEach((b) => { b.disabled = true; });
                if (rewardEl) {
                    rewardEl.hidden = false;
                    rewardEl.classList.add("revealed");
                }
            }

            if (localStorage.getItem(storageKey) === "true") {
                current = secret.split("").map(Number);
                syncDigits();
                revealVault();
            }

            stepBtns.forEach((btn) => {
                btn.addEventListener("click", () => {
                    const idx = Number(btn.dataset.index);
                    const dir = Number(btn.dataset.dir);
                    current[idx] = (current[idx] + dir + 10) % 10;
                    playChime("locked");
                    syncDigits();
                });
            });

            if (unlockBtn) {
                unlockBtn.addEventListener("click", () => {
                    const attempt = current.join("");
                    if (attempt === secret) {
                        playChime("open");
                        localStorage.setItem(storageKey, "true");
                        revealVault();
                        showToast("¡Clave correcta! Comodín desbloqueado");
                    } else {
                        playChime("locked");
                        if (stageEl) {
                            stageEl.classList.add("shake");
                            setTimeout(() => stageEl.classList.remove("shake"), 400);
                        }
                        if (statusEl) statusEl.textContent = "🔒 Clave incorrecta, revisa las pistas e inténtalo de nuevo.";
                        showToast("Esa combinación no abre la caja");
                    }
                });
            }
        }

        const canvas = modalBody.querySelector("#draw-canvas");
        if (canvas && item.type === "draw") {
            const ctx = canvas.getContext("2d");
            const swatches = modalBody.querySelectorAll(".swatch");
            const brushInput = modalBody.querySelector("#brush-size");
            const clearBtn = modalBody.querySelector("#clear-canvas-btn");
            const saveBtn = modalBody.querySelector("#save-canvas-btn");

            let drawing = false;
            let currentColor = "#ffe3a3";
            let currentSize = brushInput ? Number(brushInput.value) : 5;

            ctx.fillStyle = "#161321";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            function getPos(e) {
                const rect = canvas.getBoundingClientRect();
                const scaleX = canvas.width / rect.width;
                const scaleY = canvas.height / rect.height;
                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                const clientY = e.touches ? e.touches[0].clientY : e.clientY;
                return {
                    x: (clientX - rect.left) * scaleX,
                    y: (clientY - rect.top) * scaleY
                };
            }

            function startDraw(e) {
                drawing = true;
                const pos = getPos(e);
                ctx.beginPath();
                ctx.moveTo(pos.x, pos.y);
                e.preventDefault();
            }

            function moveDraw(e) {
                if (!drawing) return;
                const pos = getPos(e);
                ctx.strokeStyle = currentColor;
                ctx.lineWidth = currentSize;
                ctx.lineTo(pos.x, pos.y);
                ctx.stroke();
                e.preventDefault();
            }

            function endDraw() {
                drawing = false;
            }

            const handleWindowMouseUp = () => endDraw();

            canvas.addEventListener("mousedown", startDraw);
            canvas.addEventListener("mousemove", moveDraw);
            window.addEventListener("mouseup", handleWindowMouseUp);

            canvas.addEventListener("touchstart", startDraw, { passive: false });
            canvas.addEventListener("touchmove", moveDraw, { passive: false });
            canvas.addEventListener("touchend", endDraw);

            const prevCleanup = activeModalCleanup;
            activeModalCleanup = () => {
                if (typeof prevCleanup === "function") prevCleanup();
                window.removeEventListener("mouseup", handleWindowMouseUp);
            };

            swatches.forEach((btn) => {
                btn.addEventListener("click", () => {
                    swatches.forEach((b) => b.classList.remove("active"));
                    btn.classList.add("active");
                    currentColor = btn.dataset.color || "#ffe3a3";
                });
            });

            if (brushInput) {
                brushInput.addEventListener("input", () => {
                    currentSize = Number(brushInput.value);
                });
            }

            if (clearBtn) {
                clearBtn.addEventListener("click", () => {
                    ctx.fillStyle = "#161321";
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                });
            }

            if (saveBtn) {
                saveBtn.addEventListener("click", () => {
                    const link = document.createElement("a");
                    link.download = "dibujo-dia-22.png";
                    link.href = canvas.toDataURL("image/png");
                    link.click();
                    showToast("Dibujo guardado");
                });
            }
        }

        const copyBtn = modalBody.querySelector(".coupon-code-btn");
        if (copyBtn) {
            copyBtn.addEventListener("click", () => {
                const code = copyBtn.dataset.code || "";
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(code).catch(() => {});
                }
                showToast("Código copiado: " + code);
            });
        }

        modal.classList.add("active");
    }

    function closeModal() {
        if (!modal || !modalBody) return;
        modal.classList.remove("active");
        const media = modalBody.querySelector("video, audio");
        if (media) media.pause();
        if (typeof activeModalCleanup === "function") {
            activeModalCleanup();
            activeModalCleanup = null;
        }
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", closeModal);
    }
    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });
    }

    if (devToggleBtn) {
        devToggleBtn.addEventListener("click", () => {
            devMode = !devMode;
            devToggleBtn.textContent = devMode ? "Modo Prueba: ON (Todo abierto)" : "Modo Prueba: OFF";
            renderCalendar();
            showToast(devMode ? "Todos los días desbloqueados" : "Volviendo a fechas reales");
        });
    }

    renderCalendar();
});
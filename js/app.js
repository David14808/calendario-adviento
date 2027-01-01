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
            const digits = String(item.vaultCode || "4917").padStart(4, "0").slice(0, 4).split("");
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
        } else if (item.type === "finale") {
            const capsules = Array.isArray(item.capsules) ? item.capsules : [];
            const finalText = (item.noteBody || item.message || "").replace(/\n/g, "<br>");
            const photoUrl = item.finalePhotoUrl || item.mediaUrl || "";

            const photoBlock = photoUrl
                ? `
                    <div class="media-wrapper">
                        <img src="${photoUrl}" alt="${item.title}" onerror="this.src='https://placehold.co/600x400/181312/e8c37e?text=31+DIC'">
                    </div>
                `
                : "";

            const capsulesHTML = capsules.map((c, i) => `
                <button type="button" class="finale-tab ${i === 0 ? "active" : ""}" data-cap="${i}">${c.label}</button>
            `).join("");

            mediaHTML = `
                <div class="finale-stage" id="finale-stage">
                    <canvas id="finale-fireworks" class="finale-canvas"></canvas>
                    <div class="finale-badge">${item.finaleBadge || "RITUAL DE MEDIANOCHE • 31 DIC"}</div>

                    <div class="finale-countdown-box">
                        <span class="finale-countdown-label" id="finale-countdown-label">Cuenta regresiva a medianoche</span>
                        <div class="finale-countdown" id="finale-countdown">--:--:--</div>
                        <button type="button" class="draw-btn finale-toast-btn" id="finale-toast-btn">Brindar ahora 🥂</button>
                    </div>

                    ${photoBlock}
                    ${item.finaleQuote ? `<blockquote class="finale-quote">“${item.finaleQuote}”</blockquote>` : ""}

                    ${capsules.length ? `
                        <div class="finale-capsules">
                            <div class="finale-tabs">${capsulesHTML}</div>
                            <div class="finale-capsule-text" id="finale-capsule-text">${capsules[0].text}</div>
                        </div>
                    ` : ""}

                    <div class="finale-wish-box">
                        <label for="finale-wish-input" class="finale-wish-label">Tu deseo para el año que empieza</label>
                        <input type="text" id="finale-wish-input" class="finale-wish-input" maxlength="140" placeholder="${item.wishPrompt || "Escribe tu deseo..."}" />
                        <button type="button" class="rose-btn" id="launch-wish-btn">Soltar deseo al cielo ✦</button>
                        <div class="finale-wish-released" id="finale-wish-released" hidden></div>
                    </div>

                    <div class="note-paper ${calligraphyClass}">
                        <p class="${calligraphyClass}">${finalText}</p>
                    </div>

                    ${item.couponCode ? `
                        <div class="coupon-box">
                            <span class="coupon-tag">VALE DE AÑO NUEVO</span>
                            <p class="coupon-detail">${item.couponDetail || ""}</p>
                            <button type="button" class="coupon-code-btn" data-code="${item.couponCode}" title="Clic para copiar">
                                <span>${item.couponCode}</span>
                                <small>Copiar código</small>
                            </button>
                        </div>
                    ` : ""}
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
            item.type !== "finale" &&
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

        if (item.type === "draw") {
            const canvas = modalBody.querySelector("#draw-canvas");
            const swatches = modalBody.querySelectorAll(".swatch");
            const brushInput = modalBody.querySelector("#brush-size");
            const clearBtn = modalBody.querySelector("#clear-canvas-btn");
            const saveBtn = modalBody.querySelector("#save-canvas-btn");

            if (canvas) {
                const ctx = canvas.getContext("2d");
                ctx.fillStyle = "#161321";
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                let drawing = false;
                let color = "#ffe3a3";
                let size = Number(brushInput?.value) || 5;

                function getPos(e) {
                    const rect = canvas.getBoundingClientRect();
                    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
                    return {
                        x: ((clientX - rect.left) / rect.width) * canvas.width,
                        y: ((clientY - rect.top) / rect.height) * canvas.height
                    };
                }

                function startDraw(e) {
                    e.preventDefault();
                    drawing = true;
                    const pos = getPos(e);
                    ctx.beginPath();
                    ctx.moveTo(pos.x, pos.y);
                }

                function moveDraw(e) {
                    if (!drawing) return;
                    e.preventDefault();
                    const pos = getPos(e);
                    ctx.strokeStyle = color;
                    ctx.lineWidth = size;
                    ctx.lineCap = "round";
                    ctx.lineJoin = "round";
                    ctx.lineTo(pos.x, pos.y);
                    ctx.stroke();
                }

                function endDraw() {
                    drawing = false;
                }

                canvas.addEventListener("mousedown", startDraw);
                canvas.addEventListener("mousemove", moveDraw);
                window.addEventListener("mouseup", endDraw);
                canvas.addEventListener("touchstart", startDraw, { passive: false });
                canvas.addEventListener("touchmove", moveDraw, { passive: false });
                window.addEventListener("touchend", endDraw);

                swatches.forEach((btn) => {
                    btn.addEventListener("click", () => {
                        swatches.forEach((s) => s.classList.remove("active"));
                        btn.classList.add("active");
                        color = btn.dataset.color || "#ffe3a3";
                    });
                });

                brushInput?.addEventListener("input", () => {
                    size = Number(brushInput.value) || 5;
                });

                clearBtn?.addEventListener("click", () => {
                    ctx.fillStyle = "#161321";
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                });

                saveBtn?.addEventListener("click", () => {
                    const link = document.createElement("a");
                    link.download = `dibujo-dia-${item.day}.png`;
                    link.href = canvas.toDataURL("image/png");
                    link.click();
                    showToast("Dibujo guardado");
                });

                activeModalCleanup = () => {
                    window.removeEventListener("mouseup", endDraw);
                    window.removeEventListener("touchend", endDraw);
                };
            }
        }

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
            let spawnTimer = null;
            let tickTimer = null;
            let active = false;

            function cleanupGame() {
                active = false;
                clearInterval(spawnTimer);
                clearInterval(tickTimer);
                skyEl?.querySelectorAll(".hunt-star").forEach((el) => el.remove());
            }

            function spawnStar() {
                if (!active || !skyEl) return;
                const star = document.createElement("button");
                star.type = "button";
                star.className = "hunt-star";
                star.textContent = "✦";
                star.style.left = `${12 + Math.random() * 76}%`;
                star.style.top = `${16 + Math.random() * 68}%`;

                star.addEventListener("click", () => {
                    if (!active || star.classList.contains("caught")) return;
                    star.classList.add("caught");
                    score++;
                    playChime("open");
                    if (scoreEl) scoreEl.textContent = `Luces: ${score} / ${goal}`;
                    if (captionEl) captionEl.textContent = phrases[(score - 1) % phrases.length];
                    setTimeout(() => star.remove(), 180);

                    if (score >= goal) {
                        cleanupGame();
                        if (finalEl) {
                            finalEl.hidden = false;
                            finalEl.classList.add("revealed");
                        }
                        showToast("¡Completaste la caza de luces!");
                    }
                });

                skyEl.appendChild(star);
                setTimeout(() => star.remove(), 2200);
            }

            function startGame() {
                cleanupGame();
                score = 0;
                timeLeft = duration;
                active = true;
                if (finalEl) finalEl.hidden = true;
                if (overlayEl) overlayEl.hidden = true;
                if (scoreEl) scoreEl.textContent = `Luces: 0 / ${goal}`;
                if (timerEl) timerEl.textContent = `${timeLeft}s`;

                spawnStar();
                spawnTimer = setInterval(spawnStar, 750);
                tickTimer = setInterval(() => {
                    timeLeft--;
                    if (timerEl) timerEl.textContent = `${Math.max(0, timeLeft)}s`;
                    if (timeLeft <= 0) {
                        cleanupGame();
                        if (overlayEl) {
                            overlayEl.hidden = false;
                            overlayEl.innerHTML = `
                                <p class="starhunt-prompt">Se acabó el tiempo (${score}/${goal}). ¡Inténtalo de nuevo!</p>
                                <button type="button" class="rose-btn" id="retry-starhunt-btn">Reintentar</button>
                            `;
                            overlayEl.querySelector("#retry-starhunt-btn")?.addEventListener("click", startGame);
                        }
                    }
                }, 1000);
            }

            startBtn?.addEventListener("click", startGame);
            replayBtn?.addEventListener("click", startGame);
            copyBtn?.addEventListener("click", () => {
                const text = (item.noteBody || item.message || "").trim();
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).catch(() => {});
                }
                showToast("Nota copiada");
            });

            activeModalCleanup = cleanupGame;
        }

        if (item.type === "vault") {
            const targetCode = String(item.vaultCode || "4917").padStart(4, "0").slice(0, 4);
            const storageKey = `adviento_vault_unlocked_day_${item.day}`;
            const stageEl = modalBody.querySelector("#vault-stage");
            const statusEl = modalBody.querySelector("#vault-status");
            const unlockBtn = modalBody.querySelector("#unlock-vault-btn");
            const rewardEl = modalBody.querySelector("#vault-reward");
            const stepBtns = modalBody.querySelectorAll(".vault-step");

            let currentDigits = [0, 0, 0, 0];

            function renderDigits() {
                currentDigits.forEach((d, idx) => {
                    const el = modalBody.querySelector(`#vault-digit-${idx}`);
                    if (el) el.textContent = String(d);
                });
            }

            function unlockVaultUI(alreadyUnlocked = false) {
                currentDigits = targetCode.split("").map(Number);
                renderDigits();
                stageEl?.classList.add("unlocked");
                if (statusEl) statusEl.textContent = "🔓 Caja fuerte desbloqueada";
                if (unlockBtn) unlockBtn.disabled = true;
                stepBtns.forEach((btn) => {
                    btn.disabled = true;
                });
                if (rewardEl) {
                    rewardEl.hidden = false;
                    rewardEl.classList.add("revealed");
                }
                if (!alreadyUnlocked) {
                    playChime("open");
                    showToast("¡Caja fuerte abierta!");
                }
            }

            stepBtns.forEach((btn) => {
                btn.addEventListener("click", () => {
                    const idx = Number(btn.dataset.index);
                    const dir = Number(btn.dataset.dir);
                    currentDigits[idx] = (currentDigits[idx] + dir + 10) % 10;
                    renderDigits();
                });
            });

            unlockBtn?.addEventListener("click", () => {
                const attempt = currentDigits.join("");
                if (attempt === targetCode) {
                    localStorage.setItem(storageKey, "true");
                    unlockVaultUI(false);
                } else {
                    playChime("locked");
                    stageEl?.classList.add("shake");
                    setTimeout(() => stageEl?.classList.remove("shake"), 400);
                    if (statusEl) statusEl.textContent = "🔒 Clave incorrecta, revisa las pistas";
                    showToast("Esa no es la combinación.");
                }
            });

            renderDigits();
            if (localStorage.getItem(storageKey) === "true") {
                unlockVaultUI(true);
            }
        }

        if (item.type === "finale") {
            const capsules = Array.isArray(item.capsules) ? item.capsules : [];
            const tabs = modalBody.querySelectorAll(".finale-tab");
            const capText = modalBody.querySelector("#finale-capsule-text");
            const wishInput = modalBody.querySelector("#finale-wish-input");
            const launchBtn = modalBody.querySelector("#launch-wish-btn");
            const wishReleased = modalBody.querySelector("#finale-wish-released");
            const canvas = modalBody.querySelector("#finale-fireworks");
            const countdownEl = modalBody.querySelector("#finale-countdown");
            const countdownLabelEl = modalBody.querySelector("#finale-countdown-label");
            const toastBtn = modalBody.querySelector("#finale-toast-btn");

            const palette = [
                "#ffe3a3", // dorado cálido
                "#ff9eb5", // rosa cuarzo
                "#ff7a6b", // coral
                "#7ec8e3", // azul cielo
                "#b8f2d0", // verde menta
                "#d8b4fe"  // lavanda
            ];

            tabs.forEach((btn) => {
                btn.addEventListener("click", () => {
                    const idx = Number(btn.dataset.cap);
                    tabs.forEach((t) => t.classList.toggle("active", t === btn));
                    if (capText && capsules[idx]) capText.textContent = capsules[idx].text;
                });
            });

            let particles = [];
            let rafId = null;
            let waveTimeouts = [];
            let ambientInterval = null;

            function resizeCanvas() {
                if (!canvas) return;
                const rect = canvas.getBoundingClientRect();
                canvas.width = Math.max(1, Math.floor(rect.width));
                canvas.height = Math.max(1, Math.floor(rect.height));
            }

            function spawnBurst(cxRatio, cyRatio, count = 70, speedBoost = 1) {
                if (!canvas) return;
                resizeCanvas();
                const cx = canvas.width * cxRatio;
                const cy = canvas.height * cyRatio;

                for (let i = 0; i < count; i++) {
                    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
                    const speed = (1.3 + Math.random() * 3.8) * speedBoost;
                    const color = palette[Math.floor(Math.random() * palette.length)];
                    const isRibbon = Math.random() > 0.65;

                    particles.push({
                        x: cx,
                        y: cy,
                        vx: Math.cos(angle) * speed,
                        vy: Math.sin(angle) * speed - 0.6,
                        life: 1,
                        decay: 0.0065 + Math.random() * 0.0075,
                        size: isRibbon ? 3.2 + Math.random() * 2.5 : 2 + Math.random() * 2.6,
                        color,
                        isRibbon,
                        rotation: Math.random() * Math.PI * 2,
                        rotSpeed: (Math.random() - 0.5) * 0.16,
                        trail: []
                    });
                }
            }

            function launchToastShow(intensity = "normal") {
                const waves = intensity === "epic"
                    ? [
                        [0.5, 0.22, 95, 1.15],
                        [0.22, 0.32, 75, 1.0],
                        [0.78, 0.30, 75, 1.0],
                        [0.36, 0.18, 85, 1.2],
                        [0.64, 0.24, 85, 1.1],
                        [0.5, 0.42, 100, 1.25]
                    ]
                    : [
                        [0.5, 0.24, 80, 1.05],
                        [0.25, 0.34, 65, 0.95],
                        [0.75, 0.32, 65, 0.95],
                        [0.5, 0.18, 85, 1.15]
                    ];

                waves.forEach(([x, y, count, boost], idx) => {
                    const t = setTimeout(() => {
                        spawnBurst(x, y, count, boost);
                        if (!rafId) rafId = requestAnimationFrame(tickSparks);
                    }, idx * 420);
                    waveTimeouts.push(t);
                });
            }

            function tickSparks() {
                if (!canvas) return;
                const ctx = canvas.getContext("2d");
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                particles = particles.filter((p) => p.life > 0);

                particles.forEach((p) => {
                    p.trail.push({ x: p.x, y: p.y, alpha: p.life });
                    if (p.trail.length > 6) p.trail.shift();

                    p.x += p.vx;
                    p.y += p.vy;
                    p.vx *= 0.988;
                    p.vy = p.vy * 0.988 + 0.035;
                    p.rotation += p.rotSpeed;
                    p.life -= p.decay;

                    const alpha = Math.max(0, p.life);

                    if (!p.isRibbon && p.trail.length > 1) {
                        ctx.beginPath();
                        ctx.moveTo(p.trail[0].x, p.trail[0].y);
                        for (let i = 1; i < p.trail.length; i++) {
                            ctx.lineTo(p.trail[i].x, p.trail[i].y);
                        }
                        ctx.strokeStyle = p.color;
                        ctx.globalAlpha = alpha * 0.35;
                        ctx.lineWidth = Math.max(1, p.size * 0.7);
                        ctx.stroke();
                    }

                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rotation);
                    ctx.globalAlpha = alpha;
                    ctx.fillStyle = p.color;

                    if (p.isRibbon) {
                        ctx.fillRect(-p.size, -p.size * 0.38, p.size * 2, p.size * 0.76);
                    } else {
                        ctx.beginPath();
                        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.restore();
                });

                if (particles.length > 0) {
                    rafId = requestAnimationFrame(tickSparks);
                } else {
                    rafId = null;
                }
            }

            function updateCountdown() {
                if (!countdownEl) return;
                const now = new Date();
                const targetYear = now.getMonth() === 11 && now.getDate() === 31
                    ? now.getFullYear() + 1
                    : now.getFullYear();
                const midnight = new Date(targetYear, 0, 1, 0, 0, 0);
                const diff = midnight.getTime() - now.getTime();

                if (diff <= 0) {
                    countdownEl.textContent = "¡FELIZ AÑO!";
                    if (countdownLabelEl) countdownLabelEl.textContent = "Medianoche alcanzada";
                    return;
                }

                const totalSec = Math.floor(diff / 1000);
                const hrs = String(Math.floor(totalSec / 3600)).padStart(2, "0");
                const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
                const secs = String(totalSec % 60).padStart(2, "0");
                countdownEl.textContent = `${hrs}:${mins}:${secs}`;
            }

            updateCountdown();
            const countdownInterval = setInterval(updateCountdown, 1000);

            toastBtn?.addEventListener("click", () => {
                playChime("open");
                launchToastShow("epic");
                showToast("¡Salud por un año lleno de color!");
            });

            launchToastShow("normal");
            ambientInterval = setInterval(() => {
                if (particles.length < 180) {
                    spawnBurst(0.2 + Math.random() * 0.6, 0.18 + Math.random() * 0.35, 36, 0.9);
                    if (!rafId) rafId = requestAnimationFrame(tickSparks);
                }
            }, 2600);

            launchBtn?.addEventListener("click", () => {
                const wish = wishInput?.value.trim() || "";
                if (!wish) {
                    showToast("Escribe un deseo primero.");
                    return;
                }
                playChime("open");
                launchToastShow("epic");
                if (wishReleased) {
                    wishReleased.hidden = false;
                    wishReleased.textContent = `✦ Deseo liberado: “${wish}”`;
                }
                if (wishInput) wishInput.value = "";
            });

            activeModalCleanup = () => {
                clearInterval(countdownInterval);
                clearInterval(ambientInterval);
                waveTimeouts.forEach((t) => clearTimeout(t));
                waveTimeouts = [];
                if (rafId) cancelAnimationFrame(rafId);
                particles = [];
            };
        }

        modalBody.querySelectorAll(".coupon-code-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const code = btn.dataset.code || "";
                if (!code) return;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(code).catch(() => {});
                }
                showToast(`Código ${code} copiado`);
            });
        });

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
    }

    function closeModal() {
        if (!modal) return;
        if (typeof activeModalCleanup === "function") {
            activeModalCleanup();
            activeModalCleanup = null;
        }
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
        if (modalBody) modalBody.innerHTML = "";
    }

    closeModalBtn?.addEventListener("click", closeModal);
    modal?.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal?.classList.contains("active")) {
            closeModal();
        }
    });

    devToggleBtn?.addEventListener("click", () => {
        devMode = !devMode;
        devToggleBtn.textContent = devMode ? "Modo Prueba: ON (Todo abierto)" : "Modo Prueba: OFF";
        renderCalendar();
        showToast(devMode ? "Modo prueba activado" : "Modo prueba desactivado");
    });

    renderCalendar();
});
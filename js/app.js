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

    let openedDays = JSON.parse(localStorage.getItem("adviento_opened_days")) || [];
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
        if (!gridContainer || typeof DAYS_DATA === "undefined") return;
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
        }

        const showFooterMessage =
            item.message &&
            item.type !== "letter" &&
            item.type !== "invite" &&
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
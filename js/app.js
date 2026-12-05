// js/app.js
document.addEventListener("DOMContentLoaded", () => {
    const gridContainer = document.getElementById("calendar-grid");
    const modal = document.getElementById("day-modal");
    const modalBody = document.getElementById("modal-body");
    const closeModalBtn = document.getElementById("close-modal");
    const toast = document.getElementById("toast-notification");
    const devToggleBtn = document.getElementById("dev-mode-toggle");

    let openedDays = JSON.parse(localStorage.getItem("adviento_opened_days")) || [];
    let devMode = Boolean(CALENDAR_CONFIG && CALENDAR_CONFIG.unlockAllForTesting);

    function getMaxUnlockedDay() {
        if (devMode || (CALENDAR_CONFIG && CALENDAR_CONFIG.unlockAllForTesting)) return 31;

        const now = new Date();
        const currentMonth = now.getMonth(); // 11 = Diciembre
        const currentDate = now.getDate();

        if (currentMonth === CALENDAR_CONFIG.targetMonth) {
            return currentDate;
        }
        if (currentMonth > CALENDAR_CONFIG.targetMonth) {
            return 31;
        }
        return 0;
    }

    function playChime(type = "open") {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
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
                    ${item.featured ? '<span class="featured-star">✦</span>' : ''}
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
        }

        const showFooterMessage = item.message && item.type !== "letter" && !(item.type === "note" && item.noteBody);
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
                navigator.clipboard.writeText(copyBtn.dataset.code);
                showToast("Código copiado: " + copyBtn.dataset.code);
            });
        }

        modal.classList.add("active");
    }

    function closeModal() {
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
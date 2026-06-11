/* ============================================================
   BIRTHDAY WEBSITE — APP.JS
   ============================================================ */

/* -------- CONFIGURATION --------
   Add your photos to the photos/ folder, then list them here.
   Each entry: { src: 'photos/filename.jpg', caption: 'Description' }
   -------------------------------- */
const ALBUM_PHOTOS = [
    { src: 'photos/1.png', caption: 'Hoco 2k24' },
    { src: 'photos/2.png', caption: 'Graduation!!'},
    { src: 'photos/3.png', caption: 'Throwback' },
    { src: 'photos/4.png', caption: 'The uncle of monkeys' },
    { src: 'photos/5.png', caption: '15th Birthday' },
    { src: 'photos/6.png', caption: '18th bday' },
    { src: 'photos/7.png', caption: 'Universal' },
    { src: 'photos/8.png', caption: 'Mega throwback' },
    { src: 'photos/9.jpeg', caption: 'More monkeys' },
];

const BIRTHDAY_MONTH = 6;  // June (1-indexed)
const BIRTHDAY_DAY = 12;

/* Fallback message (used if birthday_message.txt can't be fetched) */
const FALLBACK_MESSAGE = `Happy birthday Dad!

Thank you for being an amazing Dad for 53 years!! I'm so thankful for all that you do, and proud to be your son. Thank you for being a role model, inspiration, and fellow caretaker of Charlie! I am always inspired by your hard work and your story. I continue to strive for excellence every day because you have set the standard so high. Thank you for all the times that you've been there for me, whether that's in my lows or celebrating me! I'm grateful for all the sacrifices you've made with time, money, and energy to show up for me. From taking care of me as a little child, or giving me advice as an adult now, I am truly lucky to have a Dad that has taught me how to be a man with discipline, good character, and humour. Whenever you tell me about pranking Mom, I remember where I got my sense of humour. Hope you enjoy this album of memories. Here's to many more!

Love, Vicky`;

/* ============================================================
   STATE
   ============================================================ */
let currentView = 'landing';
let isBirthday = false;
let lightboxIndex = 0;
let confettiParticles = [];
let confettiAnimId = null;
let countdownInterval = null;

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
    checkBirthday();
    initParticles();
    initSparkles();
    initGallery();
    loadBirthdayMessage();
    bindEvents();

    if (isBirthday) {
        launchConfetti();
    }
});

/* ============================================================
   BIRTHDAY CHECK
   ============================================================ */
function checkBirthday() {
    const now = new Date();
    const month = now.getMonth() + 1; // 1-indexed
    const day = now.getDate();

    // Check URL param for testing: ?birthday=true
    const params = new URLSearchParams(window.location.search);
    if (params.get('birthday') === 'true') {
        isBirthday = true;
    } else {
        isBirthday = (month === BIRTHDAY_MONTH && day === BIRTHDAY_DAY);
    }

    const indicator = document.getElementById('birthday-indicator');
    const countdown = document.getElementById('countdown-container');
    const cardSection = document.getElementById('open-card-section');

    if (isBirthday) {
        indicator.classList.remove('hidden');
        countdown.classList.add('hidden');
        cardSection.classList.remove('hidden');
        document.body.classList.add('birthday-mode');
    } else {
        indicator.classList.add('hidden');
        countdown.classList.remove('hidden');
        cardSection.classList.remove('hidden'); // still show card if user wants
        startCountdown();
    }
}

function startCountdown() {
    function update() {
        const now = new Date();
        let targetYear = now.getFullYear();
        let target = new Date(targetYear, BIRTHDAY_MONTH - 1, BIRTHDAY_DAY);

        // If birthday already passed this year, target next year
        if (now > target) {
            target = new Date(targetYear + 1, BIRTHDAY_MONTH - 1, BIRTHDAY_DAY);
        }

        const diff = target - now;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(mins).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(secs).padStart(2, '0');
    }

    update();
    countdownInterval = setInterval(update, 1000);
}

/* ============================================================
   CONFETTI SYSTEM
   ============================================================ */
function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const colors = [
        '#ffd200', '#f7971e', '#ff6b6b', '#fd79a8',
        '#6c5ce7', '#a29bfe', '#00cec9', '#ffffff'
    ];

    function createParticle(burst = false) {
        const x = burst ? (canvas.width * 0.3 + Math.random() * canvas.width * 0.4) : Math.random() * canvas.width;
        return {
            x: x,
            y: burst ? canvas.height * 0.3 : -10,
            vx: (Math.random() - 0.5) * (burst ? 12 : 3),
            vy: burst ? -(Math.random() * 15 + 5) : (Math.random() * 2 + 1),
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10,
            size: Math.random() * 8 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            shape: Math.random() > 0.5 ? 'rect' : 'circle',
            gravity: 0.15,
            drag: 0.98,
            opacity: 1,
            life: 1,
            decay: 0.003 + Math.random() * 0.004
        };
    }

    // Initial burst
    for (let i = 0; i < 150; i++) {
        confettiParticles.push(createParticle(true));
    }

    // Continuous rain
    let rainTimer = setInterval(() => {
        for (let i = 0; i < 3; i++) {
            confettiParticles.push(createParticle(false));
        }
    }, 100);

    // Stop rain after 10 seconds
    setTimeout(() => clearInterval(rainTimer), 10000);

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = confettiParticles.length - 1; i >= 0; i--) {
            const p = confettiParticles[i];

            p.vy += p.gravity;
            p.vx *= p.drag;
            p.x += p.vx;
            p.y += p.vy;
            p.rotation += p.rotationSpeed;
            p.life -= p.decay;
            p.opacity = Math.max(0, p.life);

            if (p.life <= 0 || p.y > canvas.height + 20) {
                confettiParticles.splice(i, 1);
                continue;
            }

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.globalAlpha = p.opacity;
            ctx.fillStyle = p.color;

            if (p.shape === 'rect') {
                ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
            } else {
                ctx.beginPath();
                ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }

        if (confettiParticles.length > 0) {
            confettiAnimId = requestAnimationFrame(animate);
        }
    }

    animate();
}

function burstConfetti() {
    // Relaunch a small burst (for card opening)
    const canvas = document.getElementById('confetti-canvas');
    const colors = [
        '#ffd200', '#f7971e', '#ff6b6b', '#fd79a8',
        '#6c5ce7', '#a29bfe', '#00cec9', '#ffffff'
    ];

    for (let i = 0; i < 80; i++) {
        confettiParticles.push({
            x: canvas.width / 2 + (Math.random() - 0.5) * 200,
            y: canvas.height / 2,
            vx: (Math.random() - 0.5) * 16,
            vy: -(Math.random() * 18 + 5),
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 12,
            size: Math.random() * 10 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            shape: Math.random() > 0.5 ? 'rect' : 'circle',
            gravity: 0.18,
            drag: 0.97,
            opacity: 1,
            life: 1,
            decay: 0.005 + Math.random() * 0.005
        });
    }

    // Restart animation if it stopped
    if (!confettiAnimId || confettiParticles.length === 80) {
        const canvas2 = document.getElementById('confetti-canvas');
        const ctx = canvas2.getContext('2d');

        function animate() {
            ctx.clearRect(0, 0, canvas2.width, canvas2.height);

            for (let i = confettiParticles.length - 1; i >= 0; i--) {
                const p = confettiParticles[i];
                p.vy += p.gravity;
                p.vx *= p.drag;
                p.x += p.vx;
                p.y += p.vy;
                p.rotation += p.rotationSpeed;
                p.life -= p.decay;
                p.opacity = Math.max(0, p.life);

                if (p.life <= 0 || p.y > canvas2.height + 20) {
                    confettiParticles.splice(i, 1);
                    continue;
                }

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = p.color;

                if (p.shape === 'rect') {
                    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
                } else {
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
            }

            if (confettiParticles.length > 0) {
                confettiAnimId = requestAnimationFrame(animate);
            } else {
                confettiAnimId = null;
            }
        }
        animate();
    }
}

/* ============================================================
   FLOATING BACKGROUND PARTICLES
   ============================================================ */
function initParticles() {
    const container = document.getElementById('particles-bg');
    const count = 40;
    const colors = [
        'rgba(247, 151, 30, 0.3)',
        'rgba(108, 92, 231, 0.3)',
        'rgba(253, 121, 168, 0.2)',
        'rgba(255, 210, 0, 0.2)',
        'rgba(162, 155, 254, 0.2)',
        'rgba(255, 255, 255, 0.1)'
    ];

    for (let i = 0; i < count; i++) {
        const dot = document.createElement('div');
        dot.className = 'particle';
        const size = Math.random() * 5 + 2;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const duration = Math.random() * 15 + 10;
        const delay = Math.random() * 15;
        const left = Math.random() * 100;

        dot.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            left: ${left}%;
            bottom: -10px;
            animation-duration: ${duration}s;
            animation-delay: -${delay}s;
            box-shadow: 0 0 ${size * 2}px ${color};
        `;
        container.appendChild(dot);
    }
}

/* ============================================================
   CURSOR SPARKLE TRAIL
   ============================================================ */
function initSparkles() {
    const container = document.getElementById('sparkle-container');
    const sparkleColors = ['#ffd200', '#f7971e', '#ff6b6b', '#a29bfe', '#fd79a8'];
    let lastSparkle = 0;

    document.addEventListener('mousemove', (e) => {
        const now = Date.now();
        if (now - lastSparkle < 50) return; // throttle
        lastSparkle = now;

        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        const color = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
        const sx = (Math.random() - 0.5) * 30;
        const sy = (Math.random() - 0.5) * 30;

        sparkle.style.cssText = `
            left: ${e.clientX}px;
            top: ${e.clientY}px;
            background: ${color};
            box-shadow: 0 0 6px ${color};
            --sx: ${sx}px;
            --sy: ${sy}px;
        `;

        container.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 800);
    });
}

/* ============================================================
   VIEW NAVIGATION
   ============================================================ */
function navigateTo(viewId) {
    const current = document.getElementById(currentView === 'landing' ? 'landing' : 'dad-page');
    const target = document.getElementById(viewId === 'landing' ? 'landing' : 'dad-page');

    current.classList.add('exit');
    current.classList.remove('active');

    setTimeout(() => {
        current.classList.remove('exit');
        target.classList.add('active');
        currentView = viewId;

        // Reset scroll on dad-page
        if (viewId === 'dad-page') {
            target.scrollTop = 0;
        }
    }, 300);
}

/* ============================================================
   PHOTO GALLERY
   ============================================================ */
function initGallery() {
    const gallery = document.getElementById('photo-gallery');
    const hint = document.getElementById('album-hint');

    if (ALBUM_PHOTOS.length === 0) {
        gallery.innerHTML = '<p style="color: var(--text-400); grid-column: 1/-1; text-align: center; padding: 3rem;">No photos yet — add some to the photos/ folder!</p>';
        return;
    }

    // Hide hint if photos exist
    // hint will stay visible so user knows how to add more

    ALBUM_PHOTOS.forEach((photo, index) => {
        const card = document.createElement('div');
        card.className = 'photo-card';
        card.style.animationDelay = `${index * 0.1}s`;

        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = photo.caption;
        img.loading = 'lazy';

        // Handle broken images gracefully
        img.onerror = () => {
            card.innerHTML = `
                <div class="photo-placeholder">
                    <span class="photo-placeholder-icon">📷</span>
                    <span class="photo-placeholder-text">Add photo: ${photo.src}</span>
                </div>
            `;
        };

        const overlay = document.createElement('div');
        overlay.className = 'photo-overlay';
        overlay.innerHTML = `<span class="photo-caption">${photo.caption}</span>`;

        const zoomIcon = document.createElement('span');
        zoomIcon.className = 'photo-zoom-icon';
        zoomIcon.textContent = '🔍';

        card.appendChild(img);
        card.appendChild(overlay);
        card.appendChild(zoomIcon);

        card.addEventListener('click', () => openLightbox(index));

        gallery.appendChild(card);
    });
}

/* ============================================================
   LIGHTBOX
   ============================================================ */
function openLightbox(index) {
    lightboxIndex = index;
    const lb = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    const caption = document.getElementById('lightbox-caption');
    const current = document.getElementById('lb-current');
    const total = document.getElementById('lb-total');

    lb.classList.remove('hidden');
    updateLightbox();

    total.textContent = ALBUM_PHOTOS.length;
}

function updateLightbox() {
    const photo = ALBUM_PHOTOS[lightboxIndex];
    const img = document.getElementById('lightbox-img');
    const caption = document.getElementById('lightbox-caption');
    const current = document.getElementById('lb-current');

    img.style.opacity = '0';
    setTimeout(() => {
        img.src = photo.src;
        img.alt = photo.caption;
        caption.textContent = photo.caption;
        current.textContent = lightboxIndex + 1;
        img.style.opacity = '1';
    }, 150);
}

function closeLightbox() {
    document.getElementById('lightbox').classList.add('hidden');
}

function lightboxPrev() {
    lightboxIndex = (lightboxIndex - 1 + ALBUM_PHOTOS.length) % ALBUM_PHOTOS.length;
    updateLightbox();
}

function lightboxNext() {
    lightboxIndex = (lightboxIndex + 1) % ALBUM_PHOTOS.length;
    updateLightbox();
}

/* ============================================================
   BIRTHDAY CARD
   ============================================================ */
function openCardModal() {
    const modal = document.getElementById('card-modal');
    const cover = document.getElementById('card-cover');
    const closeBtn = document.getElementById('close-card-btn');

    modal.classList.remove('hidden');
    cover.classList.remove('open');
    closeBtn.classList.add('hidden');
}

function openCard() {
    const cover = document.getElementById('card-cover');
    const closeBtn = document.getElementById('close-card-btn');

    if (!cover.classList.contains('open')) {
        cover.classList.add('open');

        // Show close button after animation
        setTimeout(() => {
            closeBtn.classList.remove('hidden');
        }, 800);

        // Confetti burst on open
        if (isBirthday) {
            setTimeout(() => burstConfetti(), 600);
        }
    }
}

function closeCardModal() {
    const modal = document.getElementById('card-modal');
    const cover = document.getElementById('card-cover');
    const closeBtn = document.getElementById('close-card-btn');

    modal.classList.add('hidden');

    // Reset after fade
    setTimeout(() => {
        cover.classList.remove('open');
        closeBtn.classList.add('hidden');
    }, 500);
}

/* ============================================================
   LOAD BIRTHDAY MESSAGE
   ============================================================ */
async function loadBirthdayMessage() {
    let text = FALLBACK_MESSAGE;

    try {
        const response = await fetch('birthday_message.txt');
        if (response.ok) {
            text = await response.text();
        }
    } catch (e) {
        // Use fallback — file:// protocol doesn't support fetch
    }

    renderMessage(text.trim());
}

function renderMessage(text) {
    const container = document.getElementById('card-message');
    const lines = text.split('\n');

    let html = '';

    // First line is the greeting
    if (lines.length > 0) {
        html += `<p class="msg-greeting">${lines[0]}</p>`;
    }

    // Body lines (skip empty lines at start/end, combine middle)
    const bodyLines = [];
    let signOff = '';

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line === '') continue;

        // Check if it's the sign-off (last non-empty line starting with "Love,")
        if (line.startsWith('Love,') || line.startsWith('love,')) {
            signOff = line;
        } else {
            bodyLines.push(line);
        }
    }

    if (bodyLines.length > 0) {
        html += `<p class="msg-body">${bodyLines.join('<br><br>')}</p>`;
    }

    if (signOff) {
        html += `<p class="msg-sign">${signOff}</p>`;
    }

    container.innerHTML = html;
}

/* ============================================================
   EVENT BINDINGS
   ============================================================ */
function bindEvents() {
    // Landing → Dad's Page
    document.getElementById('enter-btn').addEventListener('click', () => {
        navigateTo('dad-page');
    });

    // Dad's Page → Landing
    document.getElementById('back-btn').addEventListener('click', () => {
        navigateTo('landing');
    });

    // Open birthday card modal
    document.getElementById('open-card-btn').addEventListener('click', openCardModal);

    // Click card cover to open
    document.getElementById('card-cover').addEventListener('click', openCard);

    // Close card modal
    document.getElementById('close-card-btn').addEventListener('click', closeCardModal);
    document.getElementById('card-backdrop').addEventListener('click', closeCardModal);

    // Lightbox controls
    document.getElementById('lb-close').addEventListener('click', closeLightbox);
    document.getElementById('lightbox-overlay').addEventListener('click', closeLightbox);
    document.getElementById('lb-prev').addEventListener('click', lightboxPrev);
    document.getElementById('lb-next').addEventListener('click', lightboxNext);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        const lb = document.getElementById('lightbox');
        const card = document.getElementById('card-modal');

        if (!lb.classList.contains('hidden')) {
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') lightboxPrev();
            if (e.key === 'ArrowRight') lightboxNext();
        } else if (!card.classList.contains('hidden')) {
            if (e.key === 'Escape') closeCardModal();
            if (e.key === 'Enter' || e.key === ' ') openCard();
        }
    });
}

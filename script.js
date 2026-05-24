// State
let photos = [];
let currentSlide = 0;

// DOM Elements
const starfield = document.getElementById('starfield');
const emptyState = document.getElementById('emptyState');
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const galleryBtn = document.getElementById('galleryBtn');
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettings = document.getElementById('closeSettings');
const cancelSettings = document.getElementById('cancelSettings');
const saveSettings = document.getElementById('saveSettings');
const anniversaryNameInput = document.getElementById('anniversaryNameInput');
const anniversaryDateInput = document.getElementById('anniversaryDateInput');
const anniversaryTitle = document.getElementById('anniversaryTitle');
const anniversaryDays = document.getElementById('anniversaryDays');
const galleryModal = document.getElementById('galleryModal');
const closeGallery = document.getElementById('closeGallery');
const galleryGrid = document.getElementById('galleryGrid');
const clearAllBtn = document.getElementById('clearAllBtn');
const addMoreBtn = document.getElementById('addMoreBtn');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');

// Init
function init() {
    loadPhotos();
    loadAnniversary();
    renderStarfield();
    startHearts();
    bindEvents();
}

// Load/Save
function loadPhotos() {
    try {
        const data = localStorage.getItem('qiuhan_photos');
        if (data) photos = JSON.parse(data);
    } catch (e) {
        photos = [];
    }
}

function savePhotos() {
    localStorage.setItem('qiuhan_photos', JSON.stringify(photos));
}

function loadAnniversary() {
    try {
        const data = localStorage.getItem('qiuhan_anniversary');
        if (data) {
            const ann = JSON.parse(data);
            anniversaryNameInput.value = ann.name || '';
            anniversaryDateInput.value = ann.date || '';
            if (ann.style) {
                document.querySelector(`input[name="style"][value="${ann.style}"]`).checked = true;
            }
        }
    } catch (e) {}
    updateAnniversaryDisplay();
}

function saveAnniversary() {
    const style = document.querySelector('input[name="style"]:checked')?.value || 'days';
    const ann = {
        name: anniversaryNameInput.value.trim(),
        date: anniversaryDateInput.value,
        style: style
    };
    localStorage.setItem('qiuhan_anniversary', JSON.stringify(ann));
    updateAnniversaryDisplay();
}

// Anniversary Calculation
function updateAnniversaryDisplay() {
    const name = anniversaryNameInput.value.trim() || '恋爱纪念日';
    const dateStr = anniversaryDateInput.value;
    const style = document.querySelector('input[name="style"]:checked')?.value || 'days';

    anniversaryTitle.textContent = name;

    if (!dateStr) {
        anniversaryDays.textContent = '请设置日期';
        return;
    }

    const target = new Date(dateStr + 'T00:00:00');
    const now = new Date();
    now.setHours(0,0,0,0);
    const diffMs = now - target;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        const absDays = Math.abs(diffDays);
        if (style === 'detail') {
            anniversaryDays.textContent = `还有 ${absDays} 天`;
        } else {
            anniversaryDays.textContent = `倒计时 ${absDays} 天`;
        }
    } else if (diffDays === 0) {
        anniversaryDays.textContent = '就是今天！';
    } else {
        if (style === 'detail') {
            const years = Math.floor(diffDays / 365);
            const remaining = diffDays % 365;
            let text = '';
            if (years > 0) text += `${years}年 `;
            text += `${remaining}天`;
            anniversaryDays.textContent = `已 ${text}`;
        } else {
            anniversaryDays.textContent = `${diffDays} 天`;
        }
    }
}

// Starfield
const SIZES = ['size-xs', 'size-sm', 'size-md', 'size-lg', 'size-xl'];
const SIZE_WEIGHTS = [0.2, 0.25, 0.3, 0.18, 0.07];

function pickSize() {
    const r = Math.random();
    let cum = 0;
    for (let i = 0; i < SIZE_WEIGHTS.length; i++) {
        cum += SIZE_WEIGHTS[i];
        if (r <= cum) return SIZES[i];
    }
    return SIZES[2];
}

function getSizePx(sizeClass) {
    const map = { 'size-xs': 48, 'size-sm': 72, 'size-md': 110, 'size-lg': 160, 'size-xl': 220 };
    return map[sizeClass] || 110;
}

function generatePositions(count) {
    const positions = [];
    const marginX = 6;
    const marginTop = 70;
    const marginBottom = 80;

    for (let i = 0; i < count; i++) {
        const sizeClass = pickSize();
        const sizePx = getSizePx(sizeClass);
        const maxAttempts = 60;
        let pos = null;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const left = marginX + Math.random() * (100 - marginX * 2);
            const top = marginTop + Math.random() * (100 - marginTop - marginBottom);

            const overlap = positions.some(p => {
                const dx = (left - p.left) / 100 * window.innerWidth;
                const dy = (top - p.top) / 100 * window.innerHeight;
                const dist = Math.sqrt(dx * dx + dy * dy);
                return dist < (sizePx + p.sizePx) * 0.55;
            });

            if (!overlap) {
                pos = { left, top, sizeClass, sizePx };
                break;
            }
        }

        if (!pos) {
            pos = {
                left: marginX + Math.random() * (100 - marginX * 2),
                top: marginTop + Math.random() * (100 - marginTop - marginBottom),
                sizeClass,
                sizePx
            };
        }
        positions.push(pos);
    }
    return positions;
}

function renderStarfield() {
    if (photos.length === 0) {
        starfield.classList.remove('active');
        emptyState.style.display = 'block';
        return;
    }

    starfield.classList.add('active');
    emptyState.style.display = 'none';
    starfield.innerHTML = '';

    const positions = generatePositions(photos.length);

    photos.forEach((p, i) => {
        const pos = positions[i];
        const el = document.createElement('div');
        el.className = `star-photo ${pos.sizeClass}`;
        el.style.left = `calc(${pos.left}% - ${pos.sizePx / 2}px)`;
        el.style.top = `calc(${pos.top}% - ${pos.sizePx / 2}px)`;
        el.style.setProperty('--twinkle-duration', (2 + Math.random() * 3).toFixed(2) + 's');
        el.style.setProperty('--twinkle-delay', (Math.random() * 4).toFixed(2) + 's');
        el.style.setProperty('--float-duration', (5 + Math.random() * 5).toFixed(2) + 's');
        el.style.setProperty('--float-delay', (Math.random() * 3).toFixed(2) + 's');
        const fx = 6 + Math.random() * 10;
        const fy = 4 + Math.random() * 8;
        el.style.setProperty('--float-x', fx + 'px');
        el.style.setProperty('--float-y', (-fy) + 'px');
        el.style.setProperty('--float-x2', (-fx * 0.6) + 'px');
        el.style.setProperty('--float-y2', (fy * 0.8) + 'px');
        el.style.setProperty('--float-x3', (fx * 0.4) + 'px');
        el.style.setProperty('--float-y3', (fy * 0.5) + 'px');
        el.dataset.index = i;

        const img = document.createElement('img');
        img.src = p;
        img.alt = `照片 ${i + 1}`;
        el.appendChild(img);
        starfield.appendChild(el);
    });

    spawnTinyStars();
}

function spawnTinyStars() {
    const existing = starfield.querySelectorAll('.tiny-star');
    existing.forEach(s => s.remove());

    const count = 30 + Math.floor(Math.random() * 20);
    for (let i = 0; i < count; i++) {
        const s = document.createElement('div');
        s.className = 'tiny-star' + (Math.random() > 0.8 ? ' bright' : '');
        s.style.left = Math.random() * 100 + '%';
        s.style.top = (8 + Math.random() * 84) + '%';
        s.style.setProperty('--t', (1.5 + Math.random() * 2.5).toFixed(2) + 's');
        s.style.setProperty('--d', (Math.random() * 4).toFixed(2) + 's');
        starfield.appendChild(s);
    }
}

// Upload
function handleFiles(files) {
    const promises = Array.from(files).map(file => {
        if (!file.type.startsWith('image/')) return Promise.resolve(null);
        return new Promise(resolve => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.readAsDataURL(file);
        });
    });

    Promise.all(promises).then(results => {
        const newPhotos = results.filter(r => r !== null);
        if (newPhotos.length > 0) {
            photos = [...photos, ...newPhotos];
            savePhotos();
            renderStarfield();
        }
    });
}

// Gallery
function renderGallery() {
    if (photos.length === 0) {
        galleryGrid.innerHTML = '<p style="text-align:center;color:var(--text-light);grid-column:1/-1;">暂无照片</p>';
        return;
    }
    galleryGrid.innerHTML = photos.map((p, i) => `
        <div class="gallery-item" data-index="${i}">
            <img src="${p}" alt="照片 ${i + 1}">
            <button class="delete-btn" data-index="${i}" title="删除">×</button>
        </div>
    `).join('');
}

function deletePhoto(index) {
    photos.splice(index, 1);
    if (currentSlide >= photos.length) currentSlide = Math.max(0, photos.length - 1);
    savePhotos();
    renderStarfield();
    renderGallery();
}

// Lightbox
function openLightbox(index) {
    if (photos.length === 0) return;
    currentSlide = index;
    lightboxImg.src = photos[index];
    lightbox.classList.add('active');
}

function closeLightboxFn() {
    lightbox.classList.remove('active');
}

// Hearts Background
function startHearts() {
    const container = document.querySelector('.hearts-container');
    const createHeart = () => {
        const heart = document.createElement('div');
        heart.className = 'heart';
        heart.innerHTML = '♥';
        heart.style.left = Math.random() * 100 + '%';
        heart.style.fontSize = (Math.random() * 20 + 12) + 'px';
        heart.style.animationDuration = (Math.random() * 6 + 6) + 's';
        heart.style.animationDelay = Math.random() * 5 + 's';
        container.appendChild(heart);
        setTimeout(() => heart.remove(), 12000);
    };

    for (let i = 0; i < 15; i++) createHeart();
    setInterval(createHeart, 2000);
}

// Events
function bindEvents() {
    uploadBtn.addEventListener('click', () => fileInput.click());
    addMoreBtn.addEventListener('click', () => {
        galleryModal.classList.remove('active');
        fileInput.click();
    });
    fileInput.addEventListener('change', e => {
        if (e.target.files.length) handleFiles(e.target.files);
        fileInput.value = '';
    });

    starfield.addEventListener('click', e => {
        const star = e.target.closest('.star-photo');
        if (star) {
            openLightbox(parseInt(star.dataset.index));
        }
    });

    settingsBtn.addEventListener('click', () => {
        settingsModal.classList.add('active');
    });
    closeSettings.addEventListener('click', () => settingsModal.classList.remove('active'));
    cancelSettings.addEventListener('click', () => settingsModal.classList.remove('active'));
    saveSettings.addEventListener('click', () => {
        saveAnniversary();
        settingsModal.classList.remove('active');
    });
    settingsModal.addEventListener('click', e => {
        if (e.target === settingsModal) settingsModal.classList.remove('active');
    });

    galleryBtn.addEventListener('click', () => {
        renderGallery();
        galleryModal.classList.add('active');
    });
    closeGallery.addEventListener('click', () => galleryModal.classList.remove('active'));
    galleryModal.addEventListener('click', e => {
        if (e.target === galleryModal) galleryModal.classList.remove('active');
    });
    galleryGrid.addEventListener('click', e => {
        const item = e.target.closest('.gallery-item');
        const delBtn = e.target.closest('.delete-btn');
        if (delBtn) {
            e.stopPropagation();
            if (confirm('确定删除这张照片吗？')) {
                deletePhoto(parseInt(delBtn.dataset.index));
            }
        } else if (item) {
            openLightbox(parseInt(item.dataset.index));
        }
    });
    clearAllBtn.addEventListener('click', () => {
        if (photos.length > 0 && confirm(`确定删除全部 ${photos.length} 张照片吗？`)) {
            photos = [];
            currentSlide = 0;
            savePhotos();
            renderStarfield();
            renderGallery();
            galleryModal.classList.remove('active');
        }
    });

    lightboxClose.addEventListener('click', closeLightboxFn);
    lightboxPrev.addEventListener('click', e => {
        e.stopPropagation();
        currentSlide = (currentSlide - 1 + photos.length) % photos.length;
        lightboxImg.src = photos[currentSlide];
    });
    lightboxNext.addEventListener('click', e => {
        e.stopPropagation();
        currentSlide = (currentSlide + 1) % photos.length;
        lightboxImg.src = photos[currentSlide];
    });
    lightbox.addEventListener('click', e => {
        if (e.target === lightbox) closeLightboxFn();
    });
    document.addEventListener('keydown', e => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightboxFn();
        if (e.key === 'ArrowLeft') lightboxPrev.click();
        if (e.key === 'ArrowRight') lightboxNext.click();
    });

    document.addEventListener('dragover', e => e.preventDefault());
    document.addEventListener('drop', e => {
        e.preventDefault();
        if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
    });

    window.addEventListener('resize', () => {
        if (photos.length > 0) renderStarfield();
    });
}

// Start
init();

// ================================================================
//  RIYAD HOSSAIN IP TV PREMIUM - মেইন জাভাস্ক্রিপ্ট
// ================================================================

let channels = [];
let currentChannelIndex = 0;
let currentCategoryFilter = 'All';

const player = document.getElementById('mainPlayer');
const nowPlaying = document.getElementById('nowPlaying');
const channelGrid = document.getElementById('channelGrid');

// ===== স্প্ল্যাশ হাইড =====
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(function() {
        document.getElementById('splashScreen').classList.add('hide');
        document.getElementById('mainApp').style.display = 'block';
        loadChannels();
    }, 3500);
});

// ===== চ্যানেল লোড =====
function loadChannels() {
    const saved = localStorage.getItem('riyadChannels');
    if (saved) {
        try {
            channels = JSON.parse(saved);
        } catch (e) {
            channels = [];
        }
    }
    renderChannels();
    updateCategoryFilters();
    if (channels.length) playChannel(0);
}

// ===== ক্যাটাগরি ফিল্টার =====
function getCategories() {
    const cats = new Set();
    channels.forEach(ch => {
        if (ch.category) cats.add(ch.category);
    });
    return Array.from(cats);
}

function updateCategoryFilters() {
    const container = document.getElementById('categoryFilters');
    const cats = getCategories();
    let html = `<button class="cat-btn active" data-cat="All" onclick="filterByCategory('All')">📡 সব (${channels.length})</button>`;
    cats.forEach(cat => {
        const count = channels.filter(ch => ch.category === cat).length;
        html += `<button class="cat-btn" data-cat="${cat}" onclick="filterByCategory('${cat}')">📂 ${cat} (${count})</button>`;
    });
    container.innerHTML = html;
}

function filterByCategory(cat) {
    currentCategoryFilter = cat;
    document.querySelectorAll('.cat-btn').forEach(el => {
        el.classList.toggle('active', el.dataset.cat === cat);
    });
    renderChannels();
}

// ===== চ্যানেল রেন্ডার =====
function renderChannels() {
    let list = channels;
    
    if (currentCategoryFilter !== 'All') {
        list = list.filter(ch => ch.category === currentCategoryFilter);
    }
    
    const search = document.getElementById('searchInput').value.toLowerCase();
    if (search) {
        list = list.filter(ch => ch.name.toLowerCase().includes(search) || 
            (ch.category && ch.category.toLowerCase().includes(search)));
    }

    if (!list.length) {
        channelGrid.innerHTML = `<div class="empty-state">❌ কোনো চ্যানেল নেই</div>`;
        return;
    }

    channelGrid.innerHTML = '';
    list.forEach((ch, idx) => {
        const realIdx = channels.indexOf(ch);
        const card = document.createElement('div');
        card.className = 'channel-card' + (realIdx === currentChannelIndex ? ' active' : '');
        card.innerHTML = `
            <div class="live-badge">LIVE</div>
            <div class="ch-icon">${ch.logo || '📡'}</div>
            <div class="ch-name">${ch.name}</div>
            ${ch.category ? `<div class="ch-category">📂 ${ch.category}</div>` : ''}
        `;
        card.onclick = () => {
            document.querySelectorAll('.channel-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            playChannel(realIdx);
        };
        channelGrid.appendChild(card);
    });
}

// ===== প্লে =====
function playChannel(index) {
    if (!channels[index]) return;
    const ch = channels[index];
    currentChannelIndex = index;
    if (!ch.url) {
        nowPlaying.innerHTML = '⚠️ URL নেই';
        player.src = '';
        return;
    }
    player.src = ch.url;
    player.load();
    player.play().catch(() => {});
    nowPlaying.innerHTML = '▶️ ' + ch.name;
}

// ===== সার্চ =====
document.getElementById('searchInput').addEventListener('input', renderChannels);

// ===== স্টোরেজ সিঙ্ক =====
window.addEventListener('storage', (e) => {
    if (e.key === 'riyadChannels') {
        loadChannels();
    }
});

// ===== ডার্ক/লাইট =====
if (localStorage.getItem('riyadTheme') === 'light') {
    document.body.classList.add('light-theme');
}
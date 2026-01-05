const API_URL = 'http://localhost:5000/api';
const PROBE_URL = 'http://localhost:3000';

let currentEditId = null;
let urlsData = [];
let statusData = {};

// Éléments DOM
const urlsGrid = document.getElementById('urlsGrid');
const urlModal = document.getElementById('urlModal');
const detailsModal = document.getElementById('detailsModal');
const urlForm = document.getElementById('urlForm');
const btnAddUrl = document.getElementById('btnAddUrl');
const btnCancel = document.getElementById('btnCancel');
const closeButtons = document.querySelectorAll('.close');

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    loadUrls();
    loadStats();
    loadProbeStatus();
    
    // Rafraîchir toutes les 10 secondes
    setInterval(() => {
        loadUrls();
        loadStats();
        loadProbeStatus();
    }, 10000);
});

// Event Listeners
btnAddUrl.addEventListener('click', () => openModal());
btnCancel.addEventListener('click', () => closeModal());

closeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.target.closest('.modal').style.display = 'none';
    });
});

window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

urlForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await saveUrl();
});

// Fonctions API
async function loadUrls() {
    try {
        const response = await fetch(`${API_URL}/urls`);
        urlsData = await response.json();
        renderUrlsGrid();
    } catch (error) {
        console.error('Erreur lors du chargement des URLs:', error);
    }
}

async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/stats`);
        const stats = await response.json();
        
        document.getElementById('totalUrls').textContent = stats.total;
        document.getElementById('activeUrls').textContent = stats.active;
        document.getElementById('remainingUrls').textContent = stats.remaining;
    } catch (error) {
        console.error('Erreur lors du chargement des stats:', error);
    }
}

async function loadProbeStatus() {
    try {
        const response = await fetch(`${PROBE_URL}/targets`);
        const data = await response.json();
        
        // Créer un map des statuts par URL
        statusData = {};
        if (data.targets) {
            data.targets.forEach(target => {
                statusData[target.url] = {
                    isUp: target.isUp,
                    name: target.name
                };
            });
        }
        
        renderUrlsGrid();
    } catch (error) {
        console.error('Erreur lors du chargement du statut:', error);
    }
}

async function saveUrl() {
    const name = document.getElementById('urlName').value;
    const url = document.getElementById('urlAddress').value;
    const active = document.getElementById('urlActive').checked;
    
    const data = { name, url, active };
    
    try {
        let response;
        if (currentEditId) {
            response = await fetch(`${API_URL}/urls/${currentEditId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(`${API_URL}/urls`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        }
        
        if (response.ok) {
            closeModal();
            loadUrls();
            loadStats();
        } else {
            const error = await response.json();
            alert(error.error || 'Erreur lors de l\'enregistrement');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur lors de l\'enregistrement');
    }
}

async function deleteUrl(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette URL ?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/urls/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadUrls();
            loadStats();
        }
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
    }
}

async function toggleUrl(id, currentActive) {
    try {
        const response = await fetch(`${API_URL}/urls/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ active: !currentActive })
        });
        
        if (response.ok) {
            loadUrls();
            loadStats();
        }
    } catch (error) {
        console.error('Erreur lors du toggle:', error);
    }
}

// Fonctions UI
function openModal(url = null) {
    currentEditId = url ? url.id : null;
    
    if (url) {
        document.getElementById('modalTitle').textContent = 'Modifier l\'URL';
        document.getElementById('urlName').value = url.name;
        document.getElementById('urlAddress').value = url.url;
        document.getElementById('urlActive').checked = url.active;
    } else {
        document.getElementById('modalTitle').textContent = 'Ajouter une URL';
        urlForm.reset();
    }
    
    urlModal.style.display = 'block';
}

function closeModal() {
    urlModal.style.display = 'none';
    currentEditId = null;
    urlForm.reset();
}

function renderUrlsGrid() {
    urlsGrid.innerHTML = '';
    
    // Créer 10 cards
    for (let i = 0; i < 10; i++) {
        const url = urlsData[i];
        const card = createUrlCard(url, i);
        urlsGrid.appendChild(card);
    }
}

function createUrlCard(url, index) {
    const card = document.createElement('div');
    card.className = 'url-card';
    
    if (!url) {
        card.classList.add('empty');
        card.innerHTML = '<span>➕</span>';
        card.addEventListener('click', () => openModal());
        return card;
    }
    
    // Déterminer le statut
    const status = statusData[url.url];
    const statusClass = status ? (status.isUp ? 'up' : 'down') : 'unknown';
    const statusText = status ? (status.isUp ? 'UP' : 'DOWN') : 'N/A';
    
    card.innerHTML = `
        <div class="status-badge ${statusClass}">${statusText}</div>
        <h3>${escapeHtml(url.name)}</h3>
        <div class="url-address">${escapeHtml(url.url)}</div>
        <div class="metrics">
            <div class="metric">
                <span class="metric-label">Statut</span>
                <span class="metric-value">${url.active ? '✅' : '⏸️'}</span>
            </div>
            <div class="metric">
                <span class="metric-label">ID</span>
                <span class="metric-value">#${url.id}</span>
            </div>
        </div>
        <div class="card-actions">
            <button class="btn-icon btn-edit" onclick="event.stopPropagation(); editUrl(${url.id})">✏️ Éditer</button>
            <button class="btn-icon btn-toggle" onclick="event.stopPropagation(); toggleUrl(${url.id}, ${url.active})">${url.active ? '⏸️' : '▶️'}</button>
            <button class="btn-icon btn-delete" onclick="event.stopPropagation(); deleteUrl(${url.id})">🗑️</button>
        </div>
    `;
    
    // Clic sur la card pour voir les détails
    card.addEventListener('click', () => showDetails(url));
    
    return card;
}

function editUrl(id) {
    const url = urlsData.find(u => u.id === id);
    if (url) {
        openModal(url);
    }
}

function showDetails(url) {
    const status = statusData[url.url];
    const statusClass = status ? (status.isUp ? 'up' : 'down') : 'unknown';
    const statusText = status ? (status.isUp ? '✅ UP' : '❌ DOWN') : '❓ N/A';
    
    document.getElementById('detailsTitle').textContent = url.name;
    document.getElementById('detailsContent').innerHTML = `
        <div class="details-grid">
            <div class="detail-item">
                <span class="detail-label">Statut Actuel</span>
                <span class="detail-value ${statusClass}">${statusText}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">URL</span>
                <span class="detail-value" style="font-size: 1rem; word-break: break-all;">${escapeHtml(url.url)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Surveillance</span>
                <span class="detail-value">${url.active ? '✅ Active' : '⏸️ Pause'}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">ID</span>
                <span class="detail-value">#${url.id}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Créée le</span>
                <span class="detail-value" style="font-size: 0.9rem;">${formatDate(url.createdAt)}</span>
            </div>
            ${url.updatedAt ? `
            <div class="detail-item">
                <span class="detail-label">Modifiée le</span>
                <span class="detail-value" style="font-size: 0.9rem;">${formatDate(url.updatedAt)}</span>
            </div>
            ` : ''}
        </div>
        <div style="margin-top: 30px; text-align: center;">
            <button class="btn-primary" onclick="editUrl(${url.id}); detailsModal.style.display='none';" style="margin-right: 10px;">✏️ Éditer</button>
            <button class="btn-secondary" onclick="detailsModal.style.display='none'">Fermer</button>
        </div>
    `;
    
    detailsModal.style.display = 'block';
}

// Utilitaires
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Exposer les fonctions globalement pour les onclick
window.editUrl = editUrl;
window.deleteUrl = deleteUrl;
window.toggleUrl = toggleUrl;

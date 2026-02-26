// wallhaven-api/app.js - Pixel Art por defecto + Paginación
class WallhavenApp {
    constructor() {
        this.apiKey = 'npwNPr7G6BqpQTcnKwywjXz1FQPit6H8';
        this.baseUrl = 'https://wallhaven.cc/api/v1';
        this.proxyUrl = 'https://api.allorigins.win/raw?url=';
        this.currentQuery = 'pixel art';
        this.currentPage = 1;
        this.init();
    }

    init() {
        this.bindEvents();
        this.search(); // Pixel art por defecto
    }

    bindEvents() {
        document.getElementById('searchBtn').addEventListener('click', () => this.search());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.search();
        });
    }

    async search(page = 1) {
        this.currentPage = page;
        document.getElementById('gallery').innerHTML = '<p>Cargando...</p>';
        
        const url = `${this.baseUrl}/search?q=${encodeURIComponent(this.currentQuery)}&page=${page}&purity=100&sorting=relevance`;
        const fullUrl = `${this.proxyUrl}${encodeURIComponent(url)}&apikey=${this.apiKey}`;

        try {
            const response = await fetch(fullUrl);
            const data = await response.json();
            
            if (data.data?.length > 0) {
                this.renderGallery(data.data);
                this.renderPagination(data.meta?.last_page || 50);
            } else {
                document.getElementById('gallery').innerHTML = '<p>No hay resultados.</p>';
            }
        } catch (error) {
            console.error(error);
            document.getElementById('gallery').innerHTML = '<p>Error de conexión.</p>';
        }
    }

    renderGallery(wallpapers) {
        const gallery = document.getElementById('gallery');
        gallery.innerHTML = wallpapers.map(wp => `
            <div class="wallpaper-card" data-id="${wp.id}">
                <img src="${wp.thumbs.small}" alt="Wallpaper">
                <p>${wp.width}x${wp.height}</p>
            </div>
        `).join('');
        
        // Event listeners para detalles
        document.querySelectorAll('.wallpaper-card').forEach(card => {
            card.addEventListener('click', () => this.showDetail(card.dataset.id));
        });
    }

    renderPagination(totalPages) {
        const pagination = document.getElementById('pagination');
        let pages = '';
        const maxVisible = 5;
        const start = Math.max(1, this.currentPage - 2);
        const end = Math.min(totalPages, start + maxVisible - 1);

        pages += `<button class="page-btn" ${this.currentPage === 1 ? 'disabled' : ''} onclick="app.changePage(${Math.max(1, this.currentPage - 1)})">←</button>`;
        
        for (let i = start; i <= end; i++) {
            pages += `<button class="page-btn ${i === this.currentPage ? 'active' : ''}" onclick="app.changePage(${i})">${i}</button>`;
        }
        
        pages += `<button class="page-btn" ${this.currentPage === totalPages ? 'disabled' : ''} onclick="app.changePage(${Math.min(totalPages, this.currentPage + 1)})">→</button>`;
        pagination.innerHTML = pages;
    }

    changePage(page) {
        this.search(page);
    }

    async showDetail(id) {
        const modal = document.getElementById('detailModal');
        const content = document.getElementById('detailContent');
        content.innerHTML = '<p>Cargando...</p>';
        modal.style.display = 'flex';

        const url = `${this.baseUrl}/w/${id}`;
        const fullUrl = `${this.proxyUrl}${encodeURIComponent(url)}&apikey=${this.apiKey}`;

        try {
            const response = await fetch(fullUrl);
            const data = await response.json();
            const wp = data.data;

            content.innerHTML = `
                <span class="close">&times;</span>
                <img src="${wp.path}" alt="Wallpaper">
                <h3>${wp.width}x${wp.height} | ${this.formatFileSize(wp.file_size)}</h3>
                <h4>Tags:</h4>
                <ul>${wp.tags.map(tag => `<li>${tag.name}</li>`).join('')}</ul>
                <h4>Colores:</h4>
                <div class="color-palette">
                    ${wp.colors.map(color => `<div class="color-swatch" style="background-color:${color};"></div>`).join('')}
                </div>
                <a href="${wp.path}" target="_blank" class="download-btn">Descargar</a>
            `;
            
            document.querySelector('.close').onclick = () => modal.style.display = 'none';
        } catch (error) {
            content.innerHTML = '<p>Error al cargar detalles.</p>';
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

let app; // Global para paginación
document.addEventListener('DOMContentLoaded', () => {
    app = new WallhavenApp();
});

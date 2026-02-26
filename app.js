// app.js
class GitHubPortfolio {
    constructor() {
        // Cambia por tu usuario GitHub. Para pruebas: 'microsoft' o 'google'
        this.username = 'Javier-HF'; 
        this.baseUrl = 'https://api.github.com/users';
        this.init();
    }

    async init() {
        try {
            await Promise.all([
                this.loadProfile(),
                this.loadRepos(),
                this.loadFollowers()
            ]);
            this.removeLoading();
        } catch (error) {
            console.error('Error cargando datos:', error);
            document.body.innerHTML = '<div style="text-align:center;padding:50px;"><h2>Error de conexión</h2><p>Verifica tu conexión o prueba con otro usuario.</p></div>';
        }
    }

    async apiCall(endpoint) {
        const response = await fetch(endpoint);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return await response.json();
    }

    async loadProfile() {
        const data = await this.apiCall(`${this.baseUrl}/${this.username}`);
        
        document.getElementById('avatar').src = data.avatar_url;
        document.getElementById('avatar').alt = `${data.login} avatar`;
        document.getElementById('name').textContent = data.name || data.login;
        document.getElementById('bio').textContent = data.bio || 'No hay biografía disponible.';
        document.getElementById('location').textContent = data.location || 'Ubicación no especificada';
        document.getElementById('profile-link').href = data.html_url;
    }

    async loadRepos() {
        // Endpoint con parámetros obligatorios: sort=updated, per_page=6, type=owner, direction=desc
        const params = new URLSearchParams({
            sort: 'updated',
            per_page: 6,
            type: 'owner',
            direction: 'desc'
        });
        
        const data = await this.apiCall(`${this.baseUrl}/${this.username}/repos?${params}`);
        
        const container = document.getElementById('repos-list');
        data.forEach(repo => {
            const card = document.createElement('div');
            card.className = 'repo-card';
            card.innerHTML = `
                <h4><a href="${repo.html_url}" target="_blank">${repo.name}</a></h4>
                <p>${repo.description || 'Sin descripción'}</p>
                <div class="repo-stats">
                    <span>⭐ ${repo.stargazers_count}</span>
                    <span> ${repo.forks_count}</span>
                    <span> ${repo.language || 'N/A'}</span>
                </div>
                ${repo.updated_at ? `<small>Actualizado: ${new Date(repo.updated_at).toLocaleDateString('es-ES')}</small>` : ''}
            `;
            container.appendChild(card);
        });
    }

    async loadFollowers() {
        // Endpoint followers, limit 5 implícito por per_page
        const params = new URLSearchParams({ per_page: 5 });
        const data = await this.apiCall(`${this.baseUrl}/${this.username}/followers?${params}`);
        
        const container = document.getElementById('followers-list');
        data.forEach(follower => {
            const avatar = document.createElement('img');
            avatar.src = follower.avatar_url;
            avatar.alt = `${follower.login} avatar`;
            avatar.title = `@${follower.login}`;
            avatar.className = 'follower-avatar';
            container.appendChild(avatar);
        });

        // Mostrar total de seguidores
        const totalFollowers = document.querySelector('#community-section p');
        totalFollowers.innerHTML = `<strong>${data.length}+</strong> seguidores activos`;
    }

    removeLoading() {
        document.querySelectorAll('.loading').forEach(el => {
            el.classList.remove('loading');
        });
    }
}

// Inicializar al cargar DOM
document.addEventListener('DOMContentLoaded', () => {
    new GitHubPortfolio();
});

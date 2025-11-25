class MuralRecados {
    constructor() {
        this.apiUrl = 'php/api.php';
        this.editingId = null;
        this.isLoading = false;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadMessages();
    }

    setupEventListeners() {

        document.getElementById('submit-btn').addEventListener('click', () => this.handleSubmit());
        document.getElementById('cancel-btn').addEventListener('click', () => this.cancelEdit());

        document.getElementById('message-title').addEventListener('input', (e) => {
            document.getElementById('title-counter').textContent = e.target.value.length;
        });

        document.getElementById('message-content').addEventListener('input', (e) => {
            document.getElementById('content-counter').textContent = e.target.value.length;
        });


        document.getElementById('message-title').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                document.getElementById('message-content').focus();
            }
        });
    }

    async loadMessages() {
        try {
            this.showLoading(true);
            const response = await fetch(`${this.apiUrl}?action=readAll`);

            if (!response.ok) throw new Error('Erro ao carregar mensagens');

            const messages = await response.json();
            this.renderMessages(messages);
        } catch (error) {
            console.error('Erro:', error);
            this.showError('Erro ao carregar mensagens. Tente novamente.');
        } finally {
            this.showLoading(false);
        }
    }

    renderMessages(messages) {
        const grid = document.getElementById('messages-grid');
        const emptyState = document.getElementById('empty-state');
        const counter = document.getElementById('total-messages');

        counter.textContent = messages.length;

        if (messages.length === 0) {
            grid.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        grid.style.display = 'grid';
        emptyState.style.display = 'none';

        grid.innerHTML = messages.map(msg => this.createMessageCard(msg)).join('');


        setTimeout(() => {
            messages.forEach(msg => {
                document.getElementById(`edit-${msg.id}`)?.addEventListener('click', () => this.editMessage(msg));
                document.getElementById(`delete-${msg.id}`)?.addEventListener('click', () => this.deleteMessage(msg.id));
                document.getElementById(`fav-${msg.id}`)?.addEventListener('click', () => this.toggleFavorite(msg.id, msg.status));
            });
        }, 10);
    }

    createMessageCard(message) {
        const isFavorite = parseInt(message.status) === 1;
        const date = new Date(message.data_criacao);
        const formattedDate = date.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        return `
            <div class="message-card ${isFavorite ? 'favorite' : ''}">
                <div class="message-header">
                    <h3 class="message-title">${this.escapeHtml(message.titulo)}</h3>
                    <button 
                        id="fav-${message.id}" 
                        class="favorite-btn ${isFavorite ? 'active' : ''}"
                        title="${isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}"
                    >
                        <i class="${isFavorite ? 'fas' : 'far'} fa-star"></i>
                    </button>
                </div>
                <div class="message-body">
                    <p class="message-content">${this.escapeHtml(message.mensagem)}</p>
                    <div class="message-date">
                        <i class="far fa-calendar-alt"></i>
                        ${formattedDate}
                    </div>
                    <div class="message-actions">
                        <button id="edit-${message.id}" class="btn-edit">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button id="delete-${message.id}" class="btn-delete">
                            <i class="fas fa-trash-alt"></i> Excluir
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    validateForm() {
        const title = document.getElementById('message-title').value.trim();
        const content = document.getElementById('message-content').value.trim();
        let isValid = true;

        document.querySelectorAll('.error-message').forEach(el => el.classList.remove('show'));
        document.querySelectorAll('.input-group input, .input-group textarea').forEach(el => el.classList.remove('error'));


        if (!title) {
            this.showFieldError('title', 'O título é obrigatório');
            isValid = false;
        } else if (title.length > 100) {
            this.showFieldError('title', 'O título deve ter no máximo 100 caracteres');
            isValid = false;
        }


        if (!content) {
            this.showFieldError('content', 'A mensagem é obrigatória');
            isValid = false;
        } else if (content.length > 500) {
            this.showFieldError('content', 'A mensagem deve ter no máximo 500 caracteres');
            isValid = false;
        }

        return isValid;
    }

    showFieldError(field, message) {
        const errorEl = document.getElementById(`${field}-error`);
        const inputEl = document.getElementById(`message-${field === 'title' ? 'title' : 'content'}`);

        errorEl.textContent = message;
        errorEl.classList.add('show');
        inputEl.classList.add('error');
    }

    async handleSubmit() {
        if (!this.validateForm() || this.isLoading) return;

        const title = document.getElementById('message-title').value.trim();
        const content = document.getElementById('message-content').value.trim();

        this.setLoading(true);

        try {
            const action = this.editingId ? 'update' : 'create';
            const data = {
                titulo: title,
                mensagem: content
            };

            if (this.editingId) data.id = this.editingId;

            const response = await fetch(`${this.apiUrl}?action=${action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (!response.ok) throw new Error('Erro ao salvar mensagem');

            await this.loadMessages();
            this.clearForm();
            this.showSuccess(this.editingId ? 'Mensagem atualizada com sucesso!' : 'Mensagem publicada com sucesso!');
        } catch (error) {
            console.error('Erro:', error);
            this.showError('Erro ao salvar mensagem. Tente novamente.');
        } finally {
            this.setLoading(false);
        }
    }

    editMessage(message) {
        this.editingId = message.id;
        document.getElementById('message-title').value = message.titulo;
        document.getElementById('message-content').value = message.mensagem;

        document.getElementById('title-counter').textContent = message.titulo.length;
        document.getElementById('content-counter').textContent = message.mensagem.length;

        document.getElementById('form-title').innerHTML = '<i class="fas fa-edit"></i><span>Editar Mensagem</span>';
        document.getElementById('submit-btn').innerHTML = '<i class="fas fa-save"></i><span>Atualizar Mensagem</span>';
        document.getElementById('cancel-btn').style.display = 'flex';

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    cancelEdit() {
        this.clearForm();
    }

    clearForm() {
        this.editingId = null;
        document.getElementById('message-title').value = '';
        document.getElementById('message-content').value = '';
        document.getElementById('title-counter').textContent = '0';
        document.getElementById('content-counter').textContent = '0';

        document.querySelectorAll('.error-message').forEach(el => el.classList.remove('show'));
        document.querySelectorAll('.input-group input, .input-group textarea').forEach(el => el.classList.remove('error'));

        document.getElementById('form-title').innerHTML = '<i class="fas fa-plus-circle"></i><span>Nova Mensagem</span>';
        document.getElementById('submit-btn').innerHTML = '<i class="fas fa-save"></i><span>Publicar Mensagem</span>';
        document.getElementById('cancel-btn').style.display = 'none';
    }

    async deleteMessage(id) {
        if (!confirm('Tem certeza que deseja excluir esta mensagem?')) return;

        this.setLoading(true);

        try {
            const response = await fetch(`${this.apiUrl}?action=delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });

            if (!response.ok) throw new Error('Erro ao excluir mensagem');

            await this.loadMessages();
            this.showSuccess('Mensagem excluída com sucesso!');
        } catch (error) {
            console.error('Erro:', error);
            this.showError('Erro ao excluir mensagem. Tente novamente.');
        } finally {
            this.setLoading(false);
        }
    }

    async toggleFavorite(id, currentStatus) {
        this.setLoading(true);

        try {
            const newStatus = parseInt(currentStatus) === 1 ? 0 : 1;

            const response = await fetch(`${this.apiUrl}?action=toggleFavorite`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus })
            });

            if (!response.ok) throw new Error('Erro ao atualizar favorito');

            await this.loadMessages();
        } catch (error) {
            console.error('Erro:', error);
            this.showError('Erro ao atualizar favorito. Tente novamente.');
        } finally {
            this.setLoading(false);
        }
    }

    setLoading(loading) {
        this.isLoading = loading;
        const submitBtn = document.getElementById('submit-btn');
        const cancelBtn = document.getElementById('cancel-btn');

        submitBtn.disabled = loading;
        cancelBtn.disabled = loading;

        if (loading) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Processando...</span>';
        } else {
            const text = this.editingId ? 'Atualizar Mensagem' : 'Publicar Mensagem';
            submitBtn.innerHTML = `<i class="fas fa-save"></i><span>${text}</span>`;
        }
    }

    showLoading(show) {
        document.getElementById('loading-indicator').style.display = show ? 'block' : 'none';
        document.getElementById('messages-grid').style.display = show ? 'none' : 'grid';
    }

    showSuccess(message) {
        alert(message);
    }

    showError(message) {
        alert(message);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

function initDarkMode() {
    const button = document.getElementById('dark-mode-toggle');
    const savedMode = localStorage.getItem('dark-mode');

    if (savedMode === 'enabled') {
        document.body.classList.add('dark-mode');
        button.textContent = '☀️';
    }

    button.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');

        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('dark-mode', 'enabled');
            button.textContent = '☀️';
        } else {
            localStorage.removeItem('dark-mode');
            button.textContent = '🌙';
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initDarkMode();
    new MuralRecados();
});



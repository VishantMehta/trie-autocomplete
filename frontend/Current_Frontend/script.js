class AutocompleteSearch {
    constructor() {
        this.apiUrl = 'http://localhost:5000/suggestions';
        this.suggestions = [];
        this.activeIndex = -1;
        this.isLoading = false;

        this.initElements();
        this.bindEvents();
    }

    initElements() {
        this.searchInput = document.getElementById('search-input');
        this.searchIcon = document.querySelector('.search-icon');
        this.loadingSpinner = document.querySelector('.loading-spinner');
        this.suggestionsDropdown = document.getElementById('suggestions-dropdown');
        this.suggestionsList = document.getElementById('suggestions-listbox');
        this.errorMessage = document.getElementById('error-message');
        this.keyboardHints = document.getElementById('keyboard-hints');
        this.searchContainer = document.querySelector('.search-container');
    }

    bindEvents() {
        this.searchInput.addEventListener('input', (e) => this.handleInput(e));
        this.searchInput.addEventListener('keydown', (e) => this.handleKeyDown(e));
        this.searchInput.addEventListener('focus', () => this.handleFocus());
        this.searchInput.addEventListener('blur', (e) => this.handleBlur(e));

        document.addEventListener('click', (e) => {
            if (!this.searchContainer.contains(e.target)) {
                this.hideSuggestions();
            }
        });
    }

    handleInput(e) {
        const query = e.target.value;
        this.fetchSuggestions(query); // instantly fetch on every keystroke
    }

    handleKeyDown(e) {
        if (!this.suggestions.length) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                this.activeIndex = this.activeIndex < this.suggestions.length - 1
                    ? this.activeIndex + 1
                    : 0;
                this.updateActiveItem();
                break;

            case 'ArrowUp':
                e.preventDefault();
                this.activeIndex = this.activeIndex > 0
                    ? this.activeIndex - 1
                    : this.suggestions.length - 1;
                this.updateActiveItem();
                break;

            case 'Enter':
                if (this.activeIndex >= 0) {
                    e.preventDefault();
                    this.selectSuggestion(this.suggestions[this.activeIndex]);
                }
                break;

            case 'Escape':
                this.hideSuggestions();
                this.searchInput.blur();
                break;
        }
    }

    handleFocus() {
        if (this.suggestions.length > 0) {
            this.showSuggestions();
        }
    }

    handleBlur() {
        setTimeout(() => {
            if (!this.searchContainer.contains(document.activeElement)) {
                this.hideSuggestions();
            }
        }, 150);
    }

    async fetchSuggestions(query) {
        if (!query.trim()) {
            this.suggestions = [];
            this.hideSuggestions();
            return;
        }

        this.setLoading(true);
        this.hideError();

        try {
            const response = await fetch(`${this.apiUrl}?prefix=${encodeURIComponent(query)}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log("Backend response:", data); // <-- log for debugging

            this.suggestions = data.suggestions || [];
            this.activeIndex = -1;

            if (this.suggestions.length > 0) {
                this.renderSuggestions(query);
                this.showSuggestions();
            } else {
                this.hideSuggestions();
            }

        } catch (error) {
            console.error('API Error:', error);
            this.showError('Failed to fetch suggestions');
            this.suggestions = [];
        } finally {
            this.setLoading(false);
        }
    }

    renderSuggestions(query) {
        this.suggestionsList.innerHTML = '';

        this.suggestions.forEach((suggestion, index) => {
            const li = document.createElement('li');
            li.setAttribute('role', 'option');
            li.setAttribute('id', `suggestion-${index}`);
            li.setAttribute('aria-selected', 'false');

            const button = document.createElement('button');
            button.className = 'suggestion-item';
            button.style.animationDelay = `${index * 0.03}s`;

            button.addEventListener('click', () => this.selectSuggestion(suggestion));

            const content = document.createElement('div');
            content.className = 'suggestion-content';

            const icon = document.createElement('svg');
            icon.className = 'suggestion-icon';
            icon.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            icon.setAttribute('fill', 'none');
            icon.setAttribute('viewBox', '0 0 24 24');
            icon.setAttribute('stroke', 'currentColor');
            icon.innerHTML = `
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            `;

            const text = document.createElement('span');
            text.innerHTML = this.highlightMatch(suggestion, query);

            content.appendChild(icon);
            content.appendChild(text);
            button.appendChild(content);
            li.appendChild(button);

            this.suggestionsList.appendChild(li);
        });

        this.updateAriaAttributes();
    }

    highlightMatch(text, query) {
        const index = text.toLowerCase().indexOf(query.toLowerCase());
        if (index === -1) return text;

        return text.substring(0, index) +
            `<span class="highlight">${text.substring(index, index + query.length)}</span>` +
            text.substring(index + query.length);
    }

    selectSuggestion(suggestion) {
        this.searchInput.value = suggestion;
        this.hideSuggestions();
        this.searchInput.blur();
    }

    updateActiveItem() {
        const items = this.suggestionsList.querySelectorAll('.suggestion-item');

        items.forEach((item, index) => {
            const li = item.parentElement;
            if (index === this.activeIndex) {
                item.classList.add('active');
                li.setAttribute('aria-selected', 'true');
                this.searchInput.setAttribute('aria-activedescendant', `suggestion-${index}`);
                item.scrollIntoView({ block: 'nearest' });
            } else {
                item.classList.remove('active');
                li.setAttribute('aria-selected', 'false');
            }
        });

        if (this.activeIndex === -1) {
            this.searchInput.removeAttribute('aria-activedescendant');
        }
    }

    showSuggestions() {
        this.suggestionsDropdown.classList.remove('hidden');
        this.keyboardHints.classList.remove('hidden');

        this.suggestionsDropdown.offsetHeight; // force reflow

        this.suggestionsDropdown.classList.add('visible');
        this.keyboardHints.classList.add('visible');

        this.updateAriaAttributes();
    }

    hideSuggestions() {
        this.suggestionsDropdown.classList.remove('visible');
        this.keyboardHints.classList.remove('visible');

        setTimeout(() => {
            this.suggestionsDropdown.classList.add('hidden');
            this.keyboardHints.classList.add('hidden');
        }, 200);

        this.activeIndex = -1;
        this.searchInput.removeAttribute('aria-activedescendant');
        this.updateAriaAttributes();
    }

    setLoading(loading) {
        this.isLoading = loading;

        if (loading) {
            this.searchIcon.classList.add('hidden');
            this.loadingSpinner.classList.remove('hidden');
        } else {
            this.searchIcon.classList.remove('hidden');
            this.loadingSpinner.classList.add('hidden');
        }
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.classList.remove('hidden');
        this.suggestionsList.classList.add('hidden');
        this.showSuggestions();
    }

    hideError() {
        this.errorMessage.classList.add('hidden');
        this.suggestionsList.classList.remove('hidden');
    }

    updateAriaAttributes() {
        const isExpanded = this.suggestions.length > 0 && !this.suggestionsDropdown.classList.contains('hidden');
        this.searchContainer.setAttribute('aria-expanded', isExpanded.toString());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AutocompleteSearch();
});

// ===== RENDER MODULE =====
const Render = (() => {

  const renderCard = (user) => {
    const isFav = State.isFavorite(user.id);
    const genderClass = user.gender === 'female' ? 'female' : '';
    const genderLabel = user.gender === 'female' ? 'FEMALE' : 'MALE';

    return `
      <article class="card" data-id="${Utils.escapeHtml(user.id)}">
        <div class="card-header ${genderClass}">
          <button class="fav-btn ${isFav ? 'active' : ''}" data-fav="${Utils.escapeHtml(user.id)}" title="Додати до обраних">
            <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          <img class="card-avatar" src="${Utils.escapeHtml(user.photoMedium)}" alt="${Utils.escapeHtml(user.fullName)}" loading="lazy" />
          <div class="card-name">${Utils.escapeHtml(user.fullName)}</div>
          <span class="card-gender-badge">${genderLabel}</span>
        </div>
        <div class="card-body">
          <div class="card-info ${genderClass ? 'female-icon' : ''}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            <span>Мені ${Utils.escapeHtml(String(user.age))} р.</span>
          </div>
          <div class="card-info">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
            </svg>
            <span>${Utils.escapeHtml(user.email)}</span>
          </div>
          <div class="card-info">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.56a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16z"/>
            </svg>
            <span>${Utils.escapeHtml(user.phone)}</span>
          </div>
          <div class="card-info">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            <span>${Utils.escapeHtml(user.location)}</span>
          </div>
        </div>
      </article>`;
  };

  const renderCards = (users) => {
    const grid = document.getElementById('cardsGrid');
    const state = State.get();

    grid.className = `cards-grid${state.viewMode === 'list' ? ' list-mode' : ''}`;

    if (users.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <h3>Нікого не знайдено</h3>
          <p>Спробуйте змінити фільтри або пошуковий запит</p>
        </div>`;
      return;
    }

    grid.innerHTML = users.map(renderCard).join('');
  };

  const renderPagination = (currentPage, totalPages, loadedPages) => {
    const wrap = document.getElementById('pagination');
    const pages = Utils.buildPageNumbers(currentPage, totalPages);

    wrap.innerHTML = `
      <button class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>‹</button>
      ${pages.map(p => p === '...'
        ? `<span class="page-dots">…</span>`
        : `<button class="page-btn ${p === currentPage ? 'active' : ''} ${loadedPages.has(p) && p !== currentPage ? 'loaded' : ''}"
            data-page="${p}">${p}</button>`
      ).join('')}
      <button class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>›</button>
    `;
  };

  const updateStats = (count) => {
    document.getElementById('totalCount').textContent = count;
  };

  const updateFavoritesCount = () => {
    document.getElementById('favoritesCount').textContent =
      `${State.getFavoritesCount()} друзів збережено`;
  };

  return { renderCards, renderPagination, updateStats, updateFavoritesCount };
})();

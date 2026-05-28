// ===== APP MODULE =====
const App = (() => {

  // ---- AUTH INIT ----
  const initAuth = () => {
    const overlay = document.getElementById('authOverlay');
    const appEl = document.getElementById('app');

    const user = Auth.getCurrentUser();
    if (user) {
      showApp(user);
    } else {
      overlay.classList.remove('hidden');
      appEl.classList.add('hidden');
    }

    // Tab switching
    document.getElementById('loginTab').addEventListener('click', () => switchTab('login'));
    document.getElementById('registerTab').addEventListener('click', () => switchTab('register'));

    // Login
    document.getElementById('loginBtn').addEventListener('click', () => {
      const username = document.getElementById('loginUsername').value.trim();
      const password = document.getElementById('loginPassword').value;
      const err = document.getElementById('loginError');
      const result = Auth.login(username, password);
      if (result.success) {
        overlay.classList.add('hidden');
        showApp(result.user);
      } else {
        err.textContent = result.error;
      }
    });

    // Register
    document.getElementById('registerBtn').addEventListener('click', () => {
      const name = document.getElementById('regName').value.trim();
      const username = document.getElementById('regUsername').value.trim();
      const password = document.getElementById('regPassword').value;
      const err = document.getElementById('registerError');
      const result = Auth.register(name, username, password);
      if (result.success) {
        overlay.classList.add('hidden');
        showApp(result.user);
      } else {
        err.textContent = result.error;
      }
    });

    // Enter key support
    ['loginUsername','loginPassword'].forEach(id => {
      document.getElementById(id).addEventListener('keydown', e => {
        if (e.key === 'Enter') document.getElementById('loginBtn').click();
      });
    });
    ['regName','regUsername','regPassword'].forEach(id => {
      document.getElementById(id).addEventListener('keydown', e => {
        if (e.key === 'Enter') document.getElementById('registerBtn').click();
      });
    });

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
      Auth.logout();
      overlay.classList.remove('hidden');
      appEl.classList.add('hidden');
      State.set({ allUsers: [], loadedApiPages: new Set(), displayPage: 1 });
    });
  };

  const switchTab = (tab) => {
    document.getElementById('loginTab').classList.toggle('active', tab === 'login');
    document.getElementById('registerTab').classList.toggle('active', tab === 'register');
    document.getElementById('loginForm').classList.toggle('hidden', tab !== 'login');
    document.getElementById('registerForm').classList.toggle('hidden', tab !== 'register');
    document.getElementById('loginError').textContent = '';
    document.getElementById('registerError').textContent = '';
  };

  const showApp = (user) => {
    document.getElementById('app').classList.remove('hidden');
    document.getElementById('userGreeting').textContent = `Привіт, ${user.name || user.username}!`;
    initApp();
  };

  // ---- MAIN APP INIT ----
  const initApp = () => {
    const urlState = UrlSync.readState();
    State.set({
      filters: urlState.filters,
      sort: urlState.sort,
      displayPage: urlState.page,
    });

    Filters.applyFiltersToUI(State.get().filters);
    Filters.applySortToUI(State.get().sort);
    Render.updateFavoritesCount();

    bindEvents();
    loadAndRender(urlState.page);
  };

  // ---- LOAD DATA & RENDER ----
  const loadAndRender = async (apiPage = 1) => {
    const state = State.get();
    if (state.isLoading) return;

    // Show loader only first time
    if (state.allUsers.length === 0) {
      showLoader(true);
    }

    State.set({ isLoading: true, error: null });
    hideError();

    try {
      // Fetch pages we haven't loaded
      const pagesToLoad = getPagesToEnsure(apiPage);
      for (const p of pagesToLoad) {
        if (!state.loadedApiPages.has(p)) {
          const users = await API.fetchPage(p);
          state.allUsers.push(...users);
          state.loadedApiPages.add(p);
        }
      }
      State.set({ allUsers: state.allUsers, loadedApiPages: state.loadedApiPages });
    } catch (err) {
      State.set({ isLoading: false, error: err.message });
      showError(err.message);
      showLoader(false);
      return;
    }

    State.set({ isLoading: false });
    showLoader(false);
    applyAndRender();
  };

  const getPagesToEnsure = (displayPage) => {
    // We want displayPage (1-indexed display maps to api page 1)
    // Each API page = 30 users, display page = 30 users
    // so display page == api page
    const needed = [displayPage];
    return needed;
  };

  const applyAndRender = () => {
    const state = State.get();
    let users = [...state.allUsers];

    if (state.showFavoritesOnly) {
      users = users.filter(u => State.isFavorite(u.id));
    }

    users = Utils.filterUsers(users, state.filters);
    users = Utils.sortUsers(users, state.sort);

    const totalFiltered = users.length;
    const perPage = state.displayPerPage;
    const totalPages = Math.max(1, Math.ceil(totalFiltered / perPage));
    const page = Math.min(state.displayPage, totalPages);

    const pageUsers = Utils.paginate(users, page, perPage);

    Render.renderCards(pageUsers);
    Render.updateStats(totalFiltered);
    Render.renderPagination(page, totalPages, state.loadedApiPages);
    Render.updateFavoritesCount();

    UrlSync.pushState(state.filters, state.sort, page);
  };

  // ---- EVENTS ----
  const bindEvents = () => {
    // Search with debounce
    const debouncedSearch = Utils.debounce((value) => {
      State.set({ filters: { ...State.get().filters, search: value }, displayPage: 1 });
      applyAndRender();
    }, 300);

    document.getElementById('searchInput').addEventListener('input', (e) => {
      const val = e.target.value;
      document.getElementById('searchClear').classList.toggle('hidden', !val);
      debouncedSearch(val);
    });

    document.getElementById('searchClear').addEventListener('click', () => {
      document.getElementById('searchInput').value = '';
      document.getElementById('searchClear').classList.add('hidden');
      State.set({ filters: { ...State.get().filters, search: '' }, displayPage: 1 });
      applyAndRender();
    });

    // Filter inputs with debounce
    const debouncedFilter = Utils.debounce(() => {
      State.set({ filters: Filters.readFilters(), displayPage: 1 });
      applyAndRender();
    }, 400);

    // Numeric / text inputs
    ['ageMin','ageMax','birthYear','locationFilter','emailFilter'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', debouncedFilter);
        el.addEventListener('input', debouncedFilter);
      }
    });
    // Gender radios
    document.querySelectorAll('input[name="gender"]').forEach(el => {
      el.addEventListener('change', debouncedFilter);
    });

    // Sort buttons
    document.querySelectorAll('.sort-btn[data-sort]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sort = btn.dataset.sort;
        State.set({ sort, displayPage: 1 });
        Filters.applySortToUI(sort);
        applyAndRender();
      });
    });

    // Reset filters
    document.getElementById('resetFilters').addEventListener('click', () => {
      Filters.resetFiltersUI();
      State.set({
        filters: { search:'', gender:'', ageMin:'', ageMax:'', birthYear:'', location:'', email:'' },
        displayPage: 1,
        showFavoritesOnly: false,
      });
      document.getElementById('searchClear').classList.add('hidden');
      document.getElementById('showFavoritesBtn').style.display = '';
      document.getElementById('showAllBtn').style.display = 'none';
      applyAndRender();
    });

    // View toggle
    document.getElementById('gridView').addEventListener('click', () => {
      State.set({ viewMode: 'grid' });
      document.getElementById('gridView').classList.add('active');
      document.getElementById('listView').classList.remove('active');
      applyAndRender();
    });
    document.getElementById('listView').addEventListener('click', () => {
      State.set({ viewMode: 'list' });
      document.getElementById('listView').classList.add('active');
      document.getElementById('gridView').classList.remove('active');
      applyAndRender();
    });

    // Pagination (event delegation)
    document.getElementById('pagination').addEventListener('click', async (e) => {
      const btn = e.target.closest('.page-btn[data-page]');
      if (!btn || btn.disabled) return;
      const page = parseInt(btn.dataset.page, 10);
      if (isNaN(page)) return;
      State.set({ displayPage: page });
      await loadAndRender(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Favorites heart buttons (event delegation)
    document.getElementById('cardsGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('.fav-btn[data-fav]');
      if (!btn) return;
      const userId = btn.dataset.fav;
      State.toggleFavorite(userId);
      btn.classList.toggle('active');
      const svgPath = btn.querySelector('svg');
      if (svgPath) svgPath.setAttribute('fill', State.isFavorite(userId) ? 'currentColor' : 'none');
      Render.updateFavoritesCount();
    });

    // Favorites filter
    document.getElementById('showFavoritesBtn').addEventListener('click', () => {
      State.set({ showFavoritesOnly: true, displayPage: 1 });
      document.getElementById('showFavoritesBtn').style.display = 'none';
      document.getElementById('showAllBtn').style.display = '';
      applyAndRender();
    });
    document.getElementById('showAllBtn').addEventListener('click', () => {
      State.set({ showFavoritesOnly: false, displayPage: 1 });
      document.getElementById('showAllBtn').style.display = 'none';
      document.getElementById('showFavoritesBtn').style.display = '';
      applyAndRender();
    });

    // Retry button
    document.getElementById('retryBtn').addEventListener('click', () => {
      loadAndRender(State.get().displayPage);
    });

    // Mobile sidebar toggle
    const sidebar = document.getElementById('sidebar');
    document.getElementById('mobileFilterToggle').addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('open');
    });
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('open') &&
          !sidebar.contains(e.target) &&
          e.target.id !== 'mobileFilterToggle') {
        sidebar.classList.remove('open');
      }
    });

    // History popstate
    window.addEventListener('popstate', (e) => {
      if (e.state) {
        State.set({ filters: e.state.filters, sort: e.state.sort, displayPage: e.state.page });
        Filters.applyFiltersToUI(e.state.filters);
        Filters.applySortToUI(e.state.sort);
        loadAndRender(e.state.page);
      }
    });

    // Infinite scroll
    const sentinel = document.getElementById('scrollSentinel');
    const observer = new IntersectionObserver(async (entries) => {
      if (entries[0].isIntersecting && !State.get().isLoading) {
        const state = State.get();
        const nextPage = state.displayPage + 1;
        const totalApiPages = API.getTotalPages();
        if (nextPage <= totalApiPages) {
          State.set({ displayPage: nextPage });
          await loadAndRender(nextPage);
        }
      }
    }, { rootMargin: '200px' });
    observer.observe(sentinel);
  };

  // ---- UI HELPERS ----
  const showLoader = (show) => {
    document.getElementById('loader').style.display = show ? '' : 'none';
    document.getElementById('cardsGrid').style.display = show ? 'none' : '';
    document.getElementById('paginationWrap').style.display = show ? 'none' : '';
  };

  const showError = (msg) => {
    const banner = document.getElementById('errorBanner');
    document.getElementById('errorText').textContent = msg;
    banner.classList.remove('hidden');
  };

  const hideError = () => {
    document.getElementById('errorBanner').classList.add('hidden');
  };

  // ---- BOOT ----
  const boot = () => {
    document.addEventListener('DOMContentLoaded', () => {
      initAuth();
    });
  };

  return { boot };
})();

App.boot();

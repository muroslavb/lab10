// ===== FILTERS MODULE =====
const Filters = (() => {

  const readFilters = () => ({
    search: document.getElementById('searchInput').value.trim(),
    gender: document.querySelector('input[name="gender"]:checked')?.value || '',
    ageMin: document.getElementById('ageMin').value.trim(),
    ageMax: document.getElementById('ageMax').value.trim(),
    birthYear: document.getElementById('birthYear').value.trim(),
    location: document.getElementById('locationFilter').value.trim(),
    email: document.getElementById('emailFilter').value.trim(),
  });

  const applyFiltersToUI = (filters) => {
    document.getElementById('searchInput').value = filters.search || '';
    const genderRadio = document.querySelector(`input[name="gender"][value="${filters.gender || ''}"]`);
    if (genderRadio) genderRadio.checked = true;
    document.getElementById('ageMin').value = filters.ageMin || '';
    document.getElementById('ageMax').value = filters.ageMax || '';
    document.getElementById('birthYear').value = filters.birthYear || '';
    document.getElementById('locationFilter').value = filters.location || '';
    document.getElementById('emailFilter').value = filters.email || '';
  };

  const applySortToUI = (sort) => {
    document.querySelectorAll('.sort-btn[data-sort]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sort === sort);
    });
  };

  const resetFiltersUI = () => {
    document.getElementById('searchInput').value = '';
    document.querySelector('input[name="gender"][value=""]').checked = true;
    document.getElementById('ageMin').value = '';
    document.getElementById('ageMax').value = '';
    document.getElementById('birthYear').value = '';
    document.getElementById('locationFilter').value = '';
    document.getElementById('emailFilter').value = '';
  };

  return { readFilters, applyFiltersToUI, applySortToUI, resetFiltersUI };
})();

// ===== UTILS MODULE (pure functions) =====
const Utils = (() => {

  // Debounce decorator
  const debounce = (callee, timeoutMs) => {
    let lastCallTimer = null;
    let lastCall = null;
    return function perform(...args) {
      const previousCall = lastCall;
      lastCall = Date.now();
      if (previousCall && (lastCall - previousCall) <= timeoutMs) {
        clearTimeout(lastCallTimer);
      }
      lastCallTimer = setTimeout(() => callee(...args), timeoutMs);
    };
  };

  // Filter users (pure)
  const filterUsers = (users, filters) => {
    return users.filter(user => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          user.fullName.toLowerCase().includes(q) ||
          user.email.toLowerCase().includes(q) ||
          user.location.toLowerCase().includes(q) ||
          user.phone.includes(q);
        if (!match) return false;
      }
      if (filters.gender && user.gender !== filters.gender) return false;
      if (filters.ageMin) { const min = parseInt(filters.ageMin, 10); if (!isNaN(min) && user.age < min) return false; }
      if (filters.ageMax) { const max = parseInt(filters.ageMax, 10); if (!isNaN(max) && user.age > max) return false; }
      if (filters.birthYear) { const by = parseInt(filters.birthYear, 10); if (!isNaN(by) && user.birthYear !== by) return false; }
      if (filters.location) {
        const loc = filters.location.toLowerCase();
        if (!user.location.toLowerCase().includes(loc)) return false;
      }
      if (filters.email) {
        if (!user.email.toLowerCase().includes(filters.email.toLowerCase())) return false;
      }
      return true;
    });
  };

  // Sort users (pure)
  const sortUsers = (users, sort) => {
    const arr = [...users];
    switch (sort) {
      case 'name-asc':  return arr.sort((a, b) => a.fullName.localeCompare(b.fullName));
      case 'name-desc': return arr.sort((a, b) => b.fullName.localeCompare(a.fullName));
      case 'age-asc':   return arr.sort((a, b) => a.age - b.age);
      case 'age-desc':  return arr.sort((a, b) => b.age - a.age);
      case 'reg-asc':   return arr.sort((a, b) => new Date(a.registered) - new Date(b.registered));
      case 'reg-desc':  return arr.sort((a, b) => new Date(b.registered) - new Date(a.registered));
      default: return arr;
    }
  };

  // Paginate (pure)
  const paginate = (items, page, perPage) => {
    const start = (page - 1) * perPage;
    return items.slice(start, start + perPage);
  };

  // Build pagination pages array
  const buildPageNumbers = (currentPage, totalPages) => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (currentPage > 3) pages.push('...');
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  };

  const escapeHtml = (str) =>
    String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  return { debounce, filterUsers, sortUsers, paginate, buildPageNumbers, escapeHtml };
})();

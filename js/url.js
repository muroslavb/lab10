// ===== URL MODULE (History API + URL API) =====
const UrlSync = (() => {

  const pushState = (filters, sort, page) => {
    const url = new URL(window.location.href);
    const params = url.searchParams;

    // Clear all
    ['search','gender','ageMin','ageMax','birthYear','location','email','sort','page'].forEach(k => params.delete(k));

    if (filters.search)    params.set('search', filters.search);
    if (filters.gender)    params.set('gender', filters.gender);
    if (filters.ageMin)    params.set('ageMin', filters.ageMin);
    if (filters.ageMax)    params.set('ageMax', filters.ageMax);
    if (filters.birthYear) params.set('birthYear', filters.birthYear);
    if (filters.location)  params.set('location', filters.location);
    if (filters.email)     params.set('email', filters.email);
    if (sort && sort !== 'name-asc') params.set('sort', sort);
    if (page && page !== 1)          params.set('page', page);

    history.pushState({ filters, sort, page }, '', url.toString());
  };

  const readState = () => {
    const params = new URLSearchParams(window.location.search);
    return {
      filters: {
        search:    params.get('search')    || '',
        gender:    params.get('gender')    || '',
        ageMin:    params.get('ageMin')    || '',
        ageMax:    params.get('ageMax')    || '',
        birthYear: params.get('birthYear') || '',
        location:  params.get('location')  || '',
        email:     params.get('email')     || '',
      },
      sort: params.get('sort') || 'name-asc',
      page: parseInt(params.get('page') || '1', 10),
    };
  };

  return { pushState, readState };
})();

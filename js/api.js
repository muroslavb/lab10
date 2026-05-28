// ===== API MODULE =====
const API = (() => {
  const BASE_URL = 'https://rander.me/api/';
  const SEED = 'friendfinder2024';
  const PAGE_SIZE = 30;
  const TOTAL_USERS = 300;

  // cache: { pageKey -> users[] }
  const cache = {};

  const fetchPage = async (page = 1) => {
    const key = `page_${page}`;
    if (cache[key]) return cache[key];

    const url = new URL(BASE_URL);
    url.searchParams.set('seed', SEED);
    url.searchParams.set('results', PAGE_SIZE);
    url.searchParams.set('page', page);

    const response = await fetch(url.toString());
    if (!response.ok) throw new Error(`HTTP ${response.status}: Помилка сервера`);
    const data = await response.json();
    const users = data.results.map(normalizeUser);
    cache[key] = users;
    return users;
  };

  const normalizeUser = (u) => ({
    id: `${u.login.uuid}`,
    firstName: u.name.first,
    lastName: u.name.last,
    fullName: `${u.name.first} ${u.name.last}`,
    age: u.dob.age,
    birthYear: new Date(u.dob.date).getFullYear(),
    birthDate: u.dob.date,
    gender: u.gender,
    email: u.email,
    phone: u.phone,
    city: u.location.city,
    country: u.location.country,
    location: `${u.location.city}, ${u.location.country}`,
    photo: u.picture.large,
    photoMedium: u.picture.medium,
    registered: u.registered.date,
  });

  const getTotalPages = () => Math.ceil(TOTAL_USERS / PAGE_SIZE);

  return { fetchPage, getTotalPages, PAGE_SIZE, TOTAL_USERS };
})();

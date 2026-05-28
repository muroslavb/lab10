// ===== AUTH MODULE =====
const Auth = (() => {
  const STORAGE_KEY = 'ff_user';
  const USERS_KEY = 'ff_users';

  const getUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const saveUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const getCurrentUser = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; }
  };

  const login = (username, password) => {
    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) return { success: false, error: 'Невірне ім\'я або пароль' };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ username: user.username, name: user.name }));
    return { success: true, user };
  };

  const register = (name, username, password) => {
    if (!name.trim() || !username.trim() || !password.trim())
      return { success: false, error: 'Заповніть всі поля' };
    if (password.length < 4)
      return { success: false, error: 'Пароль мінімум 4 символи' };
    const users = getUsers();
    if (users.find(u => u.username === username))
      return { success: false, error: 'Такий користувач вже існує' };
    users.push({ name, username, password });
    saveUsers(users);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ username, name }));
    return { success: true, user: { username, name } };
  };

  const logout = () => localStorage.removeItem(STORAGE_KEY);

  return { getCurrentUser, login, register, logout };
})();

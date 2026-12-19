document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const headerActions = document.querySelector('.header-actions');

  if (!headerActions || !token) return;

  const logoutLink = document.createElement('a');
  logoutLink.href = '#';
  logoutLink.textContent = 'LOGOUT';
  logoutLink.id = 'logout-link';

  headerActions.appendChild(logoutLink);

  logoutLink.addEventListener('click', (event) => {
    event.preventDefault();

    localStorage.removeItem('token');

    window.location.href = '/';
  });
});
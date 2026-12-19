const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

function showMessage(message, success = false) {
  const element = document.getElementById('auth-message');
  element.textContent = message;
  element.style.color = success ? 'green' : 'firebrick';
}

if (loginForm) {
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const form = new FormData(loginForm);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.get('email'),
          password: form.get('password')
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      localStorage.setItem('token', data.token);

      showMessage('Login successful!', true);

      setTimeout(() => {
        window.location.href = '/';
      }, 700);

    } catch (error) {
      showMessage(error.message);
    }
  });
}

if (registerForm) {
  registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const form = new FormData(registerForm);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'),
          email: form.get('email'),
          password: form.get('password')
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      localStorage.setItem('token', data.token);

      showMessage('Account created successfully!', true);

      setTimeout(() => {
        window.location.href = '/';
      }, 700);

    } catch (error) {
      showMessage(error.message);
    }
  });
}
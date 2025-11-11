document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
  
    form.addEventListener("submit", (e) => {
      const username = form.username.value.trim();
      const password = form.password.value.trim();
  
      if (!username || !password) {
        e.preventDefault();
        alert("Введите имя пользователя и пароль.");
        return;
      }
  
      if (password.length < 5) {
        e.preventDefault();
        alert("Пароль должен быть не короче 5 символов.");
        return;
      }
    });
  });
  
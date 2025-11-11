document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("registerForm");
  
    form.addEventListener("submit", (e) => {
      const username = form.username.value.trim();
      const password = form.password.value.trim();
  
      if (username.length < 3) {
        e.preventDefault();
        alert("Имя пользователя должно содержать минимум 3 символа.");
        return;
      }
  
      if (password.length < 5) {
        e.preventDefault();
        alert("Пароль должен быть не короче 5 символов.");
        return;
      }
    });
  });
  
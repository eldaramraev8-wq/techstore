document.addEventListener("DOMContentLoaded", () => {
  const mobileButton = document.getElementById("mobileMenu");
  const mobileNav = document.getElementById("mobileNav");
  mobileButton?.addEventListener("click", () => mobileNav.classList.toggle("open"));

  const toast = (message, type = "success") => {
    let box = document.querySelector(".toast");
    if (!box) {
      box = document.createElement("div");
      box.className = "toast";
      document.body.appendChild(box);
    }
    box.textContent = message;
    box.className = `toast visible ${type}`;
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => box.classList.remove("visible"), 2600);
  };

  async function post(url, body = {}) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (response.status === 401 || response.redirected) {
      window.location.href = "/login";
      return null;
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.message || "Не удалось выполнить действие.");
    return data;
  }

  document.querySelectorAll("[data-add-cart]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        const data = await post(`/api/cart/add/${button.dataset.addCart}`);
        if (!data) return;
        document.querySelectorAll(".cart-count").forEach(el => {
          const current = Number(el.textContent || 0);
          el.textContent = current + 1;
        });
        toast("Товар добавлен в корзину");
      } catch (error) {
        toast(error.message, "error");
      } finally {
        button.disabled = false;
      }
    });
  });

  document.querySelectorAll("[data-favorite]").forEach(button => {
    button.addEventListener("click", async () => {
      try {
        const data = await post(`/api/favorite/toggle/${button.dataset.favorite}`);
        if (!data) return;
        button.classList.toggle("is-favorite", data.active);
        button.textContent = data.active ? "♥" : "♡";
        toast(data.active ? "Добавлено в избранное" : "Удалено из избранного");
      } catch (error) {
        toast(error.message, "error");
      }
    });
  });

  document.querySelectorAll("[data-qty]").forEach(button => {
    button.addEventListener("click", async () => {
      const id = button.dataset.qty;
      const row = button.closest("[data-cart-row]");
      const current = Number(row.querySelector(".quantity-control span").textContent);
      const next = current + Number(button.dataset.change);
      try {
        await post(`/api/cart/update/${id}`, { quantity: next });
        window.location.reload();
      } catch (error) {
        toast(error.message, "error");
      }
    });
  });

  document.querySelectorAll("[data-remove]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Удалить товар из корзины?")) return;
      try {
        await post(`/api/cart/update/${button.dataset.remove}`, { quantity: 0 });
        window.location.reload();
      } catch (error) {
        toast(error.message, "error");
      }
    });
  });
});

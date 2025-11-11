const path = require("path");
const express = require("express");
const bcrypt = require("bcrypt");
const session = require("express-session");
const fs = require("fs");

const app = express();

const filmsFile = path.join(__dirname, "data.json");
const usersFile = path.join(__dirname, "users.json");
const ordersFile = path.join(__dirname, "orders.json");

let films = JSON.parse(fs.readFileSync(filmsFile, "utf-8"));
let users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));
let orders = JSON.parse(fs.readFileSync(ordersFile, "utf-8"));

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "../views"));

app.use(express.static(path.join(__dirname, "../public")));
app.use(express.static(path.join(__dirname, "../mixins")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


app.use(
  session({
    secret: "supersecretkey",
    resave: false,
    saveUninitialized: false,
  })
);

app.use((req, res, next) => {
  res.locals.user = req.session.user;

  if (!req.session.cart) {
    req.session.cart = [];
  }
  res.locals.cart = req.session.cart;

  res.locals.successMessage = req.session.successMessage;
  delete req.session.successMessage;

  next();
});

app.get("/", (req, res) => {
  res.render("index", { all_films: films });
});

app.get("/films/:id", (req, res) => {
  const filmId = Number(req.params.id);
  const film_found = films.find((film) => film.id === filmId);

  if (!film_found) {
    return res.status(404).render("error", {
      title: "404",
      message: "Фильм не найден. Проверьте правильность ID.",
    });
  }

  res.render("film_detail", {
    title: film_found.title,
    film: film_found,
  });
});

app.post("/films", (req, res) => {
  const newFilm = {
    id: films.length ? films[films.length - 1].id + 1 : 1,
    ...req.body,
  };

  films.push(newFilm);
  fs.writeFileSync(filmsFile, JSON.stringify(films, null, 2), "utf-8");
  res.status(201).json(newFilm);
});

app.get("/register", (req, res) => {
  res.render("register");
});

app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  if (users.find((u) => u.username === username)) {
    return res.render("register", { error: "Пользователь уже существует" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = { id: users.length + 1, username, passwordHash };
  users.push(newUser);
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), "utf-8");

  req.session.user = newUser;
  return res.redirect("/");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = users.find((u) => u.username === username);

  if (!user) {
    return res.render("login", { error: "Пользователь не найден" });
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    return res.render("login", { error: "Неверный пароль" });
  }

  req.session.user = user;
  res.redirect("/");
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});


app.post("/cart/add/:id", (req, res) => {
  const filmId = Number(req.params.id);
  const film = films.find((f) => f.id === filmId);

  if (!film) {
    return res.status(404).render("error", { title: "Ошибка", message: "Фильм не найден" });
  }

  const existingItem = req.session.cart.find(item => item.id === filmId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    req.session.cart.push({ ...film, quantity: 1 });
  }

  req.session.successMessage = `${film.title} добавлен в корзину`;

  res.redirect("/");
});

app.get("/cart", (req, res) => {
  const cart = req.session.cart || [];
  const total = cart.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);
  res.render("cart", { cart, total });
});

app.post("/cart/remove/:id", (req, res) => {
  const filmId = Number(req.params.id);
  req.session.cart = req.session.cart.filter(item => item.id !== filmId);
  res.redirect("/cart");
});

app.post("/cart/clear", (req, res) => {
  req.session.cart = [];
  res.redirect("/cart");
});

app.post("/cart/checkout", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login");
  }
  if (!req.session.cart || req.session.cart.length === 0) {
    return res.redirect("/cart");
  }

  const newOrder = {
    id: orders.length ? orders[orders.length - 1].id + 1 : 1,
    userId: req.session.user.id,
    items: req.session.cart,
    total: req.session.cart.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0),
    date: new Date().toISOString()
  };

  orders.push(newOrder);
  fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2), "utf-8");

  req.session.cart = [];
  res.render("checkout_success", { order: newOrder });
});

app.get("/orders", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login");
  }

  const userOrders = orders.filter(order => order.userId === req.session.user.id);
  res.render("orders", { orders: userOrders });
});

app.listen(3000, () => {
  console.log("Сервер запущен: http://localhost:3000");
});

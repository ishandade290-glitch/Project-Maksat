const path = require("path");
const express = require("express");
const bcrypt = require("bcrypt");
const session = require("express-session");
const fs = require("fs");
const filmsFile = path.join(__dirname, "data.json");
let films = JSON.parse(fs.readFileSync(filmsFile, "utf-8"));
const usersFile = path.join(__dirname, "users.json");
let users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));
const app = express();

app.set("view engine", "pug");
app.set("views", "./views");
app.use(express.static(path.join(__dirname, "../public")));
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
    ...req.body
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

  if (users.find(u => u.username === username)) {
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

app.listen(3000, () => {
  console.log("✅ Сервер запущен: http://localhost:3000");
});

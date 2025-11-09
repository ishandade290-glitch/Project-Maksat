const path = require("path")
const films = require('./data.js');
const express = require("express")
const app = express()
app.set("view engine", "pug");
app.set("views","./views")
app.use(express.static(path.join(__dirname, "../public")))
app.use(express.urlencoded({extended:true}))
app.use(express.json())

app.get('/', (request, response) => {
    const all_films = films
    response.render("index", {all_films})
});
app.get('/films/:id', (request, response) => {
    const filmId = Number(request.params.id);
    const film_found = films.find(film => film.id === filmId);
    
    if (!film_found) {
        return response.status(404).render("error", { 
            title: "404",
            message: "Фильм не найден. Проверьте правильность ID." 
        });
    }

    response.render("film_detail", {
        title: film_found.title,
        film: film_found 
    });
});
app.post("/api/films", (req, res) => {
    const newFilm = {
      id: films.length ? films[films.length - 1].id + 1 : 1,
      ...req.body 
    };
  
    films.push(newFilm);
    res.status(201).json(newFilm);
  });

app.listen(3000, () => { 
    console.log('Сервер запущен на порту http://localhost:3000/'); 
}); 

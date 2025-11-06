const express = require("express")
const app = express()
app.use(express.json())
posts = [{id:1, name:"sadas"},{id:1, name:"sadas"},{id:1, name:"sadas"},{id:1, name:"sadas"}]

app.get('/', (req, res) => { 
    res.send('Привет, мир!'); 
}); 

app.listen(3000, () => { 
    console.log('Сервер запущен на порту http://localhost:3000/'); 
}); 

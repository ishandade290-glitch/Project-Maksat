const express = require("express")
const app = express()
app.use(express.json())

app.get('/', (req, res) => { 
    res.send('Привет, мир!'); 
}); 

app.listen(3000, () => { 
    console.log('Сервер запущен на порту http://localhost:3000/'); 
}); 

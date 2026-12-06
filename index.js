const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const app = express();
const PORT = 3001;

const generateId = () => {
    const id = Math.floor(Math.random() * 100) + contact.length;
    return String(id);
}

const generateError = ((res,error) => {
    return res.status(404).json(error);
});

app.use(express.json());
app.use(cors());

morgan.token('custom', (req,res) => {
    if(req.method === 'POST' && req.body && Object.keys(req.body).length > 0){
        return JSON.stringify(req.body);
    }
});

app.use(morgan(':method :url :status :res[content-length] - :response-time ms :custom'));

let contact = [
    { 
      "id": "1",
      "name": "Arto Hellas", 
      "number": "040-123456"
    },
    { 
      "id": "2",
      "name": "Ada Lovelace", 
      "number": "39-44-5323523"
    },
    { 
      "id": "3",
      "name": "Dan Abramov", 
      "number": "12-43-234345"
    },
    { 
      "id": "4",
      "name": "Mary Poppendieck", 
      "number": "39-23-6423122"
    }
];

app.get('/', (req,res) => {
    res.send('<h1>Phone Book API</h1>');
});

app.get('/api/persons', (req,res) => {
    res.json(contact);
});

app.get('/info', (req,res) => {
    const contactSize = contact.length;
    const currentTime = new Date();
    const displayData = `<div><p>Phonebook has info for ${contactSize} people</p><p>${currentTime}</p></div>`;
    res.send(displayData);
});

app.get('/api/persons/:id',(req,res) => {
    const id = req.params.id;
    const entry = contact.find((person) => person.id === id);

    if(entry){
        res.json(entry);
    }else{
        res.status(404).end();
    }
});

app.delete('/api/persons/:id',(req,res) => {
    const id = req.params.id;
    contact = contact.filter(person => person.id !== id);

    res.status(204).end();
});

app.post('/api/persons',(req,res) => {
    const body = req.body;
    const exist = contact.find(person => person.name === body.name);

    if(exist){
        generateError(res,{error: 'name must be unique'});
    }else if(!body.name || !body.number){
        generateError(res,{error: 'name or number is missing'});
    }else{
        const entry = {
            id:generateId(),
            name:body.name,
            number:body.number
        };
    
        contact = contact.concat(entry);
        res.json(entry);
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
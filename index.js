require('dotenv').config();

const express = require('express');
const morgan = require('morgan');
const Person = require('./models/person');

const app = express();
const PORT = process.env.PORT;

const unknownEndpoint = (req,res) => {
    return res.status(404).send({ error: 'unknown endpoint' });
}

const errorHandler = (error, req, res, next) => {
    console.error(error.message);

    if(error.name === 'CastError'){
        return res.status(400).send({ error: 'malformatted id' });
    }else if(error.name === 'ValidationError'){
        return res.status(400).json({ error: error.message })
    }

    next(error);
}

app.use(express.static('dist'));
app.use(express.json());

morgan.token('custom', (req,res) => {
    if(req.method === 'POST' && req.body && Object.keys(req.body).length > 0){
        return JSON.stringify(req.body);
    }
});

app.use(morgan(':method :url :status :res[content-length] - :response-time ms :custom'));

app.get('/info', (req,res,next) => {
    Person.find({})
          .then(entries => {
            if(entries){
                const contactSize = entries.length;
                const currentTime = new Date();
                const displayData = `<div><p>Phonebook has info for ${contactSize} people</p><p>${currentTime}</p></div>`;
                return res.send(displayData);
            }else{
                return res.status(404).end();
            }
          })
          .catch(error => next(error));
});

app.get('/api/persons', (req,res,next) => {
    Person.find({})
          .then(entries => {
            if(entries){
                return res.json(entries);
            }else{
                return res.status(404).end();
            }
          })
          .catch(error => next(error));
});

app.get('/api/persons/:id',(req,res,next) => {
    const id = req.params.id;
    Person.findById(id)
          .then(entry => {
            if(entry){
                return res.json(entry)
            }else{
                return res.status(404).end();
            }
          })
          .catch(error => next(error));
});

app.delete('/api/persons/:id',(req,res,next) => {
    const id = req.params.id;
    Person.findByIdAndDelete(id)
          .then(deletedPerson => {
            if(deletedPerson){
                return res.json(deletedPerson);
            }else{
                return res.status(404).end();
            }
          })
          .catch(error => next(error));
});

app.post('/api/persons',(req,res,next) => {
    const { name, number } = req.body;
    const entry = new Person({ name,number });

    Person.exists({ name })
          .then(exist => {
            if(exist){
                return res.status(400).json({ error: "Name must be unique" });
            }else{
                return entry.save().then(savedEntry => res.json(savedEntry));
            }
          })
          .catch(error => next(error));
});

app.put('/api/persons/:id',(req,res,next) => {
    const id = req.params.id;
    const { name, number } = req.body;

    Person.findByIdAndUpdate(id, { name,number },{ returnDocument: 'after', runValidators: true})
          .then(entry => {
            if(entry){
                return res.json(entry);
            }else{
                return res.status(404).end();
            }
          })
          .catch(error => next(error));
});

app.use(unknownEndpoint);
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
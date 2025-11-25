const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const routes = require('./routes');
const helmet = require('helmet');

const app = express();
app.use(helmet());
app.use(bodyParser.json());

// serve static frontend from public/
app.use(express.static(path.resolve(__dirname, '../public')));

app.use('/api', routes);

// fallback to index.html for root
app.get('/', (req, res) => res.sendFile(path.resolve(__dirname, '../public/index.html')));

module.exports = app;

require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const sequelize = require('./config/db');
const routes = require('./routes/index');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./config/swagger.json'); 

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: '*' } });
app.set('io', io);  
app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use(routes);

sequelize.sync({ alter: true }).then(() => {  
  server.listen(process.env.PORT || 8080, () => console.log('Server running'));
});

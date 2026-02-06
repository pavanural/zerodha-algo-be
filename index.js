const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const startTicker = require("./src/services/tickerService");
const socketHandler = require("./src/sockets/socket");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

socketHandler(io, 256265);
startTicker(io);

server.listen(4000, () => {
  console.log("🚀 Backend running on port 4000");
});

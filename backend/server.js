const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const ticketRoutes = require("./routes/ticketRoutes");

const app = express();
const server = http.createServer(app);

// Configuración de Socket.io
const io = new Server(server, {
  cors: {
    origin: "*", // Permite conexiones en desarrollo. En producción, la app estará en el mismo origen.
    methods: ["GET", "POST", "PUT"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Middleware para inyectar io en la request y poder usarlo en controladores
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Rutas de la API
app.use("/api/tickets", ticketRoutes);

// Servir archivos estáticos del frontend en producción
const frontendPath = path.join(__dirname, "../frontend/dist");
app.use(express.static(frontendPath));

// Fallback para SPA (Single Page Application)
// Si la ruta no empieza con /api, se devuelve el index.html del frontend
app.use((req, res) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ message: "Ruta de API no encontrada" });
  }
  res.sendFile(path.join(frontendPath, "index.html"));
});

// Eventos de conexión de Socket.io
io.on("connection", (socket) => {
  console.log("Nuevo cliente conectado:", socket.id);
  
  socket.on("disconnect", () => {
    console.log("Cliente desconectado:", socket.id);
  });
});

// Conexión a Base de Datos y arranque de servidor
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/tickets_db";

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log("Conectado a MongoDB");
    server.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Error al conectar a MongoDB:", err);
  });

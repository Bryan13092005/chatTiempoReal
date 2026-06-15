const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const usuarios = [];

app.use(express.static(path.join(__dirname, "public")));

io.on("connection", (socket) => {

    const usuario = {
        id: socket.id,
        ip: socket.handshake.address,
        horaConexion: new Date().toLocaleTimeString()
    };

    usuarios.push(usuario);

    io.emit("usuarios-conectados", usuarios);
    io.emit("aviso", { info: "Un usuario se ha conectado" });

    // ✅ CORREGIDO: El servidor recibe el mensaje y lo transmite a todos
    socket.on("mensaje", (data) => {
        // Obtenemos la hora actual en el servidor
        const horaActual = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        io.emit("mensaje", {
            usuario: data.usuario,
            texto: data.texto,
            hora: horaActual // Le pasamos la hora al cliente
        });
    });

    socket.on("disconnect", () => {
        const indice = usuarios.findIndex(
            u => u.id === socket.id
        );

        if (indice !== -1) {
            usuarios.splice(indice, 1);
        }

        io.emit("usuarios-conectados", usuarios);
        // Tip: Cambié el texto a "desconectado" para que tenga sentido
        io.emit("aviso", { info: "Un usuario se ha desconectado" }); 
    });
});

// Tip: Agregué "0.0.0.0" para solucionar también tu error de conexión de red anterior
server.listen(3000, "0.0.0.0", () => {
    console.log("Servidor activo en http://localhost:3000");
});

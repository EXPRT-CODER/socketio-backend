const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// IMPORTANT: express alone cannot handle sockets
const server = http.createServer(app);

// socket server
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

let userNames = new Map();

// socket connection
io.on("connection", (socket) => {
  const name = socket.handshake.auth.username;

  console.log(
    "A user connected:",
     socket.id ,
     " Username:",
      name
    );
    //added user name in to usernames map that come from frontend
    userNames.set(socket.id, name);

  // user joined we are sending usernames data in array form because we cannot convert map into json
    io.emit("usersUpdate", {
      count: userNames.size,
      names: Array.from(userNames.values())
    });


  // when user leaves
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    //remove user from map
    userNames.delete(socket.id);

    // user left
    io.emit("usersUpdate", {
      count: userNames.size,
      names: Array.from(userNames.values())
    });
  });
});

app.get("/", (req, res) => {
  res.send("Socket server running");
});

server.listen(5000, () => {
  console.log("Server running on port 5000");
});
import { createServer, get } from "node:http";
import next from "next";
import { Server } from "socket.io";
import { getServerSocket, setServerSocket } from "./serverSocket.ts";
import type { Listing } from "./lib/types.ts";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 3000;
// when using middleware `hostname` and `port` must be provided below
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handler);

  const io = new Server(httpServer);
  // setServerSocket(io);

  console.log("Socket.IO server initialized");

  io.on("connection", (socket) => {
    console.log("New client connected");
    console.log("Socket ID:", socket.id);

    socket.on("new-listing-post", (listing: Listing) => {
      console.log("New listing posted:", listing);
      io.emit("new-listing", listing);
    })
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
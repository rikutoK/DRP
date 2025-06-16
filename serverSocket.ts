import { Server } from "socket.io";

let io: Server | null = null;

export function setServerSocket(server: Server) {
    console.log("calling setServerSocket from:", import.meta.url);
  io = server;
  if (!io) {
    console.log("Socket.IO server not initialized!!!!!!");
  } else {
    console.log("Socket.IO server initialized successfully!!!!!");
  }
}

export function getServerSocket(): Server {
  console.log("calling getServerSocket from:", import.meta.url);
  if (!io) throw new Error("Socket.IO not initialized");
  return io;
}
const express = require("express");
const dotenv = require('dotenv');
const cors = require("cors");
const mongoose = require("mongoose");
const http = require("http");
const bodyParser = require("body-parser");
const {Server} = require('socket.io');
const yargs = require("yargs");
const { hideBin } = require("yargs/helpers");
const mainRouter = require("./routes/main.router");

const { initRepo } = require("./controllers/init");
const { addRepo } = require("./controllers/add");
const { commitRepo } = require("./controllers/commit");
const { pullRepo } = require("./controllers/pull");
const { pushRepo } = require("./controllers/push");
const { revertRepo } = require("./controllers/revert");
const { Socket } = require("dgram");

dotenv.config();

const cli = yargs(hideBin(process.argv))
  .command(
    "start",
    "Starts a new Server",
    {},
    startServer
  )
  .command(
    "init",
    "Initialize a new Repository",
    {},
    initRepo
  )
  .command(
    "add <file>",
    "Add a file to the repository",
    (yargs) => {
      yargs.positional("file", { type: "string" });
    },
    (argv) => {
      addRepo(argv.file);
    }
  )
  .command(
    "commit <message>",
    "Commit the staged files",
    (yargs) => {
      yargs.positional("message", { type: "string" });
    },
    (argv) => {
      commitRepo(argv.message);
    }
  )
  .command("push", "Push commit to S3", {}, pushRepo)
  .command("pull", "Pull commit to S3", {}, pullRepo)
  .command(
    "revert <commitID>",
    "Revert to a specific commit",
    (yargs) => {
      yargs.positional("commitID", { type: "string" });
    },
    (argv) => {
      revertRepo(argv.commitID);
    }
  )
  .demandCommand(1)
  .help();

  function startServer() {
    const app = express();
    const port = process.env.PORT || 3000;

    app.use(bodyParser.json());
    app.use(express.json());

    const MongoURI = process.env.MONGOURI;

if (!MongoURI) {
  console.error("MongoURI not found in .env file");
  process.exit(1);
}

mongoose.connect(MongoURI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

  app.use(cors());

 app.use("/", mainRouter);

  let user = "test";

  const httpServer = http.createServer(app);
  const io = new Server(httpServer,{
    cors: {
      origin: "*",
      methods: ["GET","POST"],
    },
  });

  io.on("connection",(socket) => {
    socket.on("joinRoom",(userID) => {
      user: userID;
      console.log("=======");
      console.log(user);
      console.log("=======");
      socket.join(userID);
    });
  });

  const db = mongoose.connection;

  db.once("open", async()=>{
    console.log("crud open called")
  });

  httpServer.listen(port, ()=>{
    console.log(`Server is running on PORT ${port}`);
  });
  console.log("Server logic called");
}


cli.parse();

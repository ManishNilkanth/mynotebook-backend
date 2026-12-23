const connectMongoDB = require("./db");
const express = require("express");
const cors = require("cors");

connectMongoDB();

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

//Available Routes
app.use("/api/auth",require("./routes/auth"));
app.use("/api/notes",require("./routes/notes"));

app.listen(port,()=>{
    console.log(`mynotbook app is listening at http://localhost:${port}`)
})
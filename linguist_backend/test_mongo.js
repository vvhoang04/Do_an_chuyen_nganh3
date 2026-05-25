const mongoose = require('mongoose');

const uri = "mongodb://ductam2004:ductam2004@ac-52x0vp1-shard-00-00.xrcmmkk.mongodb.net:27017,ac-52x0vp1-shard-00-01.xrcmmkk.mongodb.net:27017,ac-52x0vp1-shard-00-02.xrcmmkk.mongodb.net:27017/linguistvn?ssl=true&authSource=admin&retryWrites=true&w=majority&appName=Linguist-Cluster";

console.log("Connecting...");
mongoose.connect(uri)
  .then(() => {
    console.log("Connected successfully");
    process.exit(0);
  })
  .catch(err => {
    console.error("Connection error:", err);
    process.exit(1);
  });

const mongoose = require('mongoose');
const mongURI = "mongodb://localhost:27016/mynotebook";

const connectMongoDB = async ()=>{
    try {
        await mongoose.connect(mongURI);
        console.log("MongoDB is connected successfully");
    } catch (error) {

        console.error("mongoDB connnection faild "+error);
    }
};

module.exports = connectMongoDB;
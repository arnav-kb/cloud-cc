const mongoose = require('mongoose');

const connectodb = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log("database connected successfully");
    }catch(error){
        console.error("database connection failed");
        console.log(error);
        process.exit(1);
    }
}

module.exports = connectodb;



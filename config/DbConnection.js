const mongoose=require("mongoose")


const ConnectDb=async()=>{
    try {
      await  mongoose.connect(process.env.MONGO_URL)
        console.log("db is connected");
    } catch (error) {
        console.log(error);
    }
}
// mongodb://localhost:27017

module.exports=ConnectDb
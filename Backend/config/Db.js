import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);   //connects our application to the  our database

    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);

    process.exit(1);   //stop the server and exit.
  }
};

export default connectDB;

//mongoose helps our application to communicate with mongodb
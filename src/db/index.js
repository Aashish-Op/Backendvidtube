import mongoose from "mongoose";

import { DB_NAME } from "../constants.js";

const connectDB = async () => {
    try {
        const connnectionInstance =  await mongoose.connect(`${process.env.mongoURI}/${DB_NAME}`)
    

        console.log(`MongoDB connected: ${connnectionInstance.connection.host}`);
    
    } catch (error) {
        console.log(" MongoDB Connection error",error)
        process.exit(1)
    }
}




export default connectDB;
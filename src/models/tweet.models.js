import mongoose, {Schema} from "mongoose";

const tweetSchema = new Schema(
    {
        content: {
            type: String,
            ref: "User",
        },
        owner: {
            type: Schema.Types.ObjectId, 
            ref: "User",

        },
        
    }, {timeseries: true}

);


export const Subscription = mongoose.model("Subcription", subscriptionSchema);
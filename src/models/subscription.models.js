import mongoose, {Schema} from "mongoose";

const subscriptionSchema = new Schema(
    {
        subscriber: {
            type: Schema.Types.ObjectId, //one who is subscribing
            ref: "User",
        },
        channel: {
            type: Schema.Types.ObjectId, //one to Whom 'Subscriber' is subscribring
            ref: "User",

        },
        
    }, {timeseries: true}

);


export const Subscription = mongoose.model("Subcription", subscriptionSchema);
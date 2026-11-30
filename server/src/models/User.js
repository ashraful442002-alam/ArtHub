const mongoose = require("mongoose");


const userSchema = new mongoose.Schema(
    {
        name :{
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 50
        },
        email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,


        },
        password:{
        type: String,
        required: function() {
            return !this.googleId; // Password is required only if googleId is not provided
        },
        minlength: 6,
    },

    photoURL: {
        type: String,
        default: "",
    },

    googleId: {
        type: String,
        default: "",
    },

    role: {
        type: String,
        enum: ["user", "artist", "admin"],
        default: "user",
    },

    subscriptionTier:{
        type: String,
        enum: ["free", "pro", "premium"],
        default: "free",
    },

    purchasesCount:{
        type: Number,
        default: 0,
        min: 0,
    },
    purchasePeriodStart: {
    type: Date,
    default: Date.now,
},

purchasePeriodEnd: {
    type: Date,
    default: () => {
        const date = new Date();
        date.setMonth(date.getMonth() + 1);
        return date;
    },
},

    wishlist: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Artwork",
    }],
},
{
    timestamps: true,
}
);

const User = mongoose.model("User", userSchema);

module.exports = User;
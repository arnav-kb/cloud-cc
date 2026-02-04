const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema({
    token :{
        type : String,
        reuired : true,
        unique : true
    },
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'user',
        required : true
    },

    expiresAt :{
        type : Date,
        required : true
    }
},{
    timestamps:true
});

const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);

module.exports = RefreshToken;

// can't directy export refreshTokenSchema a model ust be created before exporting it.
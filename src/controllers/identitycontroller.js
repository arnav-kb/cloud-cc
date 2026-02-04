const RefreshToken = require("../models/RefreshToken");
const User = require("../models/user");
const generateToken = require("../utils/createToken");
const {validatelogin,validateregistration} = require("../utils/validation");
const logger = require("../utils/logger");
const { joi } = require("joi");


// user registration

const registeruser = async (req,res) =>{
    logger.info("registration endpoint hit");

    try{
        const { error, value } = validateregistration(req.body);

        if (error) {
            logger.warn("Validation error", error.details);
            return res.status(400).json({
            success: false,
            message: error.details[0].message,
    });
}

// Validation passed, use `value` for the rest of your code


        const {email,password,username} = req.body;
        let existinguser = await User.findOne({email : email});
        if(existinguser){
            logger.warn("user already exists");
            return res.status(500).json({
                success : "false",
                message : "User already exists",
            });
        }
        const newUser = new User({
            email,
            password,
            username
    });
        console.log("password : " ,password);
        await newUser.save();
        logger.warn("user registered successfully" ,newUser._id);
        const{accessToken , refreshToken} = await generateToken(newUser);
        if(accessToken){
            console.log("token receieved")
        }
        if(refreshToken){
            console.log("refresh token")
        }
        res.status(201).json({
            success: true,
            message: "User registered successfully!",
            accessToken,
            refreshToken,
        });
    }catch(error){
        logger.error("error occured in registration" ,error);
        res.status(500).json({
            success : "false",
            message : "error occured at registration",
        })
    }
}

//user login

const loginUser = async(req,res)=>{
    logger.info("login endpoint hit");
    logger.info(req.body);
    try{
        const {error} = validatelogin(req.body);
        if(error){
            logger.error("enter valid credentials",error);
            return res.status(400).json({
                success : false,
                message : "not valid  credentials"
            });
        }
        const {username,password}= req.body;
        const user =await User.findOne({username});
        if(!user){
            logger.warn("user not registered");
            return res.status(400).json({
                success : false,
                message :"user not found"
            });
        }
        const isValidPassword = await user.comparePassword(password);
        if(!isValidPassword){
            logger.warn("incorrect password");
            return res.status(400).json({
                success : false,
                message : "wrong password"
            });
        }
        const {accessToken,refreshToken} = await generateToken(user);
        res.status(201).json({
            accessToken,
            refreshToken,
            userId :user._id
        });
    }catch(e){
        logger.error("login error" , e)
        return res.status(400).json({
            success : false,
            message : "error occured at login"
        });
    }
}

//refreshToken

const refreshTokenUser = async (req, res) => {
    logger.info("Refresh token endpoint hit...");
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            logger.warn("Refresh token missing");
            return res.status(400).json({
                success: false,
                message: "Refresh token missing",
        });
        }
        const storedToken = await RefreshToken.findOne({ token: refreshToken });
        if (!storedToken) {
            logger.warn("Invalid refresh token provided");
            return res.status(400).json({
                success: false,
                message: "Invalid refresh token",
            });
        }
        if (storedToken.expiresAt < new Date()) {
            logger.warn("Expired refresh token");
            return res.status(401).json({
                success: false,
                message: "Invalid or expired refresh token",
            });
        }
        const user = await User.findById(storedToken.user);
        if (!user) {
            logger.warn("User not found");
            return res.status(401).json({
                success: false,
                message: "User not found",
            });
        }
        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = await generateToken(user);

        await RefreshToken.deleteOne({ _id: storedToken._id });

        res.json({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        });

    } catch (e) {
        logger.error("Refresh token error occured", e);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

//logout user

const logoutUser = async (req,res)=>{
    logger.info("logout endpoint hit");
    try{
        const { refreshToken } = req.body;
        if (!refreshToken) {
            logger.warn("Refresh token missing");
            return res.status(400).json({
                success: false,
                message: "Refresh token missing",
            });
        }

        const storedToken = await RefreshToken.findOneAndDelete({token: refreshToken,});
        if (!storedToken) {
            logger.warn("Invalid refresh token provided");
            return res.status(400).json({
                success: false,
                message: "Invalid refresh token",
            });
        }
        logger.info("Refresh token deleted for logout");
        res.json({
            success: true,
            message: "Logged out successfully!",
        });

    }catch(e){
        logger.error("error in logout functionality" , e);
        return res.status(401).status({
            success : false,
            message : "error while logging out"
        })
    }
}

module.exports = {registeruser , loginUser,refreshTokenUser,logoutUser}
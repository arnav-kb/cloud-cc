const express= require("express");
const {registeruser , loginUser,refreshTokenUser,logoutUser} = require("../controllers/identitycontroller");


const router = express.Router();

router.post('/register' , registeruser);
router.post('/login' ,loginUser );
router.post('/refreshToken' , refreshTokenUser);
router.post('/logout' ,logoutUser );


module.exports = router

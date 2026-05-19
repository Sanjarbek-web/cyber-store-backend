const jwt = require("jsonwebtoken");
module.exports = {
    createAccessToken: (payload)=>jwt.sign(payload,process.env.ACCESS_TOKEN_KEY,{expiresIn:"15m"}),
    verifyAccessToken: (token)=>jwt.verify(token,process.env.ACCESS_TOKEN_KEY),
    createRefreshToken: (payload)=>jwt.sign(payload,process.env.REFRESH_TOKEN_KEY,{expiresIn:"7d"}),
    verifyRefreshToken: (token)=>jwt.verify(token,process.env.REFRESH_TOKEN_KEY)
}  
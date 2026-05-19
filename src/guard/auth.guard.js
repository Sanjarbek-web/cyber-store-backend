const { verify } = require("jsonwebtoken");
const { globalError, ClientError } = require("shokhijakhon-error-handler");

const authToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ClientError("Ruxsat yo'q! Token kiritilmagan.", 401);
    }

    const token = authHeader.split(" ")[1];
    const verifyToken = verify(token, process.env.ACCESS_TOKEN_KEY);

    req.user = verifyToken; 
    next();
  } catch (error) {
    return globalError(error,res);
  }
};

const checkAdmin = (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      throw new ClientError("Sizga ruxsat yo'q! Bu amal faqat adminlar uchun.", 403);
    }
    next();
  } catch (error) {
    return globalError(error, res);
  }
};

module.exports = { authToken, checkAdmin };
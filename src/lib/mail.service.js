const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service:"gmail",
    auth:{
        user: process.env.USER_EMAIL,
        pass: process.env.USER_PASSWORD
    }
});

const sendOtp = async (toEmail,otpCode)=>{
    try {
        const mailOptions = {
            from: process.env.USER_EMAIL,
            to:toEmail,
            subject:"Saytdan ro'yhatdan o'tish uchun tasdiqlash kodi",
            html:`
                <h3>Assalomu alaykum!</h3>
                <p>Sizning ro'yxatdan o'tish uchun maxfiy kodingiz:</p>
                <h1 style="color: blue; letter-spacing: 5px;">${otpCode}</h1>
                <p><b>Diqqat:</b> Bu kod faqat 2 daqiqa davomida amal qiladi. Uni hech kimga bermang!</p>
            `
        }
        await transporter.sendMail(mailOptions);
        console.log(`Xat muvaffaqiyatli ketdi->${toEmail}`);
    } catch (error) {
        console.error("Xat yuborishda xatolik:", error);
        throw new Error("Email yuborib bolmadi");
    }
}

module.exports = sendOtp;
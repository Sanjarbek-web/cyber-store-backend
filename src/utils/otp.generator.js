const otpGenerator = () => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpTime = new Date(Date.now() + 2 * 60 * 1000); 
  return { otp, otpTime };
};

module.exports = otpGenerator;
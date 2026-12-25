import mongoose from "mongoose";

const otpCodeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  otpCode: { type: String, required: [true, "OTP Code is required!!"] },
  otpExpiry: { type: Date, required: [true, "OTP expiry is required!"] },
});

const OtpCode = mongoose.model("OtpCode", otpCodeSchema);

export default OtpCode;

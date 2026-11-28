import nodemailer from "nodemailer";
import { ENV } from "../config/env.js";

const sendEmail = async (options) => {
  // 1. Create the Transporter
  const transporter = nodemailer.createTransport({
    host: ENV.EMAIL_HOST,
    port: ENV.EMAIL_PORT,
    auth: {
      user: ENV.EMAIL_USER,
      pass: ENV.EMAIL_PASS,
    },
  });

  // 2. Define the Email Content
  const mailOptions = {
    from: '"Fortress Support" <support@fortress.com>',
    to: options.email,
    subject: options.subject,
    text: options.message, // Plain text version
    html: options.html, // HTML version (overrides text if provided)
  };

  // 3. Send it!
  await transporter.sendMail(mailOptions);
};

export default sendEmail;

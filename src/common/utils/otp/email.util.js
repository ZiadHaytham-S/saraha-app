import nodemailer from "nodemailer";
import { EMAIL, EMAIL_PASS } from "../../../../config/config.service.js";

export const sendEmail = async ({ to, subject, html }) => {

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: EMAIL,
      pass: EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Saraha App" <${EMAIL}>`,
    to,
    subject,
    html,
  });
};
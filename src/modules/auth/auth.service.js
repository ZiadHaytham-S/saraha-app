
import { CLIENT_ID } from "../../../config/config.service.js";
import { create, findOne, UserModel } from "../../DB/index.js";
import { ProviderEnum } from "../../common/enums/user.enum.js";
import {
  compareHash,
  createLoginCredintals,
  encrypt,
  ErrorExclution,
  generateHash
} from "../../common/utils/index.js";
import { OAuth2Client } from 'google-auth-library';
import { sendEmail } from "../../common/utils/otp/email.util.js";


export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};



export const signup = async (inputs) => {
  const { userName, email, password, phone, role } = inputs;

  const checkEmailExist = await findOne({
    model: UserModel,
    filter: { email },
  });

  if (checkEmailExist) {
    return ErrorExclution({ message: "Email Exist", status: 404 });
  }

  const otp = generateOTP();

  const user = await create({
    model: UserModel,
    data: [
      {
        userName,
        email,
        password: await generateHash({ plainText: password }),
        phone: await encrypt(phone),
        role,
        otpCode: otp,
        otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
    ],
  });

  await sendEmail({
    to: email,
    subject: "Verify Your Email",
    html: `
      <h2>Your OTP Code: ${otp}</h2>
      <p>This code expires in 5 minutes.</p>
    `,
  });

  return {
    message: "Account created. Please verify your email.",
  };
};

export const login = async (inputs, issuer) => {
  const { email, password } = inputs;
  const user = await findOne({
    model: UserModel,
    filter: { email },
  });
  if (!user) {
    return ErrorExclution({ message: "Invalid Login Credentials" });
  }
  if (!user.isEmailVerified) {
    return ErrorExclution({
      message: "Please verify your email first",
      status: 403
    });
  }
  const match = await compareHash({
    plainText: password,
    cipherText: user.password,
  });

  if (!match) {
    return ErrorExclution({ message: "Invalid Login Credentials" });
  }
  // user.phone = await decrypt(user.phone)



  return await createLoginCredintals(user, issuer)
};


export const verfiyGoogleAccount = async (idToken) => {

  const client = new OAuth2Client();

  const ticket = await client.verifyIdToken({
    idToken,
    audience: CLIENT_ID
  });
  const payload = ticket.getPayload();
  if (!payload.email_verified) {
    return ErrorExclution({ message: "Fail to verify this account with google", status: 400 })
  }
  return payload
}

export const loginWithGmail = async ({ idToken }, issuer) => {
  const payload = await verfiyGoogleAccount(idToken)
  const user = await findOne({ model: UserModel, filter: { email: payload.email, provider: ProviderEnum.Google } })

  if (!user) {
    return ErrorExclution({ message: "Invalid login credentials or invalid login approach", status: 404 })
  }

  return await createLoginCredintals(user, issuer)

}




export const signupWithGmail = async ({ idToken }, issuer) => {
  const payload = await verfiyGoogleAccount(idToken)

  const checkEmailExist = await findOne({ model: UserModel, filter: { email: payload.email } })
  console.log({ checkEmailExist });
  if (checkEmailExist) {
    if (checkEmailExist?.provider == ProviderEnum.System) {
      return ErrorExclution({ message: "account already exist with different provider", status: 409 })
    }
    const account = await loginWithGmail({ idToken }, issuer)
    return { account, status: 200 }
  }

  const user = await create({
    model: UserModel, data: {
      firstName: payload.given_name,
      lastName: payload.family_name,
      email: payload.email,
      provider: ProviderEnum.Google,
      profilePictures: payload.picture,
      confirmEmail: new Date()

    }
  })
  return { account: await createLoginCredintals(user, issuer) }

}


export const verifyEmail = async (inputs) => {

  const { email, otp } = inputs;

  const user = await findOne({
    model: UserModel,
    filter: { email }
  });

  if (!user) {
    return ErrorExclution({ message: "User not found", status: 404 });
  }

  if (!user.otpCode || !user.otpExpiresAt) {
    return ErrorExclution({ message: "No OTP found", status: 400 });
  }

  if (new Date() > user.otpExpiresAt) {
    return ErrorExclution({ message: "OTP expired", status: 400 });
  }

  if (user.otpCode !== otp) {
    return ErrorExclution({ message: "Invalid OTP", status: 400 });
  }

  user.isEmailVerified = true;
  user.otpCode = undefined;
  user.otpExpiresAt = undefined;

  await user.save();

  return { message: "Email verified successfully" };
};
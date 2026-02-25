import {
  ACCESS_EXPIRES_IN,
  ADMIN_REFRESH_TOKEN_SECRET_KEY,
  ADMIN_TOKEN_SECRET_KEY,
  REFRESH_EXPIRES_IN,
  USER_REFRESH_TOKEN_SECRET_KEY,
  USER_TOKEN_SECRET_KEY,
} from "../../../../config/config.service.js";
import jwt from "jsonwebtoken";
import { RoleEnum } from "../../enums/user.enum.js";
import { AudienceEnum, TokenTypeEnum } from "../../enums/security.enum.js";
import { ErrorExclution } from "../response/error.js";
import { findOne } from "../../../DB/database.repository.js";
import { UserModel } from "../../../DB/models/user.model.js";

export const generateToken = async ({
  payload = {},
  secret = USER_TOKEN_SECRET_KEY,
  options = {},
} = {}) => {
  return jwt.sign(payload, secret, options);
};

export const verifyToken = async ({
  token,
  secret = USER_TOKEN_SECRET_KEY,
} = {}) => {
  return jwt.verify(token, secret);
};

export const getSignatureToken = async (role) => {
  let accessSignature = undefined;
  let refreshSignature = undefined;
  let audience = AudienceEnum.User;
  switch (role) {
    case RoleEnum.Admin:
      accessSignature = ADMIN_TOKEN_SECRET_KEY;
      refreshSignature = ADMIN_REFRESH_TOKEN_SECRET_KEY;
      audience = AudienceEnum.Admin;
      break;

    default:
      accessSignature = USER_TOKEN_SECRET_KEY;
      refreshSignature = USER_REFRESH_TOKEN_SECRET_KEY;
      audience = AudienceEnum.User;
      break;
  }
  return { accessSignature, refreshSignature, audience };
};

export const getSignatureLevel = async (audienceType) => {
  let signatureLevel;
  switch (audienceType) {
    case AudienceEnum.Admin:
      signatureLevel = RoleEnum.Admin;
      break;

    default:
      signatureLevel = RoleEnum.User;
      break;
  }
  return signatureLevel;
};

export const createLoginCredintals = async (user, issuer) => {
  const { accessSignature, refreshSignature, audience } =
    await getSignatureToken(user.role);
  const access_token = await generateToken({
    payload: { sub: user._id },
    secret: accessSignature,
    options: {
      issuer,
      audience: [TokenTypeEnum.access, audience],
      expiresIn: ACCESS_EXPIRES_IN,
    },
  });

  const refresh_token = await generateToken({
    payload: { sub: user._id },
    secret: refreshSignature,
    options: {
      issuer,
      audience: [TokenTypeEnum.refresh, audience],
      expiresIn: REFRESH_EXPIRES_IN,
    },
  });
  return { access_token, refresh_token };
};



export const decodeToken = async ({
  token ,
  tokenType = TokenTypeEnum.access,
} = {}) => {
  const decoded = jwt.decode(token);
  console.log({ decoded });
  if (!decoded?.aud?.length) {
    return ErrorExclution({ message: "Fail token decoded", status: 400 });
  }
  const [decodeTokenType, aduienceType] = decoded.aud;
  if (decodeTokenType !== tokenType) {
    return ErrorExclution({
      message: `Invalid token type token of type ${decodeTokenType} cannot access this api while we expected token of type ${tokenType}`,
      status: 409,
    });
  }
  const signatureLevel = await getSignatureLevel(aduienceType);

  const { accessSignature, refreshSignature } =
    await getSignatureToken(signatureLevel);
  console.log({ accessSignature, refreshSignature });
  const verifyedData = await verifyToken({
    token,
    secret:
      tokenType == TokenTypeEnum.refresh ? refreshSignature : accessSignature,
  });

  const user = await findOne({model: UserModel, filter:{ _id: verifyedData.sub} , select:'-password -role -phone' });
  if (!user) {
    return ErrorExclution({ message: `Not Register account`, status: 401 });
  }
  return user;
};

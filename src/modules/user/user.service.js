import {
  createLoginCredintals,
  ErrorExclution,
} from "../../common/utils/index.js";
import { findById } from "../../DB/database.repository.js";
import { UserModel } from "../../DB/models/user.model.js";
import fs from 'fs'
export const profile = async (user) => {

  return user;
};

export const rotateToken = async (user, issuer) => {

  return await createLoginCredintals(user, issuer);
};



export const uploadProfilePictureService = async ({ userId, file }) => {

  if (!file) {
    return ErrorExclution({ message: "No file uploaded", status: 400 });
  }

  const user = await findById({ model: UserModel, id: userId });
  console.log({ user });


  if (!user) {
    return ErrorExclution({ message: "User not found", status: 404 });
  }

  if (user.profilePictures && typeof user.profilePictures === "string") {

    const oldPath = `uploads/${user.profilePictures}`;

    if (fs.existsSync(oldPath) && fs.lstatSync(oldPath).isFile()) {
      fs.unlinkSync(oldPath);
    }

  }

  user.profilePictures = file.filename;
  await user.save();

  return {
    message: "Profile image uploaded successfully",
    image: file.filename,
  };
};
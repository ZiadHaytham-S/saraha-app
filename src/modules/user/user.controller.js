import { Router } from "express";
import { successHandling } from "../../common/utils/index.js";
import { profile, rotateToken, uploadProfilePictureService } from "./user.service.js";
import { authentication, authorization } from "../../common/middleware/authentication.middleware.js";
import { TokenTypeEnum } from "../../common/enums/security.enum.js";
import { endPoint } from "./user.authorization.js";
import { upload } from "../../common/middleware/index.js";
const router = Router();
router.get("/",
  authentication(),
  // authorization(endPoint.profile),
  async (req, res, next) => {
    const account = await profile(req.user);
    return successHandling({ res, message: "Done", data: { account } });
  });
router.get('/rotate', authentication(TokenTypeEnum.refresh), async (req, res, next) => {
  const token = await rotateToken(req.user, `${req.protocol}://${req.host}`)
  return successHandling({ res, data: { token } })
})

router.post(
  "/profile-picture",
  authentication(),
  upload.single("image"),
  async (req, res, next) => {

    const result = await uploadProfilePictureService({ userId: req.user._id, file: req.file, });

    return successHandling({ res, status: 200, data: { result }, });
  }
);

export default router;

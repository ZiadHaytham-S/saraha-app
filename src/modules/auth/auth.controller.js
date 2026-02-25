import { Router } from "express";
import { successHandling } from "../../common/utils/index.js";
import { login, loginWithGmail, signup, signupWithGmail, verifyEmail } from "./auth.service.js";
const router = Router()
router.post('/signup', async (req, res, next) => {
    const account = await signup(req.body);
    return successHandling({ res, status: 201, data: { account } })
})
router.post('/login', async (req, res, next) => {
    const token = await login(req.body, `${req.protocol}://${req.host}`);
    return successHandling({ res, data: { token } })
})

router.post('/signup/gmail', async (req, res, next) => {
    console.log(req.body);
    const { account, status = 201 } = await signupWithGmail(req.body, `${req.protocol}://${req.host}`)
    return successHandling({ res, status, data: { account } })

})
router.post('/login/gmail', async (req, res, next) => {
    console.log(req.body);
    const { account, status = 200 } = await loginWithGmail(req.body, `${req.protocol}://${req.host}`)
    return successHandling({ res, status, data: { account } })

})

router.post('/verify-email', async (req, res, next) => {
    const result = await verifyEmail(req.body);
    return successHandling({ res, status: 200, data: { result } })
})

export default router
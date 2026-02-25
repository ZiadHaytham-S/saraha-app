import { TokenTypeEnum } from "../enums/security.enum.js"
import { decodeToken, ErrorExclution } from "../utils/index.js"

export const authentication = (tokenType = TokenTypeEnum.access) => {
    return async (req, res, next) => {
        if (!req.headers?.authorization) {
            return ErrorExclution({ message: "Missing authorization key", status: 401 })
        }
        const { authorization } = req.headers
        const [flag, credential] = authorization.split(" ")
        if (!flag || !credential) {
            return ErrorExclution({ message: "Invalid authorization parts", status: 401 })

        }

        switch (flag) {
            case 'Basic':
                const data = Buffer.from(credential, 'base64').toString()
                const [username, password] = data.split(":")
               

                break;

            case 'Bearer':

                req.user = await decodeToken({ token: credential, tokenType })
                break;

            default:
                break;
        }

        next()
    }
}


export const authorization = (accessRoles = [], tokenType = TokenTypeEnum.access) => {
    return async (req, res, next) => {
        if (!accessRoles.includes(req.user.role)) {
            return ErrorExclution({ message: "not allowed account", status: 403 })
        }
        next()
    }
}
import mongoose from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/enums/index.js";

const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: true,
            minLength: [2, ''],
            maxLength: [25, ''],
        },
        lastName: {
            type: String,
            required: true,
            minLength: [2, ''],
            maxLength: [25, ''],
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        password: {
            type: String,
            required: function () {
                return this.provider == ProviderEnum.System
            }
        },
        phone: {
            type: String
        },
        gender: {
            type: Number,
            enum: Object.values(GenderEnum),
            default: GenderEnum.Male
        },
        provider: {
            type: Number,
            enum: Object.values(ProviderEnum),
            default: ProviderEnum.System
        },
        profilePictures: {
            type: [String]
        },
        coverProfilePictures: {
            type: String
        },
        confirmEmail: Date,
        changeCredentialsTime: Date,
        role: {
            type: Number,
            enum: Object.values(RoleEnum),
            default: RoleEnum.User
        },
        otpCode: String,
        otpExpiresAt: Date,
        isEmailVerified: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true,
        strict: true,
        strictQuery: true,
        autoIndex: true,
        optimisticConcurrency: true
    }
)
userSchema.virtual('userName').set(function (value) {
    const [firstName, lastName] = value.split(" ")
    this.set({ firstName, lastName })
}).get(function () {
    return this.firstName + " " + this.lastName
})
export const UserModel = mongoose.models.User || mongoose.model('User', userSchema)
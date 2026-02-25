import mongoose from 'mongoose';
import { DB_URI } from '../../config/config.service.js';
import { UserModel } from './models/index.js';

export async function connectDB() {
    try {
        const result = await mongoose.connect(DB_URI)
        console.log(`Connected DB 😎`);
        await UserModel.syncIndexes()
        
    } catch (error) {
        console.log(`Fail to connect DB 🤦‍♂️`);
        console.log({error});
        
    }
}
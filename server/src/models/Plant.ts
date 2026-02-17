import mongoose, { Schema, Document } from 'mongoose';

export interface IPlant extends Document {
    commonName: string;
    scientificName: string;
    imageURL: string;
    healthStatus: 'Healthy' | 'Attention' | 'Critical';
    diagnosis: string;
    lastWatered: Date;
    nextWateringDate: Date;
    location: {
        city: string;
        coordinates: [number, number]; 
    };
    healthHistory: Array<{
        date: Date;
        status: string;
        diagnosis: string;
    }>;
    createdAt: Date;
}

const PlantSchema: Schema = new Schema({
    commonName: { type: String, required: true },
    scientificName: { type: String, required: true },
    imageURL: { type: String, required: true },

    healthStatus: {
        type: String,
        enum: ['Healthy', 'Attention', 'Critical'],
        default: 'Healthy'
    },

    diagnosis: { type: String, required: true },

    lastWatered: { type: Date, default: Date.now },
    nextWateringDate: { type: Date },

    location: {
        city: { type: String, default: 'India' },
        coordinates: { type: [Number], index: '2dsphere' }
    },

    healthHistory: [
        {
            date: { type: Date, default: Date.now },
            status: String,
            diagnosis: String
        }
    ]
}, { timestamps: true });

export default mongoose.model<IPlant>('Plant', PlantSchema);
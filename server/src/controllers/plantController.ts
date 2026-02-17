import type { Request, Response } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Plant from '../models/Plant.js';
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export const createPlant = async (req: Request, res: Response) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No image uploaded" });
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
            api_key: process.env.CLOUDINARY_API_KEY!,
            api_secret: process.env.CLOUDINARY_API_SECRET!,
        });
        
        const base64Image = req.file.buffer.toString('base64');
        const uploadResponse = await cloudinary.uploader.upload(`data:${req.file.mimetype};base64,${base64Image}`, {
            folder: 'florametric_plants'
        });
       
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `
            Analyze this plant image. 
            Return ONLY a JSON object with these exact keys:
            {
                "commonName": "string",
                "scientificName": "string",
                "healthStatus": "Healthy" | "Attention" | "Critical", 
                "diagnosis": "string"
            }
            IMPORTANT: The healthStatus MUST be exactly one of these three words: Healthy, Attention, or Critical. 
            Do not use words like 'Excellent' or 'Good'.`;        
            const result = await model.generateContent([
            prompt,
            { inlineData: { data: base64Image, mimeType: req.file.mimetype } }
        ]);

        const rawResponse = result.response.text();

        const cleanJsonString = rawResponse.replace(/```json|```/gi, '').trim();

        const aiResponse = JSON.parse(cleanJsonString);

        const validStatuses = ['Healthy', 'Attention', 'Critical'];
        if (!validStatuses.includes(aiResponse.healthStatus)) {
            aiResponse.healthStatus = 'Healthy';
        }

        const newPlant = new Plant({
            ...aiResponse,
            imageURL: uploadResponse.secure_url,
            lastWatered: new Date()
        });

        await newPlant.save();
        res.status(201).json(newPlant);

    } catch (error: any) {
        console.error("Detailed Error:", error);

        res.status(500).json({
            message: "Analysis failed",
            error: error.message || error
        });
    }
};

export const getAllPlants = async (req: Request, res: Response) => {
    const plants = await Plant.find().sort({ createdAt: -1 });
    res.json(plants);
};

export const waterPlant = async (req: Request, res: Response) => {
    try {
        const plant = await Plant.findByIdAndUpdate(
            req.params.id,
            { lastWatered: new Date() },
            { new: true }
        );
        res.json(plant);
    } catch (error) {
        res.status(500).json({ message: "Update failed" });
    }
};

export const deletePlant = async (req: Request, res: Response) => {
    try {
        await Plant.findByIdAndDelete(req.params.id);
        res.json({ message: "Plant removed from garden" });
    } catch (error) {
        res.status(500).json({ message: "Delete failed" });
    }
};
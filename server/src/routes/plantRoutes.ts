import { Router } from 'express';
import multer from 'multer';
import {
    createPlant,
    getAllPlants,
    waterPlant,
    deletePlant
} from '../controllers/plantController.js';

const router = Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } 
});

router.get('/', getAllPlants);

router.post('/', upload.single('image'), createPlant);

router.patch('/:id/water', waterPlant);

router.delete('/:id', deletePlant);

export default router;
import cron from 'node-cron';
import { syncWeatherAndSchedules } from '../services/weatherService.js';

export const initCronJobs = () => {
    cron.schedule('0 7 * * *', async () => {
        console.log('Running daily weather sync...');
        await syncWeatherAndSchedules();
    });
};
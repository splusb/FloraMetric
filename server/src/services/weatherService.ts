import axios from 'axios';
import Plant from '../models/Plant.js';

export const syncWeatherAndSchedules = async () => {
    try {
        const API_KEY = process.env.OPENWEATHER_API_KEY;
        const url = `https://api.openweathermap.org/data/2.5/weather?q=India&appid=${API_KEY}`;
        const { data } = await axios.get(url);

        const isRaining = data.weather[0].main.toLowerCase().includes('rain');

        if (isRaining) {
            console.log("Rain detected. Shifting schedules...");
            await Plant.updateMany(
                { healthStatus: { $ne: 'Critical' } },
                { $inc: { nextWateringDate: 24 * 60 * 60 * 1000 } }
            );
        }
        return isRaining;
    } catch (error) {
        console.error("Weather sync failed", error);
    }
};
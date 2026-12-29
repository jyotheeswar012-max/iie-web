// Existing prototype-only peril thresholds and sample payout schedule. Not a production policy.
export const CROP_THRESHOLDS: Record<string, { drought_ndvi: number; flood_rain: number; heat_temp: number }> = {
  wheat:     { drought_ndvi:0.28, flood_rain:180, heat_temp:44 },
  cotton:    { drought_ndvi:0.25, flood_rain:160, heat_temp:46 },
  paddy:     { drought_ndvi:0.30, flood_rain:200, heat_temp:40 },
  soybean:   { drought_ndvi:0.27, flood_rain:170, heat_temp:43 },
  groundnut: { drought_ndvi:0.26, flood_rain:155, heat_temp:45 },
  sugarcane: { drought_ndvi:0.32, flood_rain:210, heat_temp:41 },
  maize:     { drought_ndvi:0.29, flood_rain:175, heat_temp:44 },
  chilli:    { drought_ndvi:0.24, flood_rain:150, heat_temp:47 },
  tomato:    { drought_ndvi:0.30, flood_rain:160, heat_temp:42 },
  onion:     { drought_ndvi:0.26, flood_rain:145, heat_temp:43 },
  default:   { drought_ndvi:0.28, flood_rain:180, heat_temp:44 },
};

export const PAYOUTS: Record<string,Record<string,number>> = {
    drought:  {Cotton:48200,Paddy:32800,Wheat:62500,Soybean:28400,Groundnut:38600,Sugarcane:72000,Maize:36000,Chilli:88000,Tomato:68000,Onion:52000,default:42000},
    flood:    {Paddy:55000,Cotton:41000,Wheat:38000,Soybean:44000,Groundnut:36000,Sugarcane:60000,Maize:42000,Chilli:72000,Tomato:58000,Onion:48000,default:45000},
    heatwave: {Soybean:28400,Cotton:52000,Wheat:44000,Tomato:68000,Onion:55000,Maize:38000,Chilli:82000,Paddy:35000,Groundnut:44000,default:38000},
    cyclone:  {Paddy:61000,Cotton:58000,Wheat:52000,Sugarcane:75000,Maize:55000,default:55000},
  };

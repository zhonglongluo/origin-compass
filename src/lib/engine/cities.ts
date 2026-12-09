import { CityPreset, MBTIType } from "./types";

export const CITY_PRESETS: CityPreset[] = [
  { id: "shanghai", name: { en: "Shanghai, China", zh: "中国 · 上海" }, lat: 31.2304, lng: 121.4737, utcOffset: 8 },
  { id: "beijing", name: { en: "Beijing, China", zh: "中国 · 北京" }, lat: 39.9042, lng: 116.4074, utcOffset: 8 },
  { id: "shenzhen", name: { en: "Shenzhen / HK", zh: "中国 · 深圳 / 香港" }, lat: 22.5431, lng: 114.0579, utcOffset: 8 },
  { id: "chengdu", name: { en: "Chengdu, China", zh: "中国 · 成都" }, lat: 30.5728, lng: 104.0668, utcOffset: 8 },
  { id: "taipei", name: { en: "Taipei, Taiwan", zh: "中国 · 台北" }, lat: 25.033, lng: 121.5654, utcOffset: 8 },
  { id: "singapore", name: { en: "Singapore", zh: "新加坡" }, lat: 1.3521, lng: 103.8198, utcOffset: 8 },
  { id: "tokyo", name: { en: "Tokyo, Japan", zh: "日本 · 东京" }, lat: 35.6762, lng: 139.6503, utcOffset: 9 },
  { id: "newyork", name: { en: "New York, USA", zh: "美国 · 纽约" }, lat: 40.7128, lng: -74.006, utcOffset: -5 },
  { id: "sf", name: { en: "San Francisco, USA", zh: "美国 · 旧金山" }, lat: 37.7749, lng: -122.4194, utcOffset: -8 },
  { id: "la", name: { en: "Los Angeles, USA", zh: "美国 · 洛杉矶" }, lat: 34.0522, lng: -118.2437, utcOffset: -8 },
  { id: "toronto", name: { en: "Toronto, Canada", zh: "加拿大 · 多伦多" }, lat: 43.6532, lng: -79.3832, utcOffset: -5 },
  { id: "vancouver", name: { en: "Vancouver, Canada", zh: "加拿大 · 温哥华" }, lat: 49.2827, lng: -123.1207, utcOffset: -8 },
  { id: "london", name: { en: "London, UK", zh: "英国 · 伦敦" }, lat: 51.5074, lng: -0.1278, utcOffset: 0 },
  { id: "paris", name: { en: "Paris, France", zh: "法国 · 巴黎" }, lat: 48.8566, lng: 2.3522, utcOffset: 1 },
  { id: "sydney", name: { en: "Sydney, Australia", zh: "澳大利亚 · 悉尼" }, lat: -33.8688, lng: 151.2093, utcOffset: 10 },
];

export const MBTI_TYPES: MBTIType[] = [
  "INTJ", "INTP", "ENTJ", "ENTP",
  "INFJ", "INFP", "ENFJ", "ENFP",
  "ISTJ", "ISFJ", "ESTJ", "ESFJ",
  "ISTP", "ISFP", "ESTP", "ESFP",
];

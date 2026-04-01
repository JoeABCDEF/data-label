export interface PlanetData {
  id: string
  name: string
  englishName: string
  color: string
  radius: number
  mass: string
  distanceFromSun: string
  distanceScale: number
  radiusScale: number
  orbitalPeriod: string
  orbitalPeriodDays: number
  rotationPeriod: string
  rotationPeriodHours: number
  averageTemperature: string
  moons: number
  description: string
  orbitalSpeed: number
}

export const PLANETS: PlanetData[] = [
  {
    id: 'mercury',
    name: '水星',
    englishName: 'Mercury',
    color: '#b5b5b5',
    radius: 2440,
    mass: '3.30 × 10²³ kg',
    distanceFromSun: '5790 万 km',
    distanceScale: 25,
    radiusScale: 0.4,
    orbitalPeriod: '88 地球日',
    orbitalPeriodDays: 88,
    rotationPeriod: '58.6 地球日',
    rotationPeriodHours: 1407.6,
    averageTemperature: '167°C',
    moons: 0,
    description: '水星是太阳系中最小的行星，也是距离太阳最近的行星。它的表面布满陨石坑，与月球非常相似。水星没有大气层保护，昼夜温差极大，白天温度可达430°C，夜间降至-180°C。',
    orbitalSpeed: 4.74
  },
  {
    id: 'venus',
    name: '金星',
    englishName: 'Venus',
    color: '#e6c87a',
    radius: 6052,
    mass: '4.87 × 10²⁴ kg',
    distanceFromSun: '1.082 亿 km',
    distanceScale: 38,
    radiusScale: 0.7,
    orbitalPeriod: '225 地球日',
    orbitalPeriodDays: 225,
    rotationPeriod: '243 地球日',
    rotationPeriodHours: 5832,
    averageTemperature: '464°C',
    moons: 0,
    description: '金星是太阳系中最热的行星，被厚厚的二氧化碳大气层包裹，产生强烈的温室效应。它是夜空中最亮的天体之一，被称为"启明星"或"长庚星"。金星的自转方向与大多数行星相反。',
    orbitalSpeed: 3.5
  },
  {
    id: 'earth',
    name: '地球',
    englishName: 'Earth',
    color: '#6b93d6',
    radius: 6371,
    mass: '5.97 × 10²⁴ kg',
    distanceFromSun: '1.496 亿 km',
    distanceScale: 52,
    radiusScale: 0.75,
    orbitalPeriod: '365.25 地球日',
    orbitalPeriodDays: 365.25,
    rotationPeriod: '24 小时',
    rotationPeriodHours: 24,
    averageTemperature: '15°C',
    moons: 1,
    description: '地球是太阳系中唯一已知存在生命的行星。它拥有液态水、适宜的温度和保护性大气层。地球的71%表面被水覆盖，拥有一颗天然卫星——月球。',
    orbitalSpeed: 3
  },
  {
    id: 'mars',
    name: '火星',
    englishName: 'Mars',
    color: '#c1440e',
    radius: 3390,
    mass: '6.42 × 10²³ kg',
    distanceFromSun: '2.279 亿 km',
    distanceScale: 68,
    radiusScale: 0.55,
    orbitalPeriod: '687 地球日',
    orbitalPeriodDays: 687,
    rotationPeriod: '24.6 小时',
    rotationPeriodHours: 24.6,
    averageTemperature: '-65°C',
    moons: 2,
    description: '火星被称为"红色星球"，因其表面富含氧化铁而呈现红色。它拥有太阳系最高的山峰——奥林帕斯山，高度达21.9公里。火星是人类深空探测的重点目标。',
    orbitalSpeed: 2.4
  },
  {
    id: 'jupiter',
    name: '木星',
    englishName: 'Jupiter',
    color: '#d8ca9d',
    radius: 69911,
    mass: '1.90 × 10²⁷ kg',
    distanceFromSun: '7.785 亿 km',
    distanceScale: 95,
    radiusScale: 1.8,
    orbitalPeriod: '11.86 地球年',
    orbitalPeriodDays: 4333,
    rotationPeriod: '9.9 小时',
    rotationPeriodHours: 9.9,
    averageTemperature: '-110°C',
    moons: 95,
    description: '木星是太阳系中最大的行星，质量是其他所有行星总和的2.5倍。它著名的大红斑是一个持续了数百年的巨大风暴，直径可容纳数个地球。木星拥有95颗已知卫星。',
    orbitalSpeed: 1.3
  },
  {
    id: 'saturn',
    name: '土星',
    englishName: 'Saturn',
    color: '#f4d59e',
    radius: 58232,
    mass: '5.68 × 10²⁶ kg',
    distanceFromSun: '14.33 亿 km',
    distanceScale: 130,
    radiusScale: 1.55,
    orbitalPeriod: '29.46 地球年',
    orbitalPeriodDays: 10759,
    rotationPeriod: '10.7 小时',
    rotationPeriodHours: 10.7,
    averageTemperature: '-140°C',
    moons: 146,
    description: '土星以其壮观的行星环系统而闻名，主要由冰粒和岩石碎片组成。土星的密度非常低，如果有足够大的水池，它甚至可以漂浮在水面上。它拥有146颗已知卫星。',
    orbitalSpeed: 0.9
  },
  {
    id: 'uranus',
    name: '天王星',
    englishName: 'Uranus',
    color: '#d1e7e7',
    radius: 25362,
    mass: '8.68 × 10²⁵ kg',
    distanceFromSun: '28.77 亿 km',
    distanceScale: 170,
    radiusScale: 1.1,
    orbitalPeriod: '84.01 地球年',
    orbitalPeriodDays: 30687,
    rotationPeriod: '17.2 小时',
    rotationPeriodHours: 17.2,
    averageTemperature: '-195°C',
    moons: 28,
    description: '天王星是太阳系中最独特的行星之一，它的自转轴几乎与公转平面平行，像是"躺着"绕太阳运行。它呈现淡蓝色是因为大气中含有甲烷。',
    orbitalSpeed: 0.65
  },
  {
    id: 'neptune',
    name: '海王星',
    englishName: 'Neptune',
    color: '#5b5ddf',
    radius: 24622,
    mass: '1.02 × 10²⁶ kg',
    distanceFromSun: '45.04 亿 km',
    distanceScale: 210,
    radiusScale: 1.05,
    orbitalPeriod: '164.8 地球年',
    orbitalPeriodDays: 60190,
    rotationPeriod: '16.1 小时',
    rotationPeriodHours: 16.1,
    averageTemperature: '-200°C',
    moons: 16,
    description: '海王星是太阳系中最远的行星，拥有太阳系中最强的风暴，风速可达2100公里/小时。它的蓝色外观来自大气中的甲烷。海王星是唯一通过数学计算预测而非观测发现的行星。',
    orbitalSpeed: 0.5
  }
]

export const SUN_DATA = {
  id: 'sun',
  name: '太阳',
  englishName: 'Sun',
  color: '#ffdd55',
  radius: 696340,
  mass: '1.99 × 10³⁰ kg',
  radiusScale: 4,
  description: '太阳是太阳系的中心天体，是一颗黄矮星。它包含了太阳系99.86%的质量，通过核聚变持续释放能量，为地球提供光和热。'
}

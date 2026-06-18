const dayjs = require("dayjs");

const SKILLS = [
  "search_rescue",
  "obstacle_breaking",
  "transport",
  "medical_aid",
  "detection",
  "communication",
];
const DISASTER_TYPES = [
  "earthquake",
  "fire",
  "flood",
  "typhoon",
  "landslide",
  "chemical_leak",
  "building_collapse",
];

const getRequiredSkills = (type) => {
  const base = ["search_rescue", "detection"];
  switch (type) {
    case "earthquake":
    case "building_collapse":
      return [...base, "obstacle_breaking", "medical_aid", "transport"];
    case "fire":
      return [...base, "obstacle_breaking", "communication"];
    case "flood":
    case "typhoon":
      return [...base, "transport", "medical_aid"];
    case "landslide":
      return [...base, "obstacle_breaking", "transport"];
    case "chemical_leak":
      return ["detection", "communication", "transport", "medical_aid"];
    default:
      return base;
  }
};

let counter = 0;
const nextId = (prefix) => `${prefix}-TEST-${Date.now()}-${++counter}`;

const createRobot = (overrides = {}) => ({
  id: nextId("ROB"),
  name: `测试机器人-${counter}`,
  model: "RR-X1",
  skills: ["search_rescue", "detection"],
  status: "idle",
  batteryLevel: 100,
  location: {
    lat: 31.2304,
    lng: 121.4737,
    address: "测试地点",
  },
  deployDate: dayjs().format("YYYY-MM-DD"),
  ...overrides,
});

const createDisaster = (overrides = {}) => {
  const type = overrides.type || "earthquake";
  return {
    id: nextId("DIS"),
    type,
    location: {
      lat: 31.2304,
      lng: 121.4737,
      address: "测试灾情地点",
      region: "测试区域",
    },
    severity: 4,
    reportTime: dayjs().format("YYYY-MM-DD HH:mm:ss"),
    casualties: { trapped: 5, injured: 10, safe: 50 },
    requiredSkills: getRequiredSkills(type),
    gap: 3,
    ...overrides,
  };
};

module.exports = {
  SKILLS,
  DISASTER_TYPES,
  getRequiredSkills,
  createRobot,
  createDisaster,
};

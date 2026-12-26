/** The departments of each region, starting with the one of the region's capital. */
const DEPARTMENTS: Record<string, string> = {
  ARA: '69 01 03 07 15 26 38 42 43 63 73 74',
  BFC: '21 25 39 58 70 71 89 90',
  BRE: '35 22 29 56',
  CVL: '45 18 28 36 37 41',
  COR: '2A 2B 20',
  GES: '67 08 10 51 52 54 55 57 68 88',
  HDF: '59 02 60 62 80',
  IDF: '75 77 78 91 92 93 94 95',
  NOR: '76 14 27 50 61',
  NAQ: '33 16 17 19 23 24 40 47 64 79 86 87',
  OCC: '31 09 11 12 30 32 34 46 48 65 66 81 82',
  PDL: '44 49 53 72 85',
  PAC: '13 04 05 06 83 84',
  GP: '971',
  MQ: '972',
  GF: '973',
  RE: '974',
  YT: '976',
};

const REGION_BY_DEPARTMENT = new Map(
  Object.entries(DEPARTMENTS).flatMap(([region, departments]) => departments.split(' ').map((department) => [department, region])),
);

export const getFrenchRegion = (department: string): string => REGION_BY_DEPARTMENT.get(department) ?? '';
export const getMainDepartment = (region: string): string | undefined => DEPARTMENTS[region]?.split(' ')[0];

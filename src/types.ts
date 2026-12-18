export type DistrictName =
  | 'Covent Garden'
  | 'Marylebone'
  | 'Soho'
  | 'Fitzrovia'
  | 'Bloomsbury'
  | 'Clerkenwell';

export interface FloorplanRoom {
  name: string;
  dimensions: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fill?: string;
}

export interface Residence {
  id: string;
  title: string;
  address: string;
  postcode: string;
  district: DistrictName;
  price: number;
  priceLabel: string;
  shortPrice: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  floor: string;
  ceilingHeight: string;
  tenure: string;
  serviceCharge: string;
  epc: string;
  aspect: string;
  image: string;
  imageAlt: string;
  architecturalStyle: string;
  headline: string;
  description: string;
  highlights: string[];
  nearestStations: { name: string; walkMinutes: number; lines: string }[];
  mapPosition: { x: number; y: number };
  floorplan: {
    totalDimensions: string;
    orientation: string;
    rooms: FloorplanRoom[];
  };
}

export interface DistrictProfile {
  name: DistrictName;
  postcode: string;
  character: string;
  avgPriceSqft: string;
  typicalTenure: string;
  transitHub: string;
  summary: string;
  landmarks: string[];
}

export interface BookingRecord {
  id: string;
  reference: string;
  residenceId: string;
  residenceTitle: string;
  residenceAddress: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  viewingType: 'In-Person Viewing' | 'Live Video Tour';
  date: string;
  timeSlot: string;
  notes: string;
  createdAt: string;
}

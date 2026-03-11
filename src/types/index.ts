export type City = {
  id?: number | string;
  name: string;
  country: string;
  coordinates?: { latitude: number; longitude: number };
};

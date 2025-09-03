
export interface Mathematician {
  name: string;
  overview: string;
  biographyUrl: string;
  isDirectMatch: boolean;
}

export interface GeminiResponse {
  name: string;
  urlSlug: string;
  overview: string;
  isDirectMatch: boolean;
}
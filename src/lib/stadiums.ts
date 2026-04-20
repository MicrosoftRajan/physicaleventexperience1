export type Stadium = {
  id: string;
  name: string;
  city: string;
  state: string;
  sport?: "cricket" | "football" | "multi";
};

// Curated India stadium list (major venues). Expand anytime.
export const INDIA_STADIUMS: Stadium[] = [
  { id: "narendra-modi-ahmedabad", name: "Narendra Modi Stadium", city: "Ahmedabad", state: "Gujarat", sport: "cricket" },
  { id: "eden-gardens-kolkata", name: "Eden Gardens", city: "Kolkata", state: "West Bengal", sport: "cricket" },
  { id: "wankhede-mumbai", name: "Wankhede Stadium", city: "Mumbai", state: "Maharashtra", sport: "cricket" },
  { id: "arun-jaitley-delhi", name: "Arun Jaitley Stadium", city: "Delhi", state: "Delhi", sport: "cricket" },
  { id: "m-chinnaswamy-bengaluru", name: "M. Chinnaswamy Stadium", city: "Bengaluru", state: "Karnataka", sport: "cricket" },
  { id: "m-a-chidambaram-chennai", name: "M. A. Chidambaram Stadium (Chepauk)", city: "Chennai", state: "Tamil Nadu", sport: "cricket" },
  { id: "rajiv-gandhi-hyderabad", name: "Rajiv Gandhi International Cricket Stadium", city: "Hyderabad", state: "Telangana", sport: "cricket" },
  { id: "sawai-mansingh-jaipur", name: "Sawai Mansingh Stadium", city: "Jaipur", state: "Rajasthan", sport: "cricket" },
  { id: "punjab-cricket-mohali", name: "Punjab Cricket Association IS Bindra Stadium", city: "Mohali", state: "Punjab", sport: "cricket" },
  { id: "bharat-ratna-lucknow", name: "Bharat Ratna Shri Atal Bihari Vajpayee Ekana Cricket Stadium", city: "Lucknow", state: "Uttar Pradesh", sport: "cricket" },
  { id: "holkar-indore", name: "Holkar Stadium", city: "Indore", state: "Madhya Pradesh", sport: "cricket" },
  { id: "green-park-kanpur", name: "Green Park Stadium", city: "Kanpur", state: "Uttar Pradesh", sport: "cricket" },
  { id: "hpca-dharamshala", name: "HPCA Stadium", city: "Dharamshala", state: "Himachal Pradesh", sport: "cricket" },
  { id: "barabati-cuttack", name: "Barabati Stadium", city: "Cuttack", state: "Odisha", sport: "multi" },
  { id: "jsca-ranchi", name: "JSCA International Stadium Complex", city: "Ranchi", state: "Jharkhand", sport: "cricket" },
  { id: "aca-barsapara-guwahati", name: "ACA Stadium (Barsapara)", city: "Guwahati", state: "Assam", sport: "cricket" },
  { id: "greenfield-thiruvananthapuram", name: "Greenfield International Stadium", city: "Thiruvananthapuram", state: "Kerala", sport: "multi" },
  { id: "jln-delhi", name: "Jawaharlal Nehru Stadium", city: "Delhi", state: "Delhi", sport: "football" },
  { id: "salt-lake-kolkata", name: "Salt Lake Stadium (Vivekananda Yuba Bharati Krirangan)", city: "Kolkata", state: "West Bengal", sport: "football" },
  { id: "fatorda-goa", name: "Pandit Jawaharlal Nehru Stadium (Fatorda)", city: "Margao", state: "Goa", sport: "football" },
  { id: "kanteerava-bengaluru", name: "Sree Kanteerava Stadium", city: "Bengaluru", state: "Karnataka", sport: "football" },
  { id: "shree-shiv-chhatrapati-pune", name: "Shree Shiv Chhatrapati Sports Complex", city: "Pune", state: "Maharashtra", sport: "multi" },
  { id: "gmc-balewadi-pune", name: "Balewadi Stadium", city: "Pune", state: "Maharashtra", sport: "multi" },
];

export const DEFAULT_STADIUM_ID = INDIA_STADIUMS[0]?.id ?? "narendra-modi-ahmedabad";

export function stadiumLabel(s: Stadium) {
  return `${s.name} — ${s.city}, ${s.state}`;
}


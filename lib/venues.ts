export interface WeddingVenue {
  name: string;
  city: string;
  mapsUrl: string;
}

export interface VenueRegionGroup {
  region: string;
  venues: WeddingVenue[];
}

export const SRI_LANKAN_VENUE_GROUPS: VenueRegionGroup[] = [
  {
    region: "Colombo & Suburbs",
    venues: [
      {
        name: "Shangri-La Hotel, Colombo",
        city: "Colombo 02",
        mapsUrl: "https://maps.google.com/?q=Shangri-La+Hotel+Colombo",
      },
      {
        name: "Cinnamon Grand Colombo",
        city: "Colombo 03",
        mapsUrl: "https://maps.google.com/?q=Cinnamon+Grand+Colombo",
      },
      {
        name: "Galle Face Hotel",
        city: "Colombo 03",
        mapsUrl: "https://maps.google.com/?q=Galle+Face+Hotel+Colombo",
      },
      {
        name: "Hilton Colombo",
        city: "Colombo 01",
        mapsUrl: "https://maps.google.com/?q=Hilton+Colombo",
      },
      {
        name: "The Kingsbury Colombo",
        city: "Colombo 01",
        mapsUrl: "https://maps.google.com/?q=The+Kingsbury+Colombo",
      },
      {
        name: "Taj Samudra Colombo",
        city: "Colombo 03",
        mapsUrl: "https://maps.google.com/?q=Taj+Samudra+Colombo",
      },
      {
        name: "Waters Edge Hotel",
        city: "Battaramulla",
        mapsUrl: "https://maps.google.com/?q=Waters+Edge+Battaramulla",
      },
      {
        name: "Marino Beach Colombo",
        city: "Colombo 03",
        mapsUrl: "https://maps.google.com/?q=Marino+Beach+Colombo",
      },
      {
        name: "Eagles' Lakeside Banquet & Convention Hall",
        city: "Attidiya, Dehiwala",
        mapsUrl: "https://maps.google.com/?q=Eagles+Lakeside+Attidiya",
      },
    ],
  },
  {
    region: "Negombo & Mount Lavinia",
    venues: [
      {
        name: "Mount Lavinia Hotel",
        city: "Mount Lavinia",
        mapsUrl: "https://maps.google.com/?q=Mount+Lavinia+Hotel",
      },
      {
        name: "Jetwing Blue",
        city: "Negombo",
        mapsUrl: "https://maps.google.com/?q=Jetwing+Blue+Negombo",
      },
      {
        name: "Jetwing Beach",
        city: "Negombo",
        mapsUrl: "https://maps.google.com/?q=Jetwing+Beach+Negombo",
      },
      {
        name: "Heritance Negombo",
        city: "Negombo",
        mapsUrl: "https://maps.google.com/?q=Heritance+Negombo",
      },
      {
        name: "Avenra Garden Hotel",
        city: "Negombo",
        mapsUrl: "https://maps.google.com/?q=Avenra+Garden+Hotel+Negombo",
      },
    ],
  },
  {
    region: "Kandy & Hill Country",
    venues: [
      {
        name: "Earl's Regency Hotel",
        city: "Tennekumbura, Kandy",
        mapsUrl: "https://maps.google.com/?q=Earls+Regency+Hotel+Kandy",
      },
      {
        name: "Mahaweli Reach Hotel",
        city: "Kandy",
        mapsUrl: "https://maps.google.com/?q=Mahaweli+Reach+Hotel+Kandy",
      },
      {
        name: "The Golden Crown Hotel",
        city: "Ampitiya, Kandy",
        mapsUrl: "https://maps.google.com/?q=The+Golden+Crown+Hotel+Kandy",
      },
      {
        name: "Cinnamon Citadel Kandy",
        city: "Kandy",
        mapsUrl: "https://maps.google.com/?q=Cinnamon+Citadel+Kandy",
      },
      {
        name: "The Grand Hotel Nuwara Eliya",
        city: "Nuwara Eliya",
        mapsUrl: "https://maps.google.com/?q=The+Grand+Hotel+Nuwara+Eliya",
      },
    ],
  },
  {
    region: "Galle & Southern Coast",
    venues: [
      {
        name: "Jetwing Lighthouse",
        city: "Galle",
        mapsUrl: "https://maps.google.com/?q=Jetwing+Lighthouse+Galle",
      },
      {
        name: "Amari Galle",
        city: "Galle",
        mapsUrl: "https://maps.google.com/?q=Amari+Galle",
      },
      {
        name: "Le Grand Galle",
        city: "Galle",
        mapsUrl: "https://maps.google.com/?q=Le+Grand+Galle",
      },
      {
        name: "Cape Weligama",
        city: "Weligama",
        mapsUrl: "https://maps.google.com/?q=Cape+Weligama",
      },
      {
        name: "Anantara Peace Haven Tangalle",
        city: "Tangalle",
        mapsUrl: "https://maps.google.com/?q=Anantara+Peace+Haven+Tangalle",
      },
    ],
  },
  {
    region: "Anuradhapura & Cultural Triangle",
    venues: [
      {
        name: "Heritance Kandalama",
        city: "Dambulla",
        mapsUrl: "https://maps.google.com/?q=Heritance+Kandalama+Dambulla",
      },
      {
        name: "Aliya Resort & Spa",
        city: "Sigiriya",
        mapsUrl: "https://maps.google.com/?q=Aliya+Resort+and+Spa+Sigiriya",
      },
      {
        name: "Heritage Hotel Anuradhapura",
        city: "Anuradhapura",
        mapsUrl: "https://maps.google.com/?q=Heritage+Hotel+Anuradhapura",
      },
      {
        name: "Rajarata Hotel",
        city: "Anuradhapura",
        mapsUrl: "https://maps.google.com/?q=Rajarata+Hotel+Anuradhapura",
      },
    ],
  },
  {
    region: "Kurunegala & North Western",
    venues: [
      {
        name: "Hotel Blue Sky",
        city: "Kurunegala",
        mapsUrl: "https://maps.google.com/?q=Hotel+Blue+Sky+Kurunegala",
      },
      {
        name: "Kandyan Reach Hotel",
        city: "Kurunegala",
        mapsUrl: "https://maps.google.com/?q=Kandyan+Reach+Hotel+Kurunegala",
      },
      {
        name: "Amaya Lake / Anantaya Resort & Spa",
        city: "Chilaw",
        mapsUrl: "https://maps.google.com/?q=Anantaya+Resort+and+Spa+Chilaw",
      },
    ],
  },
  {
    region: "Jaffna & Northern",
    venues: [
      {
        name: "Jetwing Jaffna",
        city: "Jaffna",
        mapsUrl: "https://maps.google.com/?q=Jetwing+Jaffna",
      },
      {
        name: "Fox Jaffna",
        city: "Kokuvil, Jaffna",
        mapsUrl: "https://maps.google.com/?q=Fox+Jaffna",
      },
      {
        name: "North Gate by Jetwing",
        city: "Jaffna",
        mapsUrl: "https://maps.google.com/?q=North+Gate+by+Jetwing+Jaffna",
      },
      {
        name: "Valampuri Hotel",
        city: "Jaffna",
        mapsUrl: "https://maps.google.com/?q=Valampuri+Hotel+Jaffna",
      },
    ],
  },
];

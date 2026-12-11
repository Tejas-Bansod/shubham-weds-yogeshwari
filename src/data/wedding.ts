import type { WeddingInvitation } from "@/types/data";
import { WEDDING_ASSETS } from "@/lib/assets";

/**
 * Central wedding invitation data matching WeddingInvitation schema.
 * Edit this file to update names, dates, venues, families, ceremonies, and RSVP details.
 */
export const WEDDING_DATA: WeddingInvitation = {
  id: "subham-yogeshwari-2027",
  slug: "subham-yogeshwari",

  basicDetails: {
    weddingTitle: "शुभ विवाह • Shubham & Yogeshwari",
    weddingDate: "2027-01-27T09:45:00+05:30",
    weddingTime: "9:45 AM onwards",
    weddingVenue: "Grand Evetica",
    weddingAddress: "Near N.I.T Garden, Revati Nagar, Besa, Besa Pipla, Maharashtra 440037",
    googleMapsUrl: "https://maps.app.goo.gl/YU8bS8fjpgttLPSZA",
    rsvpDeadline: "2027-01-20",
  },

  groom: {
    fullName: "Shubham Bhaurao Nanote",
    fatherName: "Bhaurao Nanote",
    motherName: "Archana Nanote",
    photo: WEDDING_ASSETS.images.groomPhoto,
  },

  bride: {
    fullName: "Yogeshwari Ashok Bansod",
    fatherName: "Ashok Bansod",
    motherName: "Jayashri Bansod",
    photo: WEDDING_ASSETS.images.bridePhoto,
  },

  families: {
    groomGrandparents: ["Nanote Family"],
    brideGrandparents: ["Bansod Family"],
    groomFamilyMembers: ["Bhaurao Nanote", "Archana Nanote"],
    brideFamilyMembers: ["Ashok Bansod", "Jayashri Bansod"],
  },

  ceremonies: [
    {
      id: "mehendi",
      name: "मेहंदी • Mehendi",
      description: "Intricate henna artistry, folk melodies & festive sweets.",
      date: "24 Jan 2027",
      startTime: "03:00 PM",
      endTime: "07:00 PM",
      venue: "Bansod Residence",
      address: "Nagpur, Maharashtra",
      dressCode: "Emerald Green & Floral",
      order: 1,
      enabled: true,
    },
    {
      id: "haldi",
      name: "हळद • Haldi Ubtan",
      description: "Sacred turmeric blessings with marigold showers & dholak.",
      date: "25 Jan 2027",
      startTime: "11:00 AM",
      endTime: "02:00 PM",
      venue: "Bansod Residence",
      address: "Nagpur, Maharashtra",
      dressCode: "Yellow & Marigold Traditional",
      order: 2,
      enabled: true,
    },
    {
      id: "sangeet",
      name: "संगीत • Sangeet Sandhya",
      description: "An evening of classical rhythms, family dances & celebration.",
      date: "26 Jan 2027",
      startTime: "07:00 PM",
      endTime: "11:30 PM",
      venue: "Grand Evetica",
      address: "Near N.I.T Garden, Revati Nagar, Besa, Besa Pipla, Maharashtra 440037",
      dressCode: "Royal Indo-Western / Silk",
      order: 3,
      enabled: true,
    },
    {
      id: "vivah",
      name: "शुभमंगल • Shubh Vivah",
      description: "Baraat welcome, Mangalashtak, Varmala & sacred Saptapadi.",
      date: "27 Jan 2027",
      startTime: "09:45 AM",
      endTime: "02:00 PM",
      venue: "Grand Evetica",
      address: "Near N.I.T Garden, Revati Nagar, Besa, Besa Pipla, Maharashtra 440037",
      dressCode: "Traditional Indian Attire",
      order: 4,
      enabled: true,
    },
  ],

  invitation: {
    heading: "॥ श्री गणेशाय नमः ॥",
    message:
      "या मंगल परिणय सोहळ्यास आपली स्नेहपूर्ण उपस्थिती व शुभाशीर्वाद प्रार्थनीय आहेत. Join us as we celebrate love, rituals, and togetherness.",
    blessing:
      "With the blessings of Shri Bhaurao & Smt. Archana Nanote and Shri Ashok & Smt. Jayashri Bansod",
    language: "mr",
  },

  customization: {
    theme: "traditional",
    primaryColor: "#8B1E24",
    secondaryColor: "#C99A3B",
    layout: "multi-section",
    musicEnabled: false,
  },

  media: {
    gallery: [
      WEDDING_ASSETS.images.bridePhoto,
      WEDDING_ASSETS.images.groomPhoto,
      WEDDING_ASSETS.images.bridePhoto,
      WEDDING_ASSETS.images.groomPhoto,
    ],
  },

  coupleStory: {
    enabled: true,
    title: "Our Journey Together",
    description:
      "Two families, shared traditions, and a lifetime of memories beginning under the sacred Mandap.",
  },

  rsvp: {
    enabled: true,
    contactName: "Rohan Sharma",
    phoneNumber: "+91 91305 73765",
    whatsappNumber: "+91 91305 73765",
    allowGuestCount: true,
    allowFoodPreferences: true,
  },

  additionalInformation: {
    dressCode: "Traditional Indian / Festive Ethnic",
    weddingHashtag: "#ShubhamWedsYogeshwari",
    guestInstructions: "Please arrive 30 minutes prior to the Baraat welcome.",
    parkingInformation: "Valet parking available at the Palace East Gate.",
    accommodationInformation: "Rooms reserved at Heritage Wing for outstation guests.",
  },

  settings: {
    isPublished: true,
    isPublic: true,
    createdAt: new Date("2026-12-03T00:00:00Z"),
    updatedAt: new Date("2026-12-03T00:00:00Z"),
  },
};

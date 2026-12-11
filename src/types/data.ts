export interface WeddingInvitation {
  id: string;
  slug: string;

  basicDetails: {
    weddingTitle?: string;
    weddingDate: string;
    weddingTime?: string;
    weddingVenue: string;
    weddingAddress: string;
    googleMapsUrl?: string;
    rsvpDeadline?: string;
  };

  groom: {
    fullName: string;
    fatherName?: string;
    motherName?: string;
    photo?: string;
  };

  bride: {
    fullName: string;
    fatherName?: string;
    motherName?: string;
    photo?: string;
  };

  families?: {
    groomGrandparents?: string[];
    brideGrandparents?: string[];
    groomFamilyMembers?: string[];
    brideFamilyMembers?: string[];
  };

  ceremonies: WeddingCeremony[];

  invitation: {
    heading?: string;
    message?: string;
    blessing?: string;
    language: "en" | "hi" | "mr" | "gu" | "other";
    customLanguage?: string;
  };

  customization: {
    theme: "traditional" | "royal" | "floral" | "modern" | "custom";
    primaryColor?: string;
    secondaryColor?: string;
    fontStyle?: string;
    layout: "single-page" | "multi-section";
    backgroundMusic?: string;
    musicEnabled?: boolean;
  };

  media?: {
    couplePhotos?: string[];
    groomPhotos?: string[];
    bridePhotos?: string[];
    familyPhotos?: string[];
    videos?: string[];
    gallery?: string[];
  };

  coupleStory?: {
    enabled: boolean;
    title?: string;
    description?: string;
    images?: string[];
  };

  rsvp?: {
    enabled: boolean;
    contactName?: string;
    phoneNumber?: string;
    whatsappNumber?: string;
    email?: string;
    allowGuestCount?: boolean;
    allowFoodPreferences?: boolean;
  };

  additionalInformation?: {
    dressCode?: string;
    weddingHashtag?: string;
    guestInstructions?: string;
    parkingInformation?: string;
    accommodationInformation?: string;
  };

  settings: {
    isPublished: boolean;
    isPublic: boolean;
    customDomain?: string;
    qrCode?: string;
    createdAt: Date;
    updatedAt: Date;
  };
}

export interface WeddingCeremony {
  id: string;
  name: string;
  description?: string;
  date: string;
  startTime: string;
  endTime?: string;
  venue: string;
  address: string;
  googleMapsUrl?: string;
  dressCode?: string;
  coverImage?: string;
  order: number;
  enabled: boolean;
}
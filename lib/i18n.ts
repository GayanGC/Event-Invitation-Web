import type { EventCategory, SupportedLanguage } from "@/models/WeddingEvent";

export const CATEGORY_DEFAULTS: Record<
  EventCategory,
  {
    header: Record<SupportedLanguage, string>;
    message: Record<SupportedLanguage, string>;
  }
> = {
  WEDDING: {
    header: {
      en: "Wedding Invitation",
      si: "විවාහ මංගල ආරාධනා පත්‍රය",
      ta: "திருமண அழைப்பிதழ்",
    },
    message: {
      en: "With joyful hearts, we invite you to share in our wedding celebration as we begin our life together.",
      si: "දෙපාර්ශවයේම ආශිර්වාදයෙන් පැවැත්වෙන අපගේ විවාහ මංගල උත්සවයට ඔබ සැමට සෙනෙහසින් ආරාධනා කරමු.",
      ta: "இருவீட்டாரின் நல்லாசியுடன் நடைபெறும் எங்கள் திருமண விழாவில் கலந்துகொண்டு வாழ்த்த அன்புடன் அழைக்கிறோம்.",
    },
  },
  PARTY: {
    header: {
      en: "Celebration Invitation",
      si: "සාද ආරාධනා පත්‍රය",
      ta: "கொண்டாட்ட அழைப்பிதழ்",
    },
    message: {
      en: "Join us for an evening of warm conversation, good music, and a toast to moments worth celebrating.",
      si: "සතුට, සිනහව සහ සුන්දර මතකයන්ගෙන් පිරි සැඳෑවක් බෙදා ගැනීමට අප සමඟ එක්වන්න.",
      ta: "இனிய உரையாடல்கள், இசை மற்றும் மகிழ்ச்சியான தருணங்களைப் பகிரும் மாலைப் பொழுதில் எங்களுடன் இணையுங்கள்.",
    },
  },
  GET_TOGETHER: {
    header: {
      en: "Get-Together Invitation",
      si: "සුහද හමු ආරාධනා පත්‍රය",
      ta: "சந்திப்பு அழைப்பிதழ்",
    },
    message: {
      en: "It has been far too long—come gather with old friends, share stories, and make new memories together.",
      si: "පැරණි මිතුදම් අලුත් කරමින් සුහද කතාබහක යෙදෙන්නට අපගේ සුහද හමුවට සෙනෙහසින් ආරාධනා!",
      ta: "நீண்ட நாட்களுக்குப் பிறகு பழைய நட்புகளைப் புதுப்பித்து, இனிய நினைவுகளைப் பகிர்ந்து கொள்ள அன்புடன் அழைக்கிறோம்.",
    },
  },
};

export function getCategoryWishLabels(
  eventType: EventCategory | undefined,
  lang: SupportedLanguage
): { wishLabel: string; wishPlaceholder: string; wishesWallEmpty: string } {
  if ((eventType ?? "WEDDING") === "WEDDING") {
    return {
      wishLabel: TRANSLATIONS[lang].wishLabel,
      wishPlaceholder: TRANSLATIONS[lang].wishPlaceholder,
      wishesWallEmpty: TRANSLATIONS[lang].wishesWallEmpty,
    };
  }
  const map: Record<
    SupportedLanguage,
    { wishLabel: string; wishPlaceholder: string; wishesWallEmpty: string }
  > = {
    en: {
      wishLabel: "Leave a Wish or Message for the Event",
      wishPlaceholder: "Write a warm note for the Wishes Wall...",
      wishesWallEmpty: "Be the first to leave a message on the Wishes Wall!",
    },
    si: {
      wishLabel: "උත්සවයට සුබ පැතුමක් හෝ පණිවිඩයක් එක් කරන්න",
      wishPlaceholder: "සුබ පැතුම් පුවරුව සඳහා ඔබගේ පණිවිඩය ලියන්න...",
      wishesWallEmpty: "පළමු සුබ පැතුම එක් කරන්න!",
    },
    ta: {
      wishLabel: "நிகழ்வுக்கு வாழ்த்து அல்லது செய்தியை எழுதுங்கள்",
      wishPlaceholder: "வாழ்த்துச் சுவரில் உங்கள் செய்தியை எழுதுங்கள்...",
      wishesWallEmpty: "வாழ்த்துச் சுவரில் முதல் செய்தியை எழுதுங்கள்!",
    },
  };
  return map[lang];
}

export interface InviteTranslations {
  languageName: string;
  invitedBadge: string;
  dearGuest: string;
  cordiallyInvited: string;
  dateLabel: string;
  timeLabel: string;
  venueLabel: string;
  viewMap: string;
  rsvpTitle: string;
  rsvpSubtitle: string;
  attendingYes: string;
  attendingNo: string;
  adultsLabel: string;
  kidsLabel: string;
  kidsDiscountNote: string;
  dietaryLabel: string;
  dietaryPlaceholder: string;
  barSectionTitle: string;
  barSectionSubtitle: string;
  whiskeyLabel: string;
  wineLabel: string;
  beerLabel: string;
  mocktailsLabel: string;
  wishLabel: string;
  wishPlaceholder: string;
  submitRsvp: string;
  updatingRsvp: string;
  rsvpConfirmedTitle: string;
  rsvpDeclinedTitle: string;
  qrPassTitle: string;
  qrPassSubtitle: string;
  checkedInBadge: string;
  wishesWallTitle: string;
  wishesWallEmpty: string;
  maxPartyNotice: string;
  mealSectionTitle: string;
  vegLabel: string;
  nonVegLabel: string;
  printPass: string;
  pinnedBadge: string;
  anInvitationFor: string;
  tapToOpen: string;
  musicMute: string;
  musicUnmute: string;
  alcoholQuestion: string;
  yesLabel: string;
  noLabel: string;
  alcoholAdultsLabel: string;
  vegQuestion: string;
  vegYesOption: string;
  vegNoOption: string;
  vegGuestsCountLabel: string;
  allocatedSeats: string;
  reduceHint: string;
  vegShort: string;
  alcoholShort: string;
}

export const TRANSLATIONS: Record<SupportedLanguage, InviteTranslations> = {
  en: {
    languageName: "English",
    invitedBadge: "You Are Invited",
    dearGuest: "Dear",
    cordiallyInvited: "Wedding Invitation",
    dateLabel: "Date",
    timeLabel: "Time",
    venueLabel: "Venue",
    viewMap: "Open in Google Maps",
    rsvpTitle: "Confirm Your Attendance",
    rsvpSubtitle: "Please let us know if you can join us on our special day.",
    attendingYes: "Joyfully Accepts",
    attendingNo: "Regretfully Declines",
    adultsLabel: "Adults",
    kidsLabel: "Kids (Under 12)",
    kidsDiscountNote: "Kids plate discount applied",
    dietaryLabel: "Dietary Requirements / Allergies",
    dietaryPlaceholder: "Vegetarian, Halal, Nut allergy, etc.",
    barSectionTitle: "Beverage & Bar Preferences",
    barSectionSubtitle: "Help us stock the bar with your favorite drinks (count per party)",
    whiskeyLabel: "Whiskey / Spirits",
    wineLabel: "Wine",
    beerLabel: "Beer",
    mocktailsLabel: "Mocktails / Soft Drinks",
    wishLabel: "Leave a Blessing or Wish for the Couple",
    wishPlaceholder: "Write a heartfelt message for the Wishes Wall...",
    submitRsvp: "Confirm RSVP",
    updatingRsvp: "Saving your RSVP...",
    rsvpConfirmedTitle: "We can't wait to celebrate with you!",
    rsvpDeclinedTitle: "Thank you for letting us know. You will be missed!",
    qrPassTitle: "Your Personal Entry QR Pass",
    qrPassSubtitle: "Present this QR code at the reception entrance for fast check-in.",
    checkedInBadge: "Checked In",
    wishesWallTitle: "Wishes Wall",
    wishesWallEmpty: "Be the first to leave a blessing for the couple!",
    maxPartyNotice: "Reserved seats for your party:",
    mealSectionTitle: "Meal Preferences",
    vegLabel: "Vegetarian Meals",
    nonVegLabel: "Non-Vegetarian Meals",
    printPass: "Print Invitation & Pass",
    pinnedBadge: "Pinned",
    anInvitationFor: "An Invitation For",
    tapToOpen: "Tap to Open",
    musicMute: "Mute Music",
    musicUnmute: "Play Music",
    alcoholQuestion: "Will you consume alcoholic beverages?",
    yesLabel: "Yes",
    noLabel: "No",
    alcoholAdultsLabel: "How many adults?",
    vegQuestion: "Are you Vegetarian?",
    vegYesOption: "Yes (Vegetarian)",
    vegNoOption: "No (Non-Vegetarian)",
    vegGuestsCountLabel: "How many vegetarian guests?",
    allocatedSeats: "Allocated Seats",
    reduceHint: "Reduce if fewer attending",
    vegShort: "Vegetarian?",
    alcoholShort: "Alcoholic Drinks?",
  },
  si: {
    languageName: "සිංහල",
    invitedBadge: "ඔබට ගෞරවනීය ආරාධනා",
    dearGuest: "හිතවත්",
    cordiallyInvited: "විවාහ මංගල ආරාධනා පත්‍රය",
    dateLabel: "දිනය",
    timeLabel: "වේලාව",
    venueLabel: "ස්ථානය",
    viewMap: "Google Maps හි බලන්න",
    rsvpTitle: "පැමිණීම තහවුරු කරන්න (RSVP)",
    rsvpSubtitle: "අපගේ විශේෂ දිනයේදී ඔබට සහභාගී විය හැකිදැයි කරුණාකර දන්වන්න.",
    attendingYes: "සතුටින් සහභාගී වෙමි",
    attendingNo: "සහභාගී වීමට නොහැක",
    adultsLabel: "වැඩිහිටියන්",
    kidsLabel: "ළමුන් (අවු. 12ට අඩු)",
    kidsDiscountNote: "ළමා ආහාර වට්ටම අදාළ වේ",
    dietaryLabel: "ආහාර අවශ්‍යතා / අසාත්මිකතා",
    dietaryPlaceholder: "නිර්මාංශ, හලාල්, හෝ විශේෂ අවශ්‍යතා...",
    barSectionTitle: "පාන වර්ග මනාපයන්",
    barSectionSubtitle: "ඔබ කැමති පාන වර්ග සූදානම් කිරීමට අපට උදව් කරන්න",
    whiskeyLabel: "විස්කි / ස්පිරිට්",
    wineLabel: "වයින්",
    beerLabel: "බියර්",
    mocktailsLabel: "මොක්ටේල් / සිසිල් බීම",
    wishLabel: "නව යුවළට සුබ පැතුමක් එක් කරන්න",
    wishPlaceholder: "සුබ පැතුම් පුවරුව සඳහා ඔබගේ ආශිර්වාදය ලියන්න...",
    submitRsvp: "තහවුරු කරන්න",
    updatingRsvp: "සුරකිමින් පවතී...",
    rsvpConfirmedTitle: "ඔබ සමඟ සතුට බෙදා ගැනීමට අපි බලාපොරොත්තු වෙමු!",
    rsvpDeclinedTitle: "දැනුම් දීම ගැන ස්තූතියි.",
    qrPassTitle: "ඔබගේ ඇතුළුවීමේ QR අවසරපත",
    qrPassSubtitle: "ඉක්මන් ඇතුළුවීම සඳහා පිළිගැනීමේ දොරටුවේදී මෙම QR කේතය පෙන්වන්න.",
    checkedInBadge: "ඇතුළු විය",
    wishesWallTitle: "සුබ පැතුම් පුවරුව",
    wishesWallEmpty: "නව යුවළට පළමු සුබ පැතුම එක් කරන්න!",
    maxPartyNotice: "ඔබගේ කණ්ඩායම සඳහා වෙන් කළ ආසන:",
    mealSectionTitle: "ආහාර මනාපයන්",
    vegLabel: "නිර්මාංශ ආහාර",
    nonVegLabel: "මාංශ ආහාර (Non-Veg)",
    printPass: "ආරාධනා පත්‍රය මුද්‍රණය කරන්න",
    pinnedBadge: "විශේෂ",
    anInvitationFor: "ගෞරවනීය ආරාධනාව",
    tapToOpen: "විවෘත කිරීමට ඔබන්න",
    musicMute: "සංගීතය නිහඬ කරන්න",
    musicUnmute: "සංගීතය වාදනය කරන්න",
    alcoholQuestion: "ඔබ මත්පැන් පානය කරනවාද?",
    yesLabel: "ඔව්",
    noLabel: "නැත",
    alcoholAdultsLabel: "වැඩිහිටියන් කී දෙනෙක්ද?",
    vegQuestion: "ඔබ නිර්මාංශ (Vegetarian) ද?",
    vegYesOption: "ඔව් (නිර්මාංශයි)",
    vegNoOption: "නැත (නිර්මාංශ නොවේ)",
    vegGuestsCountLabel: "නිර්මාංශ අමුත්තන් කී දෙනෙක්ද?",
    allocatedSeats: "වෙන් කළ ආසන",
    reduceHint: "අඩු පිරිසක් පැමිණේ නම් අඩු කරන්න",
    vegShort: "නිර්මාංශද?",
    alcoholShort: "මත්පැන්?",
  },
  ta: {
    languageName: "தமிழ்",
    invitedBadge: "அன்பான அழைப்பு",
    dearGuest: "அன்புள்ள",
    cordiallyInvited: "திருமண அழைப்பிதழ்",
    dateLabel: "தேதி",
    timeLabel: "நேரம்",
    venueLabel: "இடம்",
    viewMap: "Google Maps-ல் பார்க்க",
    rsvpTitle: "வருகையை உறுதிப்படுத்தவும் (RSVP)",
    rsvpSubtitle: "எங்கள் சிறப்பு நாளில் நீங்கள் கலந்துகொள்ள முடியுமா என்பதைத் தெரியப்படுத்தவும்.",
    attendingYes: "மகிழ்ச்சியுடன் கலந்துகொள்கிறேன்",
    attendingNo: "வர இயலாமைக்கு வருந்துகிறேன்",
    adultsLabel: "பெரியவர்கள்",
    kidsLabel: "குழந்தைகள் (12 வயதுக்குட்பட்டோர்)",
    kidsDiscountNote: "குழந்தைகள் உணவுத் தள்ளுபடி பொருந்தும்",
    dietaryLabel: "உணவு விருப்பங்கள் / ஒவ்வாமை",
    dietaryPlaceholder: "சைவம், ஹலால், அல்லது பிற குறிப்புகள்...",
    barSectionTitle: "பான விருப்பங்கள்",
    barSectionSubtitle: "உங்களுக்குப் பிடித்த பானங்களைத் தயார் செய்ய உதவுங்கள்",
    whiskeyLabel: "விஸ்கி / மதுபானம்",
    wineLabel: "வைன்",
    beerLabel: "பீர்",
    mocktailsLabel: "மாக்டெய்ல் / குளிர்பானங்கள்",
    wishLabel: "மணமக்களுக்கு வாழ்த்துச் செய்தி",
    wishPlaceholder: "வாழ்த்துச் சுவரில் உங்கள் ஆசீர்வாதத்தை எழுதுங்கள்...",
    submitRsvp: "உறுதிப்படுத்தவும்",
    updatingRsvp: "சேமிக்கப்படுகிறது...",
    rsvpConfirmedTitle: "உங்களுடன் கொண்டாட ஆவலுடன் காத்திருக்கிறோம்!",
    rsvpDeclinedTitle: "தெரிவித்தமைக்கு நன்றி.",
    qrPassTitle: "உங்கள் நுழைவு QR அனுமதிச்சீட்டு",
    qrPassSubtitle: "விரைவான வருகைப்பதிவுக்கு வரவேற்பு வாயிலில் இந்த QR குறியீட்டைக் காட்டவும்.",
    checkedInBadge: "வருகை பதிவு செய்யப்பட்டது",
    wishesWallTitle: "வாழ்த்துச் சுவர்",
    wishesWallEmpty: "மணமக்களுக்கு முதல் வாழ்த்தை எழுதுங்கள்!",
    maxPartyNotice: "உங்கள் குழுவிற்கு ஒதுக்கப்பட்ட இடங்கள்:",
    mealSectionTitle: "உணவு விருப்பங்கள்",
    vegLabel: "சைவ உணவு",
    nonVegLabel: "அசைவ உணவு (Non-Veg)",
    printPass: "அழைப்பிதழை அச்சிடுங்கள்",
    pinnedBadge: "சிறப்பு",
    anInvitationFor: "அன்பான அழைப்பு",
    tapToOpen: "திறக்க தட்டவும்",
    musicMute: "இசையை நிறுத்து",
    musicUnmute: "இசையை இயக்கு",
    alcoholQuestion: "நீங்கள் மதுபானம் அருந்துவீர்களா?",
    yesLabel: "ஆம்",
    noLabel: "இல்லை",
    alcoholAdultsLabel: "எத்தனை பெரியவர்கள்?",
    vegQuestion: "நீங்கள் சைவ உணவு (Vegetarian) உண்பவரா?",
    vegYesOption: "ஆம் (சைவம்)",
    vegNoOption: "இல்லை (அசைவம்)",
    vegGuestsCountLabel: "எத்தனை சைவ விருந்தினர்கள்?",
    allocatedSeats: "ஒதுக்கப்பட்ட இடங்கள்",
    reduceHint: "குறைவானவர்கள் வந்தால் குறைக்கவும்",
    vegShort: "சைவமா?",
    alcoholShort: "மதுபானமா?",
  },
};

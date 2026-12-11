"use client";

import WeddingEnvelope from "@/components/wedding/envelop/WeddingEnvelope";
import { WEDDING_DATA } from "@/data/wedding";

export default function Home() {
  const groomFirst = WEDDING_DATA.groom.fullName.split(" ")[0];
  const brideFirst = WEDDING_DATA.bride.fullName.split(" ")[0];
  const formattedDate = new Date(WEDDING_DATA.basicDetails.weddingDate).toLocaleDateString(
    "en-IN",
    { weekday: "long", day: "numeric", month: "long", year: "numeric" }
  );

  return (
    <main className="min-h-[100svh] w-full overflow-hidden bg-background">
      <WeddingEnvelope
        groom={groomFirst}
        bride={brideFirst}
        date={formattedDate}
        time={WEDDING_DATA.basicDetails.weddingTime}
        venue={WEDDING_DATA.basicDetails.weddingVenue}
        address={WEDDING_DATA.basicDetails.weddingAddress}
        blessing={WEDDING_DATA.invitation.blessing}
        mapUrl={WEDDING_DATA.basicDetails.googleMapsUrl}
        redirectTo="/card"
      />
    </main>
  );
}

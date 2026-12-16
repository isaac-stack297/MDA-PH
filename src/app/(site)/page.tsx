import Announcement from "@/components/home/Announcement";
import Hero from "@/components/home/Hero";
import Welcome from "@/components/home/Welcome";
import Pillars from "@/components/home/Pillars";
import Events from "@/components/home/Events";
import News from "@/components/home/News";
import Leaders from "@/components/home/Leaders";
import CultureTeaser from "@/components/home/CultureTeaser";
import GetInvolved from "@/components/home/GetInvolved";
import Network from "@/components/home/Network";
import FindUs from "@/components/home/FindUs";

export default function Home() {
  return (
    <>
      <Announcement />
      <Hero />
      <Welcome />
      <Pillars />
      <Events />
      <News />
      <Leaders />
      <CultureTeaser />
      <GetInvolved />
      <Network />
      <FindUs />
    </>
  );
}

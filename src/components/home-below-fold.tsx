import AdoptionThesis from "@/components/adoption-thesis";
import ArbitraryChallenges from "@/components/arbitrary-challenges";
import BrowserPeer from "@/components/browser-peer";
import Economics from "@/components/economics";
import Faq from "@/components/faq";
import Features from "@/components/features";
import Footer from "@/components/footer";
import LiveApps from "@/components/live-apps";
import MailingList from "@/components/mailing-list";
import MasterPlan from "@/components/master-plan";
import ProblemSection from "@/components/problem";
import SanctuaryCommunication from "@/components/sanctuary-communication";
import TextOnlyProtocol from "@/components/text-only-protocol";

/** Every home section under the hero. Loaded as its own chunk; see `deferredComponent`. */
export default function HomeBelowFold() {
  return (
    <>
      <ProblemSection />
      <Features />
      <LiveApps />
      <SanctuaryCommunication />
      <BrowserPeer />
      <ArbitraryChallenges />
      <TextOnlyProtocol />
      <AdoptionThesis />
      <Economics />
      <MasterPlan />
      <MailingList />
      <Faq />
      <Footer />
    </>
  );
}

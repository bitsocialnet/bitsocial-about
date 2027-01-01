import { I18nextProvider, useTranslation } from "react-i18next";
import { getRenderBootstrapPayload } from "@/lib/bootstrap";
import { useIsHydrated } from "@/lib/initial-render";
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

const sections = (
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

/** Every home section under the hero. Loaded as its own chunk; see `deferredComponent`. */
export default function HomeBelowFold() {
  const { i18n } = useTranslation();
  const hydrated = useIsHydrated();
  // The visitor may have already switched languages while this chunk was downloading.
  // Attach to the server text first, then use the current language without remounting.
  const locale = hydrated ? undefined : getRenderBootstrapPayload()?.locale;
  const instance = locale && locale !== i18n.language ? i18n.cloneInstance({ lng: locale }) : i18n;
  return <I18nextProvider i18n={instance}>{sections}</I18nextProvider>;
}

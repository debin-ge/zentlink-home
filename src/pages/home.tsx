import { Hero } from "../components/hero";
import {
  Anywhere,
  Automation,
  Capabilities,
  Faq,
  FinalCta,
  Hub,
  Mobile,
  Philosophy,
  Plugins,
  Providers,
} from "../components/sections";
import { useI18n } from "../i18n";
import { usePageTitle } from "../page-title";

export default function Home() {
  const { lang } = useI18n();
  usePageTitle(lang === "zh" ? "Zentlink：智能体开发环境" : "Zentlink: the agentic development environment", true);
  return (
    <>
      <Hero />
      <Providers />
      <Capabilities />
      <Anywhere />
      <Mobile />
      <Plugins />
      <Automation />
      <Hub />
      <Philosophy />
      <Faq />
      <FinalCta />
    </>
  );
}

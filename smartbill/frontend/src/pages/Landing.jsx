import LandingNavbar from '../components/landing/LandingNavbar';
import HeroSection from '../components/landing/HeroSection';
import ProblemSolutionSection from '../components/landing/ProblemSolutionSection';
import FeaturesBentoSection from '../components/landing/FeaturesBentoSection';
import ProductTourSection from '../components/landing/ProductTourSection';
import DashboardPreviewSection from '../components/landing/DashboardPreviewSection';
import MoneyFlowSection from '../components/landing/MoneyFlowSection';
import IndustriesSection from '../components/landing/IndustriesSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import GstSchemesSection from '../components/landing/GstSchemesSection';
import FaqAndCtaSection from '../components/landing/FaqAndCtaSection';

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0B1220] antialiased overflow-x-hidden scroll-smooth">
      <LandingNavbar />
      <main>
        <HeroSection />
        <ProblemSolutionSection />
        <FeaturesBentoSection />
        <ProductTourSection />
        <DashboardPreviewSection />
        <MoneyFlowSection />
        <IndustriesSection />
        <HowItWorksSection />
        <GstSchemesSection />
        <FaqAndCtaSection />
      </main>
    </div>
  );
}

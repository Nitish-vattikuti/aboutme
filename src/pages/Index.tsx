import Navbar from "@/core/layout/Navbar";
import LiquidContours from "@/components/shared/LiquidContours";
import HeroSection from "@/features/home/components/HeroSection";
import AboutSection from "@/features/home/components/AboutSection";
import ExperienceSection from "@/features/home/components/ExperienceSection";
import ProjectsSection from "@/features/home/components/ProjectsSection";
import EngineeringApproachSection from "@/features/home/components/EngineeringApproachSection";
import TechStackSection from "@/features/home/components/TechStackSection";
import CertificationsSection from "@/features/home/components/CertificationsSection";
import ServicesSection from "@/features/home/components/ServicesSection";
import ContactSection from "@/features/home/components/ContactSection";
import Footer from "@/core/layout/Footer";
import AIChatBot from "@/features/ai-chat/components/AIChatBot";

const Index = () => {
  return (
    <div className="min-h-screen surface-paper relative overflow-x-clip">
      {/* Global living liquid contour lines flowing continuously behind the whole site */}
      <LiquidContours />

      <Navbar />
      <main className="relative z-10">
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <ProjectsSection />
        <EngineeringApproachSection />
        <TechStackSection />
        <CertificationsSection />
        <ServicesSection />
        <ContactSection />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <AIChatBot />
    </div>
  );
};

export default Index;

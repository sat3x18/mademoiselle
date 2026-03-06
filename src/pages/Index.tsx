import Layout from "@/components/layout/Layout";
import HeroSection from "@/components/home/HeroSection";
import FlashSaleSection from "@/components/home/FlashSaleSection";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import CollectionsSection from "@/components/home/CollectionsSection";
import BrandsSection from "@/components/home/BrandsSection";
import BundleDealsSection from "@/components/home/BundleDealsSection";
import EditorialSection from "@/components/home/EditorialSection";

const Index = () => {
  return (
    <Layout>
      <HeroSection />
      <FlashSaleSection />
      <FeaturedProducts />
      <BundleDealsSection />
      <CollectionsSection />
      <BrandsSection />
      <EditorialSection />
    </Layout>
  );
};

export default Index;

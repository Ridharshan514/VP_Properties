import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageMeta from "@/components/PageMeta";

const Terms = () => {
  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Terms of Service | VP Properties"
        description="The terms and conditions governing your use of VP Properties Pvt Ltd's website and services."
        canonical="https://vpproperties.lk/terms"
      />
      <Navbar />
      <main className="container mx-auto px-4 sm:px-6 lg:px-12 pt-32 pb-20 max-w-4xl">
        <h1 className="font-display text-4xl sm:text-5xl text-foreground mb-4">Terms of Service</h1>
        <p className="text-muted-foreground mb-10">Last updated: {new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long" })}</p>

        <div className="space-y-6 text-foreground/85 leading-relaxed">
          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">1. Acceptance of Terms</h2>
            <p>By using vpproperties.lk, you agree to these terms. If you don't agree, please don't use the site.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">2. Property Listings</h2>
            <p>Listings are provided in good faith. While we make every effort to keep details accurate, prices, availability, and specifications may change without notice. Always verify details with us before making any decisions.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">3. No Guarantees</h2>
            <p>VP Properties facilitates property transactions but does not guarantee the outcome of any sale, rental, or investment. All transactions are between you and the property owner / buyer.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">4. User Submissions</h2>
            <p>If you submit a property to be listed, you confirm that you have the legal right to do so and that the information provided is accurate.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">5. Intellectual Property</h2>
            <p>All content on this site — text, images, branding — belongs to VP Properties Pvt Ltd and may not be reproduced without permission.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">6. Limitation of Liability</h2>
            <p>VP Properties is not liable for any indirect or consequential loss arising from use of this site or our services.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">7. Changes to These Terms</h2>
            <p>We may update these terms from time to time. Continued use of the site after changes constitutes acceptance.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">8. Governing Law</h2>
            <p>These terms are governed by the laws of Sri Lanka.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">9. Contact</h2>
            <p>VP Properties Pvt Ltd, No 81, Nawala Road, Nugegoda. Phone: 0773711444. Email: viraj@vpproperties.lk</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Terms;

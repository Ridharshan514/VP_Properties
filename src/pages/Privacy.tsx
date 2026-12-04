import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageMeta from "@/components/PageMeta";

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Privacy Policy | VP Properties"
        description="How VP Properties Pvt Ltd collects, uses, and protects your personal information."
        canonical="https://vpproperties.lk/privacy"
      />
      <Navbar />
      <main className="container mx-auto px-4 sm:px-6 lg:px-12 pt-32 pb-20 max-w-4xl">
        <h1 className="font-display text-4xl sm:text-5xl text-foreground mb-4">Privacy Policy</h1>
        <p className="text-muted-foreground mb-10">Last updated: {new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long" })}</p>

        <div className="prose prose-lg max-w-none space-y-6 text-foreground/85 leading-relaxed">
          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">1. Information We Collect</h2>
            <p>When you contact us, submit a property, or make an enquiry, we collect your name, email, phone number, and any details you choose to share about a property.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">2. How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>To respond to your enquiries and property submissions</li>
              <li>To match you with suitable properties or buyers</li>
              <li>To send transactional updates related to your enquiry</li>
              <li>To improve our services</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">3. Data Sharing</h2>
            <p>We do not sell your personal data. We may share details with the relevant property owner or buyer only when it's necessary to facilitate your enquiry.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">4. Data Security</h2>
            <p>Your data is stored securely with industry-standard encryption and access controls. Only authorised team members can access enquiry information.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">5. Your Rights</h2>
            <p>You may request access to, correction of, or deletion of your personal information at any time by emailing <a href="mailto:viraj@vpproperties.lk" className="text-accent underline">viraj@vpproperties.lk</a>.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">6. Cookies & Analytics</h2>
            <p>We use Google Analytics to understand how visitors use our site. This data is aggregated and does not personally identify you.</p>
          </section>

          <section>
            <h2 className="font-display text-2xl mt-8 mb-3">7. Contact</h2>
            <p>VP Properties Pvt Ltd, No 81, Nawala Road, Nugegoda, Sri Lanka. Phone: 0773711444. Email: viraj@vpproperties.lk</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Privacy;

"use client";

import { motion } from "framer-motion";
import { Heart, Award, Leaf, Users, Star } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";


const TEAM = [
  { name: "Priya Banerjee",    role: "Co-Founder & Head of Design", emoji: "👩‍🎨", bio: "Former product designer at a fashion house, Priya brings an eye for aesthetics to every collar, harness and bed we make." },
  { name: "Arjun Chakraborty", role: "Co-Founder & Operations",      emoji: "👨‍💼", bio: "Arjun ran supply chain for a major e-commerce brand before deciding a life around dogs was infinitely better." },
  { name: "Meera Ghosh",       role: "Head of Customer Happiness",   emoji: "👩‍💻", bio: "Meera and her Labrador Bruno are the first to test every product. If Bruno doesn't love it, it doesn't ship." },
];

const VALUES = [
  { icon: Heart,  title: "Made with Love",   desc: "Every product is designed by dog owners, for dog owners. We genuinely care about the wellbeing of your pup." },
  { icon: Award,  title: "Uncompromised Quality", desc: "We source only premium materials — full-grain leather, breathable mesh, memory foam. We'd never put your dog in anything we wouldn't use ourselves." },
  { icon: Leaf,   title: "Sustainable Promise", desc: "Plastic-free packaging. Ethical sourcing. Carbon-neutral shipping by 2026. Because a healthy planet means more outdoor adventures for you and your dog." },
  { icon: Users,  title: "Community First", desc: "12,000+ dog parents in our community. We listen to every review and incorporate feedback into every new design cycle." },
];

export default function AboutClient() {
  return (
    <>
      <PageHeader
        title="About PAWPURE"
        subtitle="Born from love. Built for dogs."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
      />

      <div className="container mx-auto py-16 max-w-4xl">
        {/* Story */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="prose max-w-none mb-16"
        >
          <div className="text-center mb-10">
            <span className="text-5xl mb-4 block">🐾</span>
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-brand-primary mb-4">
              The Story of PAWPURE
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8 text-gray-600 text-sm leading-relaxed">
            <div className="space-y-4">
              <p>It started with a collar that broke on the third walk. Priya and Arjun were walking their dogs in Kolkata's Rabindra Sarovar park when the latch on Coco's collar simply snapped. After the near-panic of watching a Beagle bolt towards a busy road, they had a long conversation over coffee.</p>
              <p>Why were pet accessories so cheap, so generic, and so poorly made? Dogs deserve the same quality of craftsmanship that goes into human fashion accessories. From that frustration, PAWPURE was born.</p>
            </div>
            <div className="space-y-4">
              <p>We spent six months sourcing the right materials — visiting tanneries in Chennai, mesh weavers in Surat, memory foam manufacturers in Pune. We worked with a small team of artisans to produce our first 50 collars. We sold them to friends. The feedback was unanimous: finally, a product worth the price.</p>
              <p>Today we ship to over 200 cities across India. Every product still passes through Bruno's (the Labrador) quality check before it reaches your door. Some things shouldn't change.</p>
            </div>
          </div>
        </motion.div>

        {/* Values */}
        <div className="mb-16">
          <h2 className="font-heading font-bold text-2xl text-brand-primary text-center mb-8">What We Stand For</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {VALUES.map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ delay: i * 0.08 }}
                className="bg-brand-secondary rounded-2xl p-6 border border-border"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-accent/10 flex items-center justify-center mb-3">
                  <Icon size={18} className="text-brand-accent" />
                </div>
                <h3 className="font-heading font-semibold text-brand-primary mb-2">{title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div>
          <h2 className="font-heading font-bold text-2xl text-brand-primary text-center mb-8">Meet the Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TEAM.map(({ name, role, emoji, bio }, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-border p-6 text-center shadow-card"
              >
                <span className="text-5xl mb-3 block">{emoji}</span>
                <h3 className="font-heading font-semibold text-brand-primary text-sm mb-0.5">{name}</h3>
                <p className="text-xs text-brand-accent font-semibold mb-3">{role}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

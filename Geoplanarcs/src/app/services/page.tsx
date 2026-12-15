import Link from "next/link";
import {
  DraftingCompass,
  Trees,
  Sofa,
  Landmark,
  Map,
  CheckCircle2,
  ArrowUpRight,
  Box,
} from "lucide-react";

const servicePillars = [
  {
    id: "architecture",
    icon: DraftingCompass,
    number: "01",
    title: "Architectural Design & Drafting",
    intro:
      "At Geoplanarcs, we believe in transforming spaces through innovative architectural design, thoughtful landscaping, bespoke interior solutions, and strategic land development. Whether you're building a new home, revitalizing an outdoor space, or making a smart real estate investment, our expertise ensures that your vision is brought to life with precision and creativity.",
    subItems: [
      {
        heading: "2D & 3D Architectural Drawings",
        body: "Our architects use advanced design software such as AutoCAD, Revit, and SketchUp—complemented by interactive 3D web models—to create highly detailed architectural drawings including floor plans, elevations, sectional drawings, and 3D renders.",
      },
      {
        heading: "Construction Documentation & Permit Approvals",
        body: "We prepare comprehensive construction documentation including technical drawings, material specifications, and compliance reports, while assisting in securing building permits and approvals that meet local building codes and safety standards.",
      },
    ],
  },
  {
    id: "landscaping",
    icon: Trees,
    number: "02",
    title: "Landscaping & Outdoor Design",
    intro:
      "Outdoor spaces are as important as interiors, contributing to the overall beauty and functionality of a property. Our landscaping solutions range from tranquil private gardens to large-scale commercial and urban green spaces.",
    subItems: [
      {
        heading: "Garden & Hardscape Design",
        body: "From tranquil backyard gardens and contemporary rooftop oases to corporate landscapes, our expertise spans water features, walkways, patios, retaining walls, and outdoor seating areas.",
      },
      {
        heading: "Sustainable Landscaping & Eco-Friendly Solutions",
        body: "We prioritize sustainable landscaping by integrating rainwater harvesting systems, drought-resistant native plants, and environmentally friendly irrigation techniques to reduce water consumption and support biodiversity.",
      },
    ],
  },
  {
    id: "interiors",
    icon: Sofa,
    number: "03",
    title: "Interior Design & Space Planning",
    intro:
      "A well-designed interior elevates the functionality and appeal of any space. Our interior design services are tailored to create spaces that reflect our clients' personality, lifestyle, and business identity—balancing tropical daylighting, airflow, and refined material palettes.",
    subItems: [],
  },
  {
    id: "land-sales",
    icon: Landmark,
    number: "04",
    title: "Land Sales & Development Advisory",
    intro:
      "Investing in land requires careful planning and strategic decision-making. At Geoplanarcs, we provide expert guidance on land acquisition, real estate development, and regulatory compliance, helping clients maximize their investments.",
    subItems: [
      {
        heading: "Land Acquisition & Feasibility Studies",
        body: "We identify high-potential land opportunities based on market trends, zoning laws, and environmental factors—backed by soil analysis, topographic surveys, infrastructure assessments, and market demand modeling.",
      },
      {
        heading: "Real Estate Investment Consultation",
        body: "Our team provides customized investment strategies evaluating land appreciation rates, development potential, and legal frameworks so buyers, sellers, and developers make informed decisions.",
      },
      {
        heading: "Legal & Regulatory Compliance",
        body: "Our team works with legal experts and local authorities to ensure all documentation, zoning regulations, and title deeds are properly verified—safeguarding clients from future disputes.",
      },
    ],
  },
  {
    id: "surveying",
    icon: Map,
    number: "05",
    title: "Land Surveying & Mapping",
    intro:
      "Accurate land measurements are critical for any construction, real estate, or land development project. Geoplanarcs offers comprehensive land surveying and mapping services to deliver precise geospatial data.",
    subItems: [
      {
        heading: "Topographic & Boundary Surveys",
        body: "Topographic surveys capture elevation, contours, and site features, while boundary surveys establish clear property lines to prevent disputes and legal issues.",
      },
      {
        heading: "Construction & Engineering Surveys",
        body: "Site preparation surveys, staking, and layout surveys ensure exact positioning of buildings, roads, and site infrastructure.",
      },
      {
        heading: "GIS & Remote Sensing Services",
        body: "Using Geographic Information Systems (GIS) and drone technology, we conduct aerial mapping, land use analysis, and geospatial data collection for large-scale projects.",
      },
    ],
  },
];

const processSteps = [
  {
    step: "01",
    title: "Consultation & Project Briefing",
    detail: "We discuss your vision, spatial requirements, site context, and budget.",
  },
  {
    step: "02",
    title: "Site Analysis & Feasibility Study",
    detail: "Thorough site inspections, boundary verification, and planning assessments.",
  },
  {
    step: "03",
    title: "Design Development",
    detail: "Architectural 2D drawings, interactive 3D visualizations, and technical documents.",
  },
  {
    step: "04",
    title: "Regulatory Compliance & Permits",
    detail: "Ensuring municipal approvals, zoning compliance, and title deeds are secured.",
  },
  {
    step: "05",
    title: "Execution & Project Management",
    detail: "Oversight of construction, design implementation, and engineering surveys.",
  },
  {
    step: "06",
    title: "Final Review & Handover",
    detail: "Delivering a well-executed, high-quality project that exceeds expectations.",
  },
];

export default function ServicesPage() {
  return (
    <div>
      {/* Header Banner */}
      <section className="relative pt-36 pb-20 bg-[#0e1310] text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-right-top"
          style={{
            backgroundImage:
              "linear-gradient(100deg, rgba(10,15,12,0.9) 0%, rgba(14,19,16,0.68) 100%), url(/p2.jpg)",
          }}
        />
        <div className="absolute inset-0 blueprint-grid-dark opacity-45 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
          <p className="text-xs font-mono-cad uppercase tracking-widest text-[#6ee77a] mb-3">
            PRACTICE DISCIPLINES
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
            Our Services
          </h1>
          <p className="mt-4 max-w-2xl text-white/75 text-base sm:text-lg">
            End-to-end architectural design, precision land surveying, legal due
            diligence, and construction delivery in Hohoe and across Ghana.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Sticky Discipline Index */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-[#e2e5df]">
                <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44] mb-4">
                  Service Directory
                </p>
                <ul className="space-y-2.5 text-sm">
                  {servicePillars.map((pillar) => (
                    <li key={pillar.id}>
                      <a
                        href={`#${pillar.id}`}
                        className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#e7f3eb] text-[#111814] font-medium transition-colors"
                      >
                        <span className="font-mono-cad text-xs text-[#1f7a44]">
                          {pillar.number}
                        </span>
                        <span>{pillar.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#0e1310] text-white rounded-2xl p-6 space-y-4">
                <p className="text-xs font-mono-cad uppercase tracking-widest text-[#6ee77a]">
                  Interactive Preview
                </p>
                <h3 className="font-display text-xl font-bold">
                  See Our 2D Plans in Live 3D
                </h3>
                <p className="text-sm text-white/70">
                  Explore how our architectural drawings translate directly into
                  interactive Three.js spatial models.
                </p>
                <Link
                  href="/plans-3d"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2db32d] text-[#08120a] text-sm font-semibold hover:bg-[#249a24] transition-colors"
                >
                  <Box className="w-4 h-4" />
                  Open 2D &amp; 3D Studio
                </Link>
              </div>
            </div>
          </aside>

          {/* Service Pillars */}
          <div className="lg:col-span-8 space-y-10">
            {servicePillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.id}
                  id={pillar.id}
                  className="scroll-mt-28 bg-white rounded-3xl p-8 sm:p-10 border border-[#e2e5df] shadow-xs space-y-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#e7f3eb] text-[#1f7a44] flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-mono-cad text-[#1f7a44] uppercase tracking-widest">
                        Discipline {pillar.number}
                      </p>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111814] mt-1">
                        {pillar.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-[#4b5750] leading-relaxed text-base">
                    {pillar.intro}
                  </p>

                  {pillar.subItems.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {pillar.subItems.map((sub) => (
                        <div
                          key={sub.heading}
                          className="rounded-2xl bg-[#f7f6f2] p-5 border border-[#e5e8e2]"
                        >
                          <h3 className="font-semibold text-[#111814] text-sm mb-2 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#1f7a44] shrink-0" />
                            {sub.heading}
                          </h3>
                          <p className="text-sm text-[#4b5750] leading-relaxed">
                            {sub.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* 6-Step Process */}
        <div className="mt-24">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44] mb-2">
              Workflow
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111814]">
              Our Process: From Concept to Completion
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {processSteps.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-7 border border-[#e2e5df] flex flex-col justify-between gap-4"
              >
                <span className="font-mono-cad text-xs px-2.5 py-1 rounded-md bg-[#e7f3eb] text-[#1f7a44] self-start font-semibold">
                  STEP {item.step}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#111814] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4b5750] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-3xl bg-[#1f7a44] text-white p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl font-bold">
                Ready to discuss your site or blueprint?
              </h3>
              <p className="text-white/80 text-sm sm:text-base mt-1">
                Schedule a project briefing with our architects and surveyors in
                Hohoe.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#111814] font-semibold text-sm hover:bg-[#e7f3eb] transition-colors shrink-0"
            >
              Get in Touch
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}


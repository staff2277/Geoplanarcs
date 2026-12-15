import Link from "next/link";
import { ArrowUpRight, Compass, Award, Users } from "lucide-react";

const staffMembers = [
  { role: "CEO", name: "Sumaila Osumanu", image: "/prof.jpg" },
  {
    role: "Architecture Planner",
    name: "Faisal Osumanu",
    image: "/prof.jpg",
  },
  { role: "Surveyor", name: "Rashid Osumanu", image: "/prof.jpg" },
  {
    role: "Website Developer & IT Support",
    name: "Mustapha Osman",
    image: "/ai15.jpg",
  },
];

export default function AboutPage() {
  return (
    <div>
      {/* Header Banner */}
      <section className="relative pt-36 pb-20 bg-[#0e1310] text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-bottom"
          style={{
            backgroundImage:
              "linear-gradient(100deg, rgba(10,15,12,0.88) 0%, rgba(14,19,16,0.68) 100%), url(/plan2.jpg)",
          }}
        />
        <div className="absolute inset-0 blueprint-grid-dark opacity-45 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
          <p className="text-xs font-mono-cad uppercase tracking-widest text-[#6ee77a] mb-3">
            ABOUT GEOPLANARCS
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
            Built on Vision, Technical Rigor &amp; Trust
          </h1>
          <p className="mt-4 max-w-2xl text-white/75 text-base sm:text-lg">
            Transforming architectural concepts into enduring built
            environments across residential, commercial, and civic domains.
          </p>
        </div>
      </section>

      {/* Vision Split */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img
              src="/vs4.jpg"
              alt="Geoplanarcs architectural space"
              className="w-full h-72 sm:h-80 object-cover rounded-3xl shadow-md"
            />
            <img
              src="/vs3.jpg"
              alt="Modern built environment"
              className="w-full h-72 sm:h-80 object-cover rounded-3xl shadow-md mt-8"
            />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e7f3eb] text-[#1f7a44] text-xs font-mono-cad uppercase tracking-widest">
              <Compass className="w-3.5 h-3.5" />
              Practice Philosophy
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111814]">
              Our Vision
            </h2>
            <p className="text-[#4b5750] text-base sm:text-lg leading-relaxed">
              At Geoplanarcs, we are dedicated to transforming visions into
              reality. With a team of experienced professionals, we have
              successfully executed numerous projects in the architectural and
              real estate domain, earning a reputation for innovation and
              excellence.
            </p>
            <blockquote className="p-5 rounded-2xl bg-white border-l-4 border-[#1f7a44] text-[#111814] italic font-medium shadow-xs">
              “To create unique and meaningful built environments.”
            </blockquote>
          </div>
        </div>
      </section>

      {/* General Strengths and Scope of Works */}
      <section className="py-20 bg-white border-y border-[#e2e5df]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44]">
                <Award className="w-4 h-4" />
                Scope of Works
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111814]">
                General Strengths and Scope of Works
              </h2>
              <p className="text-[#4b5750] leading-relaxed">
                Over the years of practice our projects have come to demonstrate
                our particular strengths of vision, concept development, the
                pursuit of technical excellence and providing the team
                leadership and coordination for bringing projects to a
                successful completion. These have included offices, commercial
                schemes, educational campuses and buildings, church complexes,
                homes and real estate projects.
              </p>
              <p className="text-[#4b5750] leading-relaxed">
                To each project we bring a listening ear and insightful eyes
                that support the client to better define their purpose for the
                project. Our vision is then to provide the creative skills,
                environmental sensitivities, technical details and construction
                management that result in a purpose-built and fulfilling
                built-environment.
              </p>
            </div>
            <div className="lg:col-span-6">
              <img
                src="/bg4.jpg"
                alt="Geoplanarcs scope of works"
                className="w-full h-[380px] object-cover rounded-3xl shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Staff Section */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44] mb-2">
              <Users className="w-4 h-4" />
              Leadership &amp; Team
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111814]">
              Our Staff
            </h2>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f7a44] hover:text-[#14532d]"
          >
            Work with our team
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {staffMembers.map((member) => (
            <div
              key={member.name}
              className="bg-white rounded-3xl p-7 border border-[#e2e5df] hover:border-[#1f7a44]/40 hover:shadow-md transition-all text-center flex flex-col items-center"
            >
              <img
                src={member.image}
                alt={member.name}
                className="w-28 h-28 rounded-full object-cover border-4 border-[#e7f3eb] mb-5"
              />
              <p className="text-xs font-mono-cad uppercase tracking-wider text-[#1f7a44] font-semibold">
                {member.role}
              </p>
              <h3 className="font-display text-lg font-bold text-[#111814] mt-1.5">
                {member.name}
              </h3>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}


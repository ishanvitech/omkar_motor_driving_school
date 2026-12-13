"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import AOS from "aos";
import { useFormik } from "formik";
import Slider from "react-slick";
import * as yup from "yup";
import { requiredPhone, requiredText } from "@/lib/validation";
import {
  ArrowRight,
  ArrowRightLeft,
  Award,
  BadgeCheck,
  Camera,
  Check,
  ClipboardCheck,
  Clock3,
  Copy,
  Crosshair,
  Disc,
  Droplets,
  FileCheck,
  FileCheck2,
  FilePlus,
  FileText,
  Gauge,
  Globe,
  GraduationCap,
  MapPin,
  Menu,
  Moon,
  Mountain,
  Phone,
  Receipt,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  TrafficCone,
  Undo2,
  Wrench,
  X,
} from "lucide-react";

const courses = [
  { name: "Ghat Training", icon: Mountain },
  { name: "Night Training", icon: Moon },
  { name: "Reverse Training", icon: Undo2 },
  { name: "Mechanical Information", icon: Wrench },
  { name: "Stepney change", icon: Disc },
  { name: "Oil change, water checking", icon: Droplets },
  { name: "Alignment", icon: Crosshair },
  { name: "Traffic signals", icon: TrafficCone },
  { name: "Vehicle Mechanism", icon: Settings },
  { name: "Driving discipline", icon: BadgeCheck },
  { name: "How to avoid accidents", icon: ShieldAlert },
  { name: "Tips to improve fuel efficiency", icon: Gauge },
];

const services = [
  { name: "Renewal of Driving License", icon: RefreshCw },
  { name: "Duplicate Driving License", icon: Copy },
  { name: "Change of Address", icon: MapPin },
  { name: "N.O.C. (No Objection Certificate) for License", icon: FileCheck },
  { name: "International License", icon: Globe },
  { name: "New Vehicle Registration", icon: FilePlus },
  { name: "Old Vehicle Registration", icon: FileText },
  { name: "Vehicle Passing", icon: ClipboardCheck },
  { name: "Vehicle Insurance", icon: ShieldCheck },
  { name: "Transfer Of Ownership", icon: ArrowRightLeft },
  { name: "Road Tax", icon: Receipt },
  { name: "N.O.C. for Vehicles", icon: FileCheck2 },
];

const vehicles = [
  "Maruti Swift",
  "Ford Figo",
  "Hyundai i10",
  "Hyundai Santro",
  "Maruti Alto",
  "Tata Sumo",
];

const documents = [
  {
    text: "Birth Certificate / Attested copy of TC / election card",
    icon: FileCheck,
  },
  {
    text: "Proof of Address: Ration Card / LIC Policy / Passport / Affidavit from Notary.",
    icon: MapPin,
  },
  {
    text: "Passport size photographs 5 Nos.",
    icon: Camera,
  },
  {
    text: "Bonafide certificate for Other District Students / Staff from Head of department / Hostel warden",
    icon: GraduationCap,
  },
];

const roadRules = [
  "KEEP LEFT on a two-way road to allow traffic from the opposite direction to pass on your right and on a one-way road to allow vehicles behind you to overtake from your right.",
  "WHEN TURNING LEFT, keep to the left side of the road you are leaving as well as the one you are entering. When turning right, move to the centre of the road you are leaving and arrive near the left side of road you are entering.",
];

const stats = [
  { label: "Instructors", value: 4, suffix: "" },
  { label: "Training Cars", value: 6, suffix: "" },
  { label: "Years of Expertise", value: 10, suffix: "+" },
];

const testimonials = [
  {
    quote:
      "I learnt four wheeler and it was a wonderful experience to learn driving at Omkar Motor Driving School. The instructors are friendly. I always appreciated the care and concern which you take for students.",
    name: "Ajay Gaikwad",
    location: "",
  }
];

const sliderSettings = {
  dots: true,
  arrows: false,
  infinite: true,
  autoplay: true,
  autoplaySpeed: 5000,
  speed: 600,
  slidesToShow: 1,
  slidesToScroll: 1,
  adaptiveHeight: true,
};

const navSectionIds = ["home", "about", "courses", "services", "book"];

const callbackSchema = yup.object({
  name: requiredText("Your name"),
  phone: requiredPhone("Phone number"),
});

export default function Page() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const callbackForm = useFormik({
    initialValues: { name: "", phone: "" },
    validationSchema: callbackSchema,
    onSubmit: () => setSubmitted(true),
  });
  const nameError = callbackForm.touched.name && callbackForm.errors.name;
  const phoneError = callbackForm.touched.phone && callbackForm.errors.phone;

  useEffect(() => {
    AOS.init({ duration: 1200, once: true, offset: 60, easing: "ease-out-cubic" });
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );

    navSectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  function navLinkClass(id: string) {
    return activeSection === id
      ? "text-primary"
      : "transition-colors hover:text-primary";
  }

  return (
    <main className="home-page min-h-screen bg-background text-foreground">
      <header className="header sticky top-0 z-50 bg-white py-5 shadow-sm">
        <div className="container relative flex items-center justify-between">
          <a
            href="#home"
            className="flex items-center"
            aria-label="Omkar Motor Driving School home"
          >
            <Image
              src="/logo.png"
              alt="Omkar Motor Driving School"
              width={198}
              height={64}
              priority
              className="h-10 w-auto"
            />
          </a>
          <nav className="hidden items-center gap-8 text-base font-semibold md:flex">
            <a href="#home" className={navLinkClass("home")}>
              Home
            </a>
            <a href="#about" className={navLinkClass("about")}>
              About Us
            </a>
            <a href="#courses" className={navLinkClass("courses")}>
              Services
            </a>
            <a href="#services" className={navLinkClass("services")}>
              Courses
            </a>
            <a href="#book" className={navLinkClass("book")}>
              Contact Us
            </a>
          </nav>
          <button
            className="rounded-lg p-2 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
          {menuOpen && (
            <>
              <div
                className="fixed inset-x-0 bottom-0 top-20 z-30 bg-black/60 backdrop-blur-sm md:hidden"
                aria-hidden="true"
                onClick={() => setMenuOpen(false)}
              />
              <nav className="absolute left-4 right-4 top-20 z-40 flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xl md:hidden">
                <a
                  href="#home"
                  onClick={() => setMenuOpen(false)}
                  className={navLinkClass("home")}
                >
                  Home
                </a>
                <a
                  href="#about"
                  onClick={() => setMenuOpen(false)}
                  className={navLinkClass("about")}
                >
                  About Us
                </a>
                <a
                  href="#courses"
                  onClick={() => setMenuOpen(false)}
                  className={navLinkClass("courses")}
                >
                  Services
                </a>
                <a
                  href="#services"
                  onClick={() => setMenuOpen(false)}
                  className={navLinkClass("services")}
                >
                  Courses
                </a>
                <a
                  href="#book"
                  onClick={() => setMenuOpen(false)}
                  className="font-bold text-primary"
                >
                  Contact Us <ArrowRight className="ml-1 inline size-4" />
                </a>
              </nav>
            </>
          )}
        </div>
      </header>

      <section id="home" className="hero-section relative overflow-hidden">
        <div className="container relative flex min-h-[500px] flex-col justify-center py-10 sm:min-h-[600px] md:min-h-[600px] md:py-14 lg:min-h-[600px]">
          <div className="max-w-xl md:max-w-2xl">
            <h1
              className="mt-6 font-heading text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl md:text-6xl lg:text-7xl lg:leading-[0.98] lg:tracking-[-0.06em]"
              data-aos="fade-up"
              data-aos-delay="100"
            >
              Drive with <span className="text-primary">confidence.</span>
              <br />
              Arrive with freedom.
            </h1>
            <p
              className="mt-6 max-w-md text-base leading-7 text-muted-foreground sm:mt-7 sm:max-w-xl sm:text-lg sm:leading-8"
              data-aos="fade-up"
              data-aos-delay="200"
            >
              Learn the road, not just the route. Personalised lessons, patient
              instructors and practical training designed for everyday Pune
              driving.
            </p>
            <div
              className="mt-8 flex flex-col gap-3 sm:flex-row md:mt-9"
              data-aos="fade-up"
              data-aos-delay="300"
            >
              <a
                href="tel:9881376357"
                className="rounded-full border border-border px-6 py-4 text-center font-bold transition-colors hover:bg-muted"
              >
                <Phone className="mr-2 inline size-4" /> Call 98813 76357
              </a>
            </div>
          </div>
        </div>
        <Image
          src="/process-arrow-border-white.svg"
          alt=""
          aria-hidden="true"
          width={47}
          height={136}
          className="pointer-events-none absolute bottom-6 right-6 hidden h-24 w-auto sm:block md:right-10 md:h-28"
        />
      </section>

      <section
        id="about"
        className="about-us container relative overflow-hidden py-20"
      >
        <div className="grid gap-10 md:grid-cols-[0.7fr_1.3fr] md:items-start">
          <div
            className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl shadow-xl"
            data-aos="fade-right"
          >
            <Image
              src="/home-about-us-image.png"
              alt="Omkar driving instructor guiding a learner driver on a Pune road"
              fill
              sizes="(min-width: 768px) 35vw, 100vw"
              className="object-cover"
            />
          </div>
          <div data-aos="fade-left">
            <div className="eyebrow">About Omkar</div>
            <h2 className="mt-4 font-heading text-4xl font-bold tracking-tight md:text-5xl">
              Driving skills.
              <br />
              <span className="text-primary">Safer roads.</span>
            </h2>
            <p className="mt-6 font-heading text-xl font-bold text-foreground">
              OMKAR MOTOR DRIVING SCHOOL
            </p>
            <p className="mt-5 leading-7 text-muted-foreground">
              OMKAR MOTOR DRIVING SCHOOL is the latest initiative on driving
              safety and dedicated to the driving world. Road safety and traffic
              management are the focus areas on our agenda for corporate social
              responsibility.
            </p>
            <p className="mt-5 leading-7 text-muted-foreground">
              Lack of professionalism in driving and untrained drivers are
              primarily responsible for the majority of accidents that happen on
              the road. OMKAR MOTOR DRIVING SCHOOL intends to be the best motor
              driving training school in the country, by imparting not just
              better driving skills but also better awareness towards overall
              road safety.
            </p>
          </div>
        </div>
      </section>

      <section
        id="why-us"
        className="relative overflow-hidden bg-secondary py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="container">
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div data-aos="fade-right">
              <div className="eyebrow">The Omkar difference</div>
              <h2 className="mt-4 max-w-xl font-heading text-4xl font-bold tracking-tight md:text-5xl">
                More than a licence.
                <br />A lifetime of confidence.
              </h2>
            </div>
            <p
              className="max-w-sm leading-7 text-muted-foreground"
              data-aos="fade-left"
            >
              Every lesson is built around your comfort, your goals and the
              roads you actually drive.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <Feature
              icon={<ShieldCheck />}
              title="Patient instructors"
              text="No pressure, no judgement. Just clear guidance from people who care."
              delay={0}
            />
            <Feature
              icon={<Award />}
              title="Practical by design"
              text="Learn parking, traffic sense and confidence for real Pune roads."
              delay={100}
            />
            <Feature
              icon={<Clock3 />}
              title="Fits your life"
              text="Flexible morning, evening and weekend slots that work for you."
              delay={200}
            />
          </div>
        </div>
      </section>

      <section
        id="courses"
        className="container relative overflow-hidden py-20"
      >
        <div className="eyebrow">12 practical driving topics</div>
        <h2 className="mt-4 font-heading text-4xl font-bold tracking-tight md:text-5xl">
          Courses that move
          <br />
          you forward.
        </h2>
        <div className="mt-12 grid gap-10 md:grid-cols-[0.6fr_1.4fr] md:items-start">
          <div
            className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl shadow-xl"
            data-aos="fade-right"
          >
            <Image
              src="/courses-that-move-you-forward.png"
              alt="Driving instructor guiding a learner through the dashboard controls"
              fill
              sizes="(min-width: 768px) 30vw, 100vw"
              className="object-cover"
            />
          </div>
          <div data-aos="fade-left">
            <p className="max-w-2xl leading-7 text-muted-foreground">
              A structured curriculum that covers everything from hill starts
              to emergency response, so every session builds real confidence
              behind the wheel.
            </p>
            <div className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course, i) => (
                <div
                  key={course.name}
                  className="flex items-center gap-4 bg-background p-5"
                >
                  <span
                    className="gradient-primary grid size-10 shrink-0 place-items-center rounded-xl text-white"
                    data-aos="fade"
                    data-aos-delay={(i % 3) * 100}
                  >
                    <course.icon className="size-5" />
                  </span>
                  <span className="font-heading font-bold">{course.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="vehicles"
        className="cources-we-provide relative overflow-hidden bg-secondary py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 size-72 rounded-full bg-primary/10 blur-3xl"
        />
        <Image
          src="/process-arrow-border-primary-light.svg"
          alt=""
          aria-hidden="true"
          width={47}
          height={136}
          className="pointer-events-none absolute right-6 top-6 hidden h-24 w-auto sm:block md:right-10 md:top-10 md:h-28"
        />
        <div className="container">
          <div className="grid gap-12 md:grid-cols-2 md:items-start">
            <div data-aos="fade-right">
              <div className="eyebrow">Courses</div>
              <h2 className="mt-4 font-heading text-4xl font-bold tracking-tight md:text-5xl">
                We provide training on new vehicles.
              </h2>
              <p className="mt-5 max-w-md leading-7 text-muted-foreground">
                Driving courses are programmed for students in such a manner
                which enables them to learn at ease and to build confidence in
                safe motoring.
              </p>
              <h3 className="mt-8 font-heading text-lg font-bold">
                Following vehicles are available:
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {vehicles.map((vehicle, i) => (
                  <span
                    key={vehicle}
                    className="rounded-full border border-black bg-black px-4 py-1.5 text-sm font-semibold text-white"
                    data-aos="fade-up"
                    data-aos-delay={i * 60}
                  >
                    {vehicle}
                  </span>
                ))}
              </div>
            </div>
            <div data-aos="fade-left">
              <h3 className="font-heading text-xl font-bold">
                Documents required for license
              </h3>
              <div className="mt-6 mb-6 flex flex-col">
                {documents.map((document, i) => (
                  <div
                    key={document.text}
                    className="flex items-start gap-4 border-b border-border last:border-0 py-4 text-sm font-semibold"
                    data-aos="fade-up"
                    data-aos-delay={i * 100}
                  >
                    <document.icon className="mt-0.5 size-6 shrink-0 text-primary" />
                    {document.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="stats"
        className="relative overflow-hidden bg-foreground py-14 text-background sm:py-16"
      >
        <div className="container flex flex-col gap-8 text-center sm:gap-10 md:flex-row md:items-center md:justify-between md:text-left">
          <div className="md:max-w-xs" data-aos="fade-right">
            <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-background/70">
              By the numbers
            </span>
            <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
              Numbers that reflect our passion
            </h2>
          </div>
          <div
            className="grid grid-cols-3 gap-4 sm:gap-8 md:gap-12"
            data-aos="fade-left"
          >
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                data-aos="fade-up"
                data-aos-delay={i * 100}
              >
                <p className="font-heading text-5xl font-extrabold sm:text-6xl">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-background/70 sm:text-xs md:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="bg-muted py-20">
        <div className="container grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:items-center">
          <div data-aos="fade-right">
            <div className="eyebrow">We make it easy</div>
            <h2 className="mt-4 font-heading text-4xl font-bold tracking-tight md:text-5xl">
              Everything you need to get moving.
            </h2>
            <p className="mt-5 max-w-md leading-7 text-muted-foreground">
              From your first lesson to the paperwork after, our team is here to
              keep the process simple.
            </p>
            <a
              href="#book"
              className="mt-8 inline-flex items-center rounded-full bg-foreground px-6 py-4 font-bold text-background"
            >
              Talk to our team <ArrowRight className="ml-2 size-4" />
            </a>
          </div>
          <div className="grid gap-x-8 sm:grid-cols-2">
            {services.map((service, i) => (
              <div
                key={service.name}
                className="flex items-center gap-4 border-b border-border py-4 text-sm font-semibold"
                data-aos="fade-up"
                data-aos-delay={(i % 2) * 100}
              >
                <service.icon className="size-7 shrink-0 text-primary" />
                {service.name}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="road-rules"
        className="road-rules-section relative overflow-hidden"
      >
        <div className="container py-20">
          <div className="eyebrow" data-aos="fade-down">
            Know before you go
          </div>
          <h2
            className="mt-4 font-heading text-4xl font-bold tracking-tight text-white md:text-5xl"
            data-aos="fade-up"
            data-aos-delay="100"
          >
            Road Rules
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {roadRules.map((rule, i) => (
              <div
                key={rule}
                className="rule-card"
                data-aos="fade-up"
                data-aos-delay={i * 150}
              >
                <span className="rule-number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-5 leading-7 text-foreground">{rule}</p>
              </div>
            ))}
          </div>
        </div>
        <Image
          src="/process-arrow-border-white.svg"
          alt=""
          aria-hidden="true"
          width={47}
          height={136}
          className="pointer-events-none absolute bottom-6 right-6 hidden h-24 w-auto sm:block md:right-10 md:h-28"
        />
      </section>

      <section id="stories" className="container py-20">
        <div className="mt-4 grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-end">
          <div>
            <div className="eyebrow">Learner stories</div>
            <h2
              className="mt-4 font-heading text-4xl font-bold tracking-tight md:text-5xl"
              data-aos="fade-right"
            >
              The road feels
              <br />
              <span className="text-primary">different</span> now.
            </h2>
          </div>
          <blockquote
            className="relative min-w-0 overflow-hidden rounded-2xl bg-foreground p-8 text-background md:p-10"
            data-aos="fade-left"
          >
            <Image
              src="/process-arrow-border-white.svg"
              alt=""
              aria-hidden="true"
              width={47}
              height={136}
              className="pointer-events-none absolute bottom-6 right-6 hidden h-16 w-auto opacity-70 sm:block"
            />
            <Slider {...sliderSettings} className="testimonial-slider">
              {testimonials.map((testimonial) => (
                <div key={testimonial.name}>
                  <p className="font-heading text-xl font-semibold leading-9">
                    &ldquo;{testimonial.quote}&rdquo;
                  </p>
                  <footer className="mt-7 text-sm text-background/60">
                    — {testimonial.name}, learner from {testimonial.location}
                  </footer>
                </div>
              ))}
            </Slider>
          </blockquote>
        </div>
      </section>

      <section id="book" className="container pb-20">
        <div className="booking-card" data-aos="fade-up">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -right-20 size-72 rounded-full bg-primary/10 blur-3xl"
          />
          <div>
            <div className="eyebrow">Your first step</div>
            <h2 className="mt-4 font-heading text-4xl font-bold tracking-tight md:text-5xl">
              Ready to take
              <br />
              the driver&apos;s seat?
            </h2>
            <p className="mt-5 max-w-md leading-7 text-muted-foreground">
              Leave your number and we&apos;ll call you back to find the right
              course and time.
            </p>
          </div>
          <form
            className="flex flex-col gap-3"
            onSubmit={callbackForm.handleSubmit}
            noValidate
          >
            {submitted ? (
              <div className="flex items-center gap-3 rounded-xl bg-secondary p-5 font-semibold text-secondary-foreground">
                <Check className="size-5 text-primary" /> Thanks — we&apos;ll
                call you shortly.
              </div>
            ) : (
              <>
                <input
                  {...callbackForm.getFieldProps("name")}
                  aria-label="Your name"
                  aria-invalid={Boolean(nameError)}
                  placeholder="Your name"
                  className="rounded-xl border border-border bg-background px-5 py-4 outline-none focus:ring-2 focus:ring-primary aria-invalid:border-red-600"
                />
                {nameError && (
                  <p className="-mt-1 text-sm font-medium text-red-600">
                    {nameError}
                  </p>
                )}
                <input
                  {...callbackForm.getFieldProps("phone")}
                  type="tel"
                  aria-label="Phone number"
                  aria-invalid={Boolean(phoneError)}
                  placeholder="Phone number"
                  className="rounded-xl border border-border bg-background px-5 py-4 outline-none focus:ring-2 focus:ring-primary aria-invalid:border-red-600"
                />
                {phoneError && (
                  <p className="-mt-1 text-sm font-medium text-red-600">
                    {phoneError}
                  </p>
                )}
                <button
                  type="submit"
                  className="gradient-primary rounded-xl px-5 py-4 font-bold text-primary-foreground">
                  Request a callback{" "}
                  <ArrowRight className="ml-2 inline size-4" />
                </button>
              </>
            )}
          </form>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="container flex flex-col items-center gap-6 text-sm text-muted-foreground md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-left">
            <address className="flex items-center gap-2 not-italic">
              <MapPin className="size-4 shrink-0 text-primary" />
              Purnanagar Complex, Wing-A Shop No.31, Opp. Indica Gate, RTO
              office building, Chikhli, Pune-412114.
            </address>
            <a
              href="tel:9881376357"
              className="flex items-center gap-2 font-bold text-foreground"
            >
              <Phone className="size-4 shrink-0 text-primary" />
              98813 76357
            </a>
          </div>
          <span>© 2026 Omkar Motor Driving School, Pune</span>
        </div>
      </footer>
    </main>
  );
}

function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;

        const duration = 1400;
        const start = performance.now();

        function tick(now: number) {
          const progress = Math.min((now - start) / duration, 1);
          setCount(Math.round(progress * value));
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

function Feature({
  icon,
  title,
  text,
  delay = 0,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  delay?: number;
}) {
  return (
    <div className="feature-card" data-aos="fade-up" data-aos-delay={delay}>
      <div className="feature-icon">{icon}</div>
      <h3 className="mt-6 font-heading text-xl font-bold">{title}</h3>
      <p className="mt-3 leading-7 text-muted-foreground">{text}</p>
    </div>
  );
}
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageCircle,
  Headphones,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

const contactImage =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=90";

const contactDetails = [
  {
    icon: Mail,
    title: "Email Us",
    value: "support@shopify.com",
    description: "Send us your questions anytime.",
  },
  {
    icon: Phone,
    title: "Call Us",
    value: "+91 98765 43210",
    description: "We are happy to assist you.",
  },
  {
    icon: MapPin,
    title: "Our Location",
    value: "Punjab, India",
    description: "We are always happy to connect.",
  },
];

const supportFeatures = [
  {
    number: "01",
    icon: "✧",
    title: "Quick Assistance",
    description:
      "Our support team is ready to help you with your shopping experience and questions.",
  },
  {
    number: "02",
    icon: "◇",
    title: "Customer First",
    description:
      "We value your experience and work towards making every interaction simple and helpful.",
  },
  {
    number: "03",
    icon: "♡",
    title: "Here for You",
    description:
      "From product enquiries to order assistance, we are always happy to hear from you.",
  },
];

const faqs = [
  {
    question: "How can I track my order?",
    answer:
      "Log in to your account and visit the My Orders section. Select your order to view its current status and tracking information.",
  },
  {
    question: "How can I request a return?",
    answer:
      "Visit your account's orders section and check whether your product is eligible for a return. You can also contact our support team for assistance.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Delivery time depends on your location, product availability, and shipping method. You can check the estimated delivery details during checkout.",
  },
  {
    question: "Can I change or cancel my order?",
    answer:
      "Please contact our support team as soon as possible. Changes or cancellations may not be possible once your order has been processed or shipped.",
  },
];

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    setSubmitted(true);

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#f0eee9] text-stone-900 transition-colors duration-300 dark:bg-[#10111b] dark:text-white">

      {/* ================= HERO SECTION ================= */}

      <section className="relative mt-8 px-3 pt-8 pb-10 sm:mt-10 sm:px-5 sm:pt-10 lg:mt-12 lg:px-7">

        <div className="relative mx-auto max-w-[1800px] overflow-hidden rounded-[2.5rem] border border-white/70 shadow-[12px_12px_35px_rgba(0,0,0,0.12),-8px_-8px_25px_rgba(255,255,255,0.8)] dark:border-white/10">

          <div className="relative min-h-[540px] sm:min-h-[620px] lg:min-h-[700px]">

            <img
              src={contactImage}
              alt="Customer support and shopping experience"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/10" />

            <div className="relative flex min-h-[540px] items-center px-7 py-20 sm:min-h-[620px] sm:px-14 lg:min-h-[700px] lg:px-24">

              <div className="max-w-3xl">

                <span className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/15 px-6 py-3 text-xs font-bold uppercase tracking-[0.3em] text-white shadow-lg backdrop-blur-xl">

                  <span className="h-2 w-2 animate-pulse rounded-full bg-violet-300" />

                  Get In Touch

                </span>

                <h1 className="mt-9 font-serif text-5xl leading-tight text-white sm:text-6xl md:text-7xl lg:text-8xl">

                  Let's Start

                  <span className="mt-3 block italic text-white/75">
                    A Conversation.
                  </span>

                </h1>

                <p className="mt-7 max-w-xl text-base leading-8 text-white/85 sm:text-lg">
                  Have a question or need assistance? We believe every
                  great experience begins with a conversation. Reach
                  out to us and let us make your shopping journey even better.
                </p>

                <div className="mt-10 flex flex-wrap gap-4">

                  <a
                    href="#contact-form"
                    className="group inline-flex items-center gap-4 rounded-full bg-white px-8 py-4 text-sm font-bold text-stone-900 shadow-[0_8px_25px_rgba(0,0,0,0.25)] transition duration-300 hover:-translate-y-1 hover:bg-violet-100"
                  >
                    Send a Message

                    <span className="transition-transform group-hover:translate-x-2">
                      →
                    </span>
                  </a>

                  <a
                    href="#contact-details"
                    className="inline-flex items-center rounded-full border border-white/40 bg-white/15 px-8 py-4 text-sm font-semibold text-white shadow-lg backdrop-blur-xl transition hover:bg-white/25"
                  >
                    Contact Details ↓
                  </a>

                </div>

              </div>

            </div>

            <div className="absolute bottom-7 right-8 hidden rounded-full border border-white/30 bg-white/15 px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-white backdrop-blur-xl sm:block">
              Connect · Communicate · Care
            </div>

          </div>

        </div>

      </section>

      {/* ================= INTRODUCTION ================= */}

      <section className="mx-auto max-w-[1800px] px-4 py-20 sm:px-6 lg:px-10">

        <div className="mx-auto max-w-3xl text-center">

          <span className="inline-flex rounded-full border border-violet-200 bg-violet-100/70 px-6 py-3 text-xs font-bold uppercase tracking-[0.3em] text-violet-800 shadow-[4px_4px_10px_rgba(0,0,0,0.05),-3px_-3px_10px_rgba(255,255,255,0.9)] dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
            We Are Listening
          </span>

          <h2 className="mt-7 font-serif text-4xl leading-tight italic sm:text-5xl md:text-6xl">

            Your experience
            <span className="block text-violet-700 dark:text-violet-400">
              matters to us.
            </span>

          </h2>

          <p className="mt-7 text-base leading-9 text-stone-600 dark:text-gray-400">
            Whether you have a question about a product, need help
            with an order, or simply want to share your feedback,
            we are here to listen. Your thoughts help us create
            a better shopping experience.
          </p>

        </div>

      </section>

      {/* ================= CONTACT DETAILS ================= */}

      <section
        id="contact-details"
        className="mx-auto max-w-[1800px] px-4 py-12 sm:px-6 lg:px-10"
      >

        <div className="mb-14 text-center">

          <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-700 dark:text-violet-400">
            Reach Out To Us
          </p>

          <h2 className="mt-5 font-serif text-4xl italic sm:text-5xl">
            We'd Love to Hear From You
          </h2>

        </div>

        <div className="grid gap-7 md:grid-cols-3">

          {contactDetails.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group rounded-[2rem] border border-white/80 bg-white/50 p-8 shadow-[9px_9px_22px_rgba(0,0,0,0.08),-7px_-7px_18px_rgba(255,255,255,0.9)] backdrop-blur-xl transition duration-500 hover:-translate-y-3 hover:shadow-[14px_14px_30px_rgba(0,0,0,0.13)] dark:border-white/10 dark:bg-white/[0.04]"
              >

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-purple-200 text-violet-700 shadow-[5px_5px_12px_rgba(0,0,0,0.08),-4px_-4px_10px_rgba(255,255,255,0.9)] transition duration-300 group-hover:scale-110 dark:from-violet-900/50 dark:to-purple-900/50 dark:text-violet-300">

                  <Icon size={27} />

                </div>

                <h3 className="mt-8 text-xl font-semibold">
                  {item.title}
                </h3>

                <p className="mt-4 break-all text-base font-bold text-violet-700 dark:text-violet-400">
                  {item.value}
                </p>

                <p className="mt-3 text-sm leading-8 text-stone-500 dark:text-gray-400">
                  {item.description}
                </p>

                <div className="mt-7 h-1 w-12 rounded-full bg-gradient-to-r from-violet-500 to-purple-300 transition-all duration-300 group-hover:w-24" />

              </div>
            );
          })}

        </div>

      </section>

      {/* ================= CONTACT FORM ================= */}

      <section
        id="contact-form"
        className="mx-auto max-w-[1800px] px-4 py-24 sm:px-6 lg:px-10"
      >

        <div className="grid items-stretch gap-12 lg:grid-cols-2 lg:gap-16">

          {/* LEFT SIDE */}

          <div className="flex flex-col justify-center">

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-700 dark:text-violet-400">
              Let's Connect
            </p>

            <h2 className="mt-5 font-serif text-4xl italic leading-tight sm:text-5xl md:text-6xl">

              Every great
              <span className="block text-violet-700 dark:text-violet-400">
                connection starts here.
              </span>

            </h2>

            <p className="mt-7 text-base leading-9 text-stone-600 dark:text-gray-400">
              We understand that sometimes you need a little extra
              help. Our team is committed to making sure you feel
              heard, valued, and supported throughout your journey.
            </p>

            {/* Support Highlights */}

            <div className="mt-10 space-y-7">

              <div className="flex items-start gap-5">

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/80 bg-white/60 text-violet-700 shadow-[5px_5px_12px_rgba(0,0,0,0.07),-4px_-4px_10px_rgba(255,255,255,0.9)] dark:border-white/10 dark:bg-white/[0.05] dark:text-violet-300">
                  <Headphones size={25} />
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Personal Assistance
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-stone-500 dark:text-gray-400">
                    We are here to help you find the answers you need.
                  </p>
                </div>

              </div>

              <div className="flex items-start gap-5">

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/80 bg-white/60 text-violet-700 shadow-[5px_5px_12px_rgba(0,0,0,0.07),-4px_-4px_10px_rgba(255,255,255,0.9)] dark:border-white/10 dark:bg-white/[0.05] dark:text-violet-300">
                  <Clock size={25} />
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Working Hours
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-stone-500 dark:text-gray-400">
                    Monday – Saturday
                    <br />
                    9:00 AM – 6:00 PM
                  </p>
                </div>

              </div>

              <div className="flex items-start gap-5">

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/80 bg-white/60 text-violet-700 shadow-[5px_5px_12px_rgba(0,0,0,0.07),-4px_-4px_10px_rgba(255,255,255,0.9)] dark:border-white/10 dark:bg-white/[0.05] dark:text-violet-300">
                  <MessageCircle size={25} />
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Your Feedback Matters
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-stone-500 dark:text-gray-400">
                    Every suggestion helps us improve our services.
                  </p>
                </div>

              </div>

            </div>

          </div>

          {/* RIGHT SIDE FORM */}

          <div className="relative">

            <div className="absolute -right-5 -top-5 h-40 w-40 rounded-full bg-violet-300/40 blur-[70px] dark:bg-violet-600/20" />

            <div className="relative rounded-[2.5rem] border border-white/80 bg-white/55 p-6 shadow-[12px_12px_30px_rgba(0,0,0,0.10),-8px_-8px_25px_rgba(255,255,255,0.9)] backdrop-blur-2xl sm:p-10 dark:border-white/10 dark:bg-white/[0.04]">

              {submitted ? (

                <div className="flex min-h-[550px] flex-col items-center justify-center text-center">

                  <div className="flex h-24 w-24 items-center justify-center rounded-full border border-green-200 bg-green-100 text-green-600 shadow-xl dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400">

                    <CheckCircle2 size={48} />

                  </div>

                  <h2 className="mt-8 font-serif text-4xl italic">
                    Thank You!
                  </h2>

                  <p className="mt-5 max-w-md text-sm leading-8 text-stone-500 dark:text-gray-400">
                    Your message has been submitted on this page.
                    We appreciate you taking the time to connect with us.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-9 inline-flex items-center gap-3 rounded-full bg-gradient-to-br from-violet-600 to-violet-800 px-8 py-4 text-sm font-bold text-white shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
                  >
                    Send Another Message
                    <ArrowRight size={18} />
                  </button>

                </div>

              ) : (

                <>

                  <span className="inline-flex rounded-full border border-violet-200 bg-violet-100/70 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.3em] text-violet-800 shadow-sm dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
                    Write To Us
                  </span>

                  <h2 className="mt-7 font-serif text-4xl italic sm:text-5xl">
                    Send Us a Message
                  </h2>

                  <p className="mt-5 text-sm leading-8 text-stone-500 dark:text-gray-400">
                    Complete the form below and tell us how we can help.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-9 space-y-6">

                    {/* Name and Email */}

                    <div className="grid gap-6 sm:grid-cols-2">

                      <div>

                        <label className="mb-3 block text-sm font-bold">
                          Your Name
                        </label>

                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter your name"
                          required
                          className="w-full rounded-2xl border border-white/80 bg-[#f0eee9] px-5 py-4 text-sm text-stone-800 shadow-[inset_4px_4px_9px_rgba(0,0,0,0.06),inset_-4px_-4px_9px_rgba(255,255,255,0.9)] outline-none transition duration-300 placeholder:text-stone-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#151625] dark:text-white dark:shadow-[inset_4px_4px_9px_rgba(0,0,0,0.2),inset_-3px_-3px_8px_rgba(255,255,255,0.02)] dark:placeholder:text-gray-500"
                        />

                      </div>

                      <div>

                        <label className="mb-3 block text-sm font-bold">
                          Email Address
                        </label>

                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Enter your email"
                          required
                          className="w-full rounded-2xl border border-white/80 bg-[#f0eee9] px-5 py-4 text-sm text-stone-800 shadow-[inset_4px_4px_9px_rgba(0,0,0,0.06),inset_-4px_-4px_9px_rgba(255,255,255,0.9)] outline-none transition duration-300 placeholder:text-stone-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#151625] dark:text-white dark:shadow-[inset_4px_4px_9px_rgba(0,0,0,0.2),inset_-3px_-3px_8px_rgba(255,255,255,0.02)] dark:placeholder:text-gray-500"
                        />

                      </div>

                    </div>

                    {/* Subject */}

                    <div>

                      <label className="mb-3 block text-sm font-bold">
                        Subject
                      </label>

                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="What is this regarding?"
                        required
                        className="w-full rounded-2xl border border-white/80 bg-[#f0eee9] px-5 py-4 text-sm text-stone-800 shadow-[inset_4px_4px_9px_rgba(0,0,0,0.06),inset_-4px_-4px_9px_rgba(255,255,255,0.9)] outline-none transition duration-300 placeholder:text-stone-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#151625] dark:text-white dark:shadow-[inset_4px_4px_9px_rgba(0,0,0,0.2),inset_-3px_-3px_8px_rgba(255,255,255,0.02)] dark:placeholder:text-gray-500"
                      />

                    </div>

                    {/* Message */}

                    <div>

                      <label className="mb-3 block text-sm font-bold">
                        Your Message
                      </label>

                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Write your message here..."
                        rows="6"
                        required
                        className="w-full resize-none rounded-2xl border border-white/80 bg-[#f0eee9] px-5 py-4 text-sm text-stone-800 shadow-[inset_4px_4px_9px_rgba(0,0,0,0.06),inset_-4px_-4px_9px_rgba(255,255,255,0.9)] outline-none transition duration-300 placeholder:text-stone-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#151625] dark:text-white dark:shadow-[inset_4px_4px_9px_rgba(0,0,0,0.2),inset_-3px_-3px_8px_rgba(255,255,255,0.02)] dark:placeholder:text-gray-500"
                      />

                    </div>

                    {/* Submit Button */}

                    <button
                      type="submit"
                      className="group inline-flex w-full items-center justify-center gap-4 rounded-full bg-gradient-to-br from-violet-600 to-violet-800 px-8 py-5 text-sm font-bold text-white shadow-[8px_8px_20px_rgba(91,33,182,0.3),-4px_-4px_12px_rgba(255,255,255,0.5)] transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
                    >
                      Send Message

                      <Send
                        size={19}
                        className="transition-transform group-hover:translate-x-2"
                      />

                    </button>

                  </form>

                </>

              )}

            </div>

          </div>

        </div>

      </section>

      {/* ================= WHY CONTACT US ================= */}

      <section className="mx-auto max-w-[1800px] px-4 py-16 sm:px-6 lg:px-10">

        <div className="mb-14 text-center">

          <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-700 dark:text-violet-400">
            The Experience
          </p>

          <h2 className="mt-5 font-serif text-4xl italic sm:text-5xl">
            Why Connect With Us?
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-stone-500 dark:text-gray-400">
            We want every conversation to be meaningful and every
            interaction to leave you with a positive experience.
          </p>

        </div>

        <div className="grid gap-7 md:grid-cols-3">

          {supportFeatures.map((item) => (

            <div
              key={item.number}
              className="group rounded-[2rem] border border-white/80 bg-white/50 p-8 shadow-[9px_9px_22px_rgba(0,0,0,0.08),-7px_-7px_18px_rgba(255,255,255,0.9)] backdrop-blur-xl transition duration-500 hover:-translate-y-3 hover:shadow-[14px_14px_30px_rgba(0,0,0,0.13)] dark:border-white/10 dark:bg-white/[0.04]"
            >

              <div className="flex items-center justify-between">

                <span className="text-4xl text-violet-700 dark:text-violet-300">
                  {item.icon}
                </span>

                <span className="font-serif text-2xl italic text-violet-300 dark:text-violet-700">
                  {item.number}
                </span>

              </div>

              <h3 className="mt-8 text-xl font-semibold">
                {item.title}
              </h3>

              <p className="mt-4 text-sm leading-8 text-stone-500 dark:text-gray-400">
                {item.description}
              </p>

              <div className="mt-7 h-1 w-12 rounded-full bg-gradient-to-r from-violet-500 to-purple-300 transition-all duration-300 group-hover:w-24" />

            </div>

          ))}

        </div>

      </section>

      {/* ================= FAQ SECTION ================= */}

      <section className="mx-auto max-w-[1800px] px-4 py-24 sm:px-6 lg:px-10">

        <div className="mx-auto max-w-4xl">

          <div className="mb-14 text-center">

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-700 dark:text-violet-400">
              Need Some Help?
            </p>

            <h2 className="mt-5 font-serif text-4xl italic sm:text-5xl">
              Frequently Asked Questions
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-stone-500 dark:text-gray-400">
              Here are some answers to questions you might have.
            </p>

          </div>

          <div className="space-y-5">

            {faqs.map((faq, index) => (

              <div
                key={index}
                className="overflow-hidden rounded-3xl border border-white/80 bg-white/55 shadow-[8px_8px_20px_rgba(0,0,0,0.07),-6px_-6px_18px_rgba(255,255,255,0.85)] backdrop-blur-2xl transition duration-300 dark:border-white/10 dark:bg-white/[0.05]"
              >

                <button
                  type="button"
                  onClick={() =>
                    setOpenFaq(openFaq === index ? -1 : index)
                  }
                  className="flex w-full items-center justify-between gap-5 p-6 text-left sm:p-7"
                >

                  <span className="text-base font-semibold sm:text-lg">
                    {faq.question}
                  </span>

                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-700 transition duration-300 dark:bg-violet-500/15 dark:text-violet-300 ${
                      openFaq === index ? "rotate-90" : ""
                    }`}
                  >
                    <ArrowRight size={19} />
                  </span>

                </button>

                {openFaq === index && (

                  <div className="border-t border-violet-100/70 px-6 pb-7 pt-5 text-sm leading-8 text-stone-500 dark:border-white/10 dark:text-gray-400 sm:px-7">
                    {faq.answer}
                  </div>

                )}

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* ================= FINAL CTA ================= */}

      <section className="mx-auto max-w-[1800px] px-4 pb-24 sm:px-6 lg:px-10">

        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/60 bg-gradient-to-br from-[#eee8f7] via-[#e8e1f0] to-[#e5dced] px-7 py-20 text-center shadow-[15px_15px_35px_rgba(0,0,0,0.08),-10px_-10px_30px_rgba(255,255,255,0.8)] sm:px-12 dark:border-white/10 dark:from-gray-900 dark:via-[#1b1930] dark:to-[#251b38]">

          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-violet-300/40 blur-[90px]" />

          <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-purple-300/40 blur-[90px]" />

          <div className="relative">

            <span className="inline-flex rounded-full border border-white/70 bg-white/50 px-6 py-3 text-xs font-bold uppercase tracking-[0.3em] text-violet-800 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-violet-300">

              We're Just a Message Away

            </span>

            <h2 className="mx-auto mt-8 max-w-3xl font-serif text-4xl italic leading-tight text-stone-900 sm:text-5xl md:text-6xl dark:text-white">

              Have something on your mind? Let's talk.

            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-stone-600 dark:text-gray-400">
              Your questions, suggestions, and feedback are always welcome.
              We look forward to hearing from you.
            </p>

            <a
              href="#contact-form"
              className="mt-10 inline-flex items-center gap-4 rounded-full bg-gradient-to-br from-violet-600 to-violet-800 px-10 py-5 text-sm font-bold text-white shadow-[8px_8px_20px_rgba(91,33,182,0.3),-4px_-4px_12px_rgba(255,255,255,0.5)] transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              Contact Our Team

              <ArrowRight size={19} />

            </a>

          </div>

        </div>

      </section>

    </main>
  );
}
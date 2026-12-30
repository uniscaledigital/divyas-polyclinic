export const clinic = {
  reviewSnapshot: {
    rating: "5.0",
    count: 87,
    date: "December 2026",
    topics: [
      { label: "Clear explanations", count: 18 },
      { label: "Patient listening", count: 15 },
      { label: "Caring doctor", count: 15 },
      { label: "Smooth consultation", count: 9 },
      { label: "Reliable medical care", count: 8 },
      { label: "Diagnostic approach", count: 6 },
    ],
    excerpts: [
      {
        author: "Sravani T.",
        stars: 5,
        topic: "Clear explanations",
        quote:
          "She explained everything clearly and patiently, and made sure I understood the treatment properly.",
      },
      {
        author: "Hari P.",
        stars: 5,
        topic: "Consultation",
        quote:
          "Dr. Divya was very attentive, patient, and explained the condition and treatment clearly. She listened carefully to my concerns and made me feel comfortable throughout the consultation.",
      },
      {
        author: "Guniganti G.",
        stars: 5,
        topic: "Clinic experience",
        quote:
          "The doctor was kind and explained everything clearly. The staff were friendly, and the clinic was clean and well organized.",
      },
    ],
  },
  name: "Dr. Divya’s Polyclinic",
  doctor: "Dr. Divya Dhathri",
  degree: "MBBS, MD",
  role: "General Physician",
  address:
    "Fire Station Road, Bus Stand Circle, Kaloji Marg, opposite KUDA Complex, Laxmipuram, Kakaji Nagar Colony, Hanamkonda, Telangana 506001",
  maps: "https://maps.app.goo.gl/QGJsRepUKSG7x43f7?g_st=ic",
  query:
    "Dr. Divya’s Polyclinic, Fire Station Road, Hanamkonda, Telangana 506001",
  instagram: "https://www.instagram.com/dr.divya_dhathri/",
  phone: "+919505822497",
  alternatePhone: "+918121353600",
  email: "",
  portrait: "dr-divya.png",
  sample: false,
  exterior: "clinic.webp",
  bio: "Dr. Divya Dhathri is a general physician at Dr. Divya’s Polyclinic in Hanamkonda. Her consultations start with your questions, with time to discuss your concerns and understand the next steps.",
  education: {
    "Medical college": "",
    Graduation: "",
    Experience: "",
    Registration: "",
    Certifications: "",
    Achievements: "",
  },
  hours: Array.from({ length: 7 }, () => [10, 20]),
  services: [
    {
      name: "General Consultation",
      mode: "In-clinic",
      duration: "15–20 minutes",
      price: 300,
      icon: "Stethoscope",
      description:
        "Meet the doctor in person to discuss your health concerns and next steps.",
    },
    {
      name: "Video Consultation",
      mode: "Online",
      duration: "",
      price: 300,
      icon: "Video",
      description:
        "Speak with the doctor by video. Ask the clinic whether a remote visit suits your needs.",
    },
    {
      name: "Health Check-up",
      mode: "In-clinic",
      duration: "",
      price: 1500,
      icon: "HeartPulse",
      description:
        "Includes vital signs, blood pressure, blood sugar and an ECG.",
    },
  ],
};
export function india(now = new Date()) {
  const stamp = new Date(now.getTime() + 19800000);
  return {
    day: stamp.getUTCDay(),
    date: stamp.toISOString().slice(0, 10),
    time: stamp.toISOString().slice(11, 16),
  };
}
export function validate(data: Record<string, string>, now = india()) {
  if (!data || Object.values(data).some((v) => typeof v !== "string"))
    return "Invalid form.";
  const { name, mobile, email, service, date, time, mode, message } = data;
  if (!name?.trim() || name.length > 90 || !/^[6-9]\d{9}$/.test(mobile || ""))
    return "Enter your name and a valid 10-digit Indian mobile number.";
  if (email && (email.length > 254 || !/^\S+@[^\s@]+\.\S+$/.test(email)))
    return "Check your email.";
  if (!clinic.services.some((s) => s.name === service && s.mode === mode))
    return "Select a valid service and consultation type.";
  const d = new Date(date + "T00:00:00Z");
  if (
    !date ||
    isNaN(+d) ||
    d.toISOString().slice(0, 10) !== date ||
    date < now.date
  )
    return "Choose today or a future date.";
  const hours = clinic.hours[d.getUTCDay()];
  if (!hours) return "The clinic is closed on this date. Choose another day.";
  const [start, end] = hours;
  if (
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    parseInt(time) < start ||
    parseInt(time) >= end ||
    (date === now.date && time <= now.time)
  )
    return "Choose a future time within clinic hours (IST).";
  if (message?.length > 300) return "Limit your note to 300 characters.";
  return "";
}

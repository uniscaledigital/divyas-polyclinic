export const clinic = {
  name: "Dr. Divya’s Polyclinic",
  doctor: "Dr. Divya Dhatri",
  degree: "MBBS, MD",
  role: "General Physician",
  address:
    "Fire Station Road, Bus Stand Circle, Kaloji Marg, opposite KUDA Complex, Laxmipuram, Kakaji Nagar Colony, Hanamkonda, Telangana 506001",
  maps: "https://maps.app.goo.gl/QGJsRepUKSG7x43f7?g_st=ic",
  query:
    "Dr. Divya’s Polyclinic, Fire Station Road, Hanamkonda, Telangana 506001",
  instagram: "https://www.instagram.com/dr.divya_dhathri/",
  phone: "",
  whatsapp: "",
  email: "",
  portrait: "portrait.webp",
  sample: true,
  exterior: "clinic.webp",
  bio: "Dr. Divya Dhatri is a general physician at Dr. Divya’s Polyclinic in Hanamkonda. Her consultations start with your questions, with time to discuss your concerns and understand the next steps.",
  education: {
    "Medical college": "",
    Graduation: "",
    Experience: "",
    Registration: "",
    Certifications: "",
    Achievements: "",
  },
  hours: [[10, 15], ...Array.from({ length: 6 }, () => [9, 20])],
  services: [
    {
      name: "General Consultation",
      mode: "In-clinic",
      duration: "15–20 minutes",
      price: 600,
      icon: "Stethoscope",
      description:
        "Meet the doctor in person to discuss your health concerns and next steps.",
    },
    {
      name: "Video Consultation",
      mode: "Online",
      duration: "",
      price: 500,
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
  const [start, end] = clinic.hours[d.getUTCDay()];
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

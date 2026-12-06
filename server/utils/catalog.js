// Services aur unke prices SERVER par tay hote hain. Client ka bheja price kabhi trust nahi hota.
export const GROUPS = {
  "Home Services": [
    "Plumber",
    "Electrician",
    "Carpenter",
    "AC Technician",
    "Painter",
    "Cleaner / Maid"
  ],
  "Personal Care & Beauty": [
    "Barber / Hair Stylist",
    "Beautician / Makeup Artist",
    "Tailor (Darzi)",
    "Fitness Trainer"
  ],
  "Healthcare": [
    "Doctor / Physician",
    "Nurse",
    "Pharmacist",
    "Lab Technician"
  ],
  "Logistics & Delivery": [
    "Delivery Rider",
    "Driver / Chauffeur",
    "Packers & Movers"
  ],
  "Education": [
    "Tutor"
  ]
}

export const CATALOG = {
  "Plumber": {
    "Tap repair": 1500,
    "Pipe leakage fix": 2500
  },
  "Electrician": {
    "Fan installation": 1800,
    "Wiring check": 2200
  },
  "Carpenter": {
    "Door repair": 2000,
    "Furniture assembly": 3000
  },
  "AC Technician": {
    "AC service": 2500,
    "AC gas refill": 4500
  },
  "Painter": {
    "Single room painting": 8000,
    "Wall touch-up": 3500
  },
  "Cleaner / Maid": {
    "Deep home cleaning": 4500,
    "Sofa cleaning": 2000
  },
  "Barber / Hair Stylist": {
    "Haircut at home": 800,
    "Haircut + beard trim": 1200
  },
  "Beautician / Makeup Artist": {
    "Facial at home": 3000,
    "Bridal makeup": 9000
  },
  "Tailor (Darzi)": {
    "Suit stitching": 6000,
    "Clothes alteration": 800
  },
  "Fitness Trainer": {
    "Personal training session": 2000,
    "Home yoga session": 1500
  },
  "Doctor / Physician": {
    "Home doctor visit": 3000,
    "Online consultation": 1500
  },
  "Nurse": {
    "Nursing care (8 hrs)": 3500,
    "Injection / IV drip": 1200
  },
  "Pharmacist": {
    "Medicine delivery": 700,
    "Prescription review": 500
  },
  "Lab Technician": {
    "Blood test sample": 1200,
    "Full body checkup sample": 4500
  },
  "Delivery Rider": {
    "Parcel delivery": 400,
    "Grocery pickup": 300
  },
  "Driver / Chauffeur": {
    "Driver for a day": 3500,
    "Airport drop": 2500
  },
  "Packers & Movers": {
    "Small home shifting": 9000,
    "Packing service": 5000
  },
  "Tutor": {
    "Math tutoring (1 hr)": 1000,
    "Science tutoring (1 hr)": 1000
  }
}

export const AREAS = ["Gulshan", "DHA", "Clifton", "North Nazimabad", "Saddar", "Korangi"]

// Search text ko regex banane se pehle escape karo (regex injection se bachne ke liye)
export const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

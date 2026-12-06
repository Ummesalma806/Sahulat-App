// Customer / Provider / Admin pages ke shared lists (server/utils/catalog.js jaisi hi hain; asli price server decide karta hai)
export const STATUSES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled']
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
  "Plumber": [
    {
      "name": "Tap repair",
      "price": 1500
    },
    {
      "name": "Pipe leakage fix",
      "price": 2500
    }
  ],
  "Electrician": [
    {
      "name": "Fan installation",
      "price": 1800
    },
    {
      "name": "Wiring check",
      "price": 2200
    }
  ],
  "Carpenter": [
    {
      "name": "Door repair",
      "price": 2000
    },
    {
      "name": "Furniture assembly",
      "price": 3000
    }
  ],
  "AC Technician": [
    {
      "name": "AC service",
      "price": 2500
    },
    {
      "name": "AC gas refill",
      "price": 4500
    }
  ],
  "Painter": [
    {
      "name": "Single room painting",
      "price": 8000
    },
    {
      "name": "Wall touch-up",
      "price": 3500
    }
  ],
  "Cleaner / Maid": [
    {
      "name": "Deep home cleaning",
      "price": 4500
    },
    {
      "name": "Sofa cleaning",
      "price": 2000
    }
  ],
  "Barber / Hair Stylist": [
    {
      "name": "Haircut at home",
      "price": 800
    },
    {
      "name": "Haircut + beard trim",
      "price": 1200
    }
  ],
  "Beautician / Makeup Artist": [
    {
      "name": "Facial at home",
      "price": 3000
    },
    {
      "name": "Bridal makeup",
      "price": 9000
    }
  ],
  "Tailor (Darzi)": [
    {
      "name": "Suit stitching",
      "price": 6000
    },
    {
      "name": "Clothes alteration",
      "price": 800
    }
  ],
  "Fitness Trainer": [
    {
      "name": "Personal training session",
      "price": 2000
    },
    {
      "name": "Home yoga session",
      "price": 1500
    }
  ],
  "Doctor / Physician": [
    {
      "name": "Home doctor visit",
      "price": 3000
    },
    {
      "name": "Online consultation",
      "price": 1500
    }
  ],
  "Nurse": [
    {
      "name": "Nursing care (8 hrs)",
      "price": 3500
    },
    {
      "name": "Injection / IV drip",
      "price": 1200
    }
  ],
  "Pharmacist": [
    {
      "name": "Medicine delivery",
      "price": 700
    },
    {
      "name": "Prescription review",
      "price": 500
    }
  ],
  "Lab Technician": [
    {
      "name": "Blood test sample",
      "price": 1200
    },
    {
      "name": "Full body checkup sample",
      "price": 4500
    }
  ],
  "Delivery Rider": [
    {
      "name": "Parcel delivery",
      "price": 400
    },
    {
      "name": "Grocery pickup",
      "price": 300
    }
  ],
  "Driver / Chauffeur": [
    {
      "name": "Driver for a day",
      "price": 3500
    },
    {
      "name": "Airport drop",
      "price": 2500
    }
  ],
  "Packers & Movers": [
    {
      "name": "Small home shifting",
      "price": 9000
    },
    {
      "name": "Packing service",
      "price": 5000
    }
  ],
  "Tutor": [
    {
      "name": "Math tutoring (1 hr)",
      "price": 1000
    },
    {
      "name": "Science tutoring (1 hr)",
      "price": 1000
    }
  ]
}
export const CATEGORIES = Object.keys(CATALOG)
export const AREAS = ["Gulshan", "DHA", "Clifton", "North Nazimabad", "Saddar", "Korangi"]

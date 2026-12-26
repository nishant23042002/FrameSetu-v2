// Discovery options for the preview. Actual creator coverage comes from published offers.
export const towns = ["Roha", "Alibag", "Pen", "Murud", "Mangaon", "Mumbai"] as const;

export const services = {
  Photography: [
    "Wedding Photography", "Pre-wedding Photography", "Engagement Photography", "Portrait Photography",
    "Fashion & Model Photography", "Product Photography", "Food Photography", "Maternity Photography",
    "Newborn & Baby Photography", "Kids & Family Photography", "Corporate Photography", "Event Photography",
    "Real Estate Photography", "Drone Photography",
  ],
  "Films & Videography": [
    "Wedding Films", "Pre-wedding Films", "Event Videography", "Commercial Films", "Corporate Videos",
    "Drone Videography", "Reels & Social Media Videos",
  ],
  "Beauty & Makeup": [
    "Bridal Makeup", "Engagement Makeup", "Reception Makeup", "Party & Guest Makeup", "Groom Makeup",
    "Maternity Makeup", "Hairstyling", "Saree Draping", "Makeup Training",
  ],
} as const;

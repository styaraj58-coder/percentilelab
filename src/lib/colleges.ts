// Management colleges in Maharashtra shown on /colleges. MMS and MBA courses
// admit through MAH MBA CET: fees marked "fra" are the Fees Regulating
// Authority's approved tuition plus development fee for one year, "college"
// ones come from the college's own website. PGDM courses run their own
// admissions: their fee is the total the institute publishes for the whole
// course, and "exams" is the list on its website. Cutoffs are left out until
// they can be taken from the CET Cell's official lists. Update the figures and
// the date below every year.
export const COLLEGE_DATA_CHECKED = "10 December 2026";

export const FEE_REGULATOR_URL = "https://ay26-27.mahafraportal.org/ssi_prp_25/outer.php?q=fee_search_report";

export type College = {
  name: string;
  city: string;
  area?: string;
  degree: "MMS" | "MBA" | "PGDM";
  type: "Government" | "Private";
  // Rupees for one year, or for the whole course when feeIsTotal is set; null
  // when no reliable figure was found.
  fee: number | null;
  feeIsTotal?: boolean;
  feePeriodUnknown?: boolean;
  // Academic year of a yearly fee, or the batch of a course total.
  feeYear?: string;
  feeSource?: "fra" | "college";
  note?: string;
  website?: string;
  // PGDM only: entrance exams the institute says it accepts.
  exams?: string[];
};

export const colleges: College[] = [
  { name: "Jamnalal Bajaj Institute of Management Studies (JBIMS)", city: "Mumbai", degree: "MMS", type: "Government", fee: 422175, feePeriodUnknown: true, feeYear: "2025-26", feeSource: "college", note: "The college's page does not say whether this is per year or for the whole course.", website: "https://jbims.edu" },
  { name: "Sydenham Institute (SIMSREE)", city: "Mumbai", degree: "MMS", type: "Government", fee: 69000, feeSource: "college", note: "The college's page does not state the academic year.", website: "https://simsree.org" },
  { name: "Department of Management Sciences, SPPU (PUMBA)", city: "Pune", degree: "MBA", type: "Government", fee: null, website: "https://pumba.in" },
  { name: "COEP Technological University", city: "Pune", degree: "MBA", type: "Government", fee: 287530, feeYear: "2026-27", feeSource: "college", note: "₹3,00,040 is payable at admission, including exam fee and a refundable deposit.", website: "https://coeptech.ac.in" },
  { name: "Welingkar Institute of Management", city: "Mumbai", degree: "MMS", type: "Private", fee: 440000, feeYear: "2026-27", feeSource: "fra", website: "https://welingkar.org" },
  { name: "VES Institute of Management Studies (VESIM)", city: "Mumbai", degree: "MMS", type: "Private", fee: 320000, feeYear: "2026-27", feeSource: "fra", website: "https://vesim.ves.ac.in" },
  { name: "Xavier Institute of Management & Research (XIMR)", city: "Mumbai", degree: "MMS", type: "Private", fee: 308000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Kohinoor Business School", city: "Mumbai", degree: "MMS", type: "Private", fee: 277000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Thakur Institute of Management Studies & Research", city: "Mumbai", degree: "MMS", type: "Private", fee: 273000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Chetana's R. K. Institute of Management & Research", city: "Mumbai", degree: "MMS", type: "Private", fee: 251500, feeYear: "2026-27", feeSource: "fra", website: "https://crkimr.in" },
  { name: "MET Institute of Management", city: "Mumbai", degree: "MMS", type: "Private", fee: 236500, feeYear: "2026-27", feeSource: "fra" },
  { name: "Sir M. Visvesvaraya Institute of Management", city: "Mumbai", degree: "MMS", type: "Private", fee: 213500, feeYear: "2026-27", feeSource: "fra" },
  { name: "Durgadevi Saraf Institute of Management Studies", city: "Mumbai", degree: "MMS", type: "Private", fee: 212500, feeYear: "2026-27", feeSource: "fra" },
  { name: "St. Francis Institute of Management & Research", city: "Mumbai", degree: "MMS", type: "Private", fee: 209000, feeYear: "2026-27", feeSource: "fra" },
  { name: "SASMIRA Institute of Management Studies & Research", city: "Mumbai", degree: "MMS", type: "Private", fee: 193000, feeYear: "2026-27", feeSource: "fra", website: "https://simsr.edu.in" },
  { name: "Rizvi Institute of Management Studies & Research", city: "Mumbai", degree: "MMS", type: "Private", fee: 191000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Lala Lajpatrai Institute of Management", city: "Mumbai", degree: "MMS", type: "Private", fee: 189000, feeYear: "2026-27", feeSource: "fra" },
  { name: "SIES College of Management Studies", city: "Navi Mumbai", degree: "MMS", type: "Private", fee: 235000, feeYear: "2026-27", feeSource: "fra", note: "The college's own 2025-26 disclosure shows ₹2,48,000. Confirm before applying.", website: "https://siescoms.edu.in" },
  { name: "Fr. C. Rodrigues Institute of Management Studies", city: "Navi Mumbai", degree: "MMS", type: "Private", fee: 245000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Pillai Institute of Management Studies & Research", city: "Navi Mumbai", degree: "MMS", type: "Private", fee: 203500, feeYear: "2026-27", feeSource: "fra" },
  { name: "Bharati Vidyapeeth Institute of Management Studies", city: "Navi Mumbai", degree: "MMS", type: "Private", fee: 165000, feeYear: "2026-27", feeSource: "fra" },
  { name: "VPM's Dr. V. N. Bedekar Institute of Management Studies", city: "Thane", degree: "MMS", type: "Private", fee: 164000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Indira College of Engineering & Management", city: "Pune", degree: "MBA", type: "Private", fee: 245000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Suryadatta Institute of Management & Mass Communication", city: "Pune", degree: "MBA", type: "Private", fee: 233500, feeYear: "2026-27", feeSource: "fra" },
  { name: "Hiraben Nanavati Institute (women only)", city: "Pune", degree: "MBA", type: "Private", fee: 229500, feeYear: "2026-27", feeSource: "fra" },
  { name: "Indira Global School of Business", city: "Pune", degree: "MBA", type: "Private", fee: 165000, feeYear: "2026-27", feeSource: "fra" },
  { name: "AISSMS Institute of Management", city: "Pune", degree: "MBA", type: "Private", fee: 153500, feeYear: "2026-27", feeSource: "fra" },
  { name: "Marathwada Mitra Mandal's IMERT", city: "Pune", degree: "MBA", type: "Private", fee: 148000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Institute of Business Management & Research (Audyogik Shikshan Mandal)", city: "Pune", degree: "MBA", type: "Private", fee: 145500, feeYear: "2026-27", feeSource: "fra" },
  { name: "Sinhgad Business School, Erandwane", city: "Pune", degree: "MBA", type: "Private", fee: 144500, feeYear: "2026-27", feeSource: "fra" },
  { name: "PCET's S. B. Patil Institute of Management", city: "Pune", degree: "MBA", type: "Private", fee: 138500, feeYear: "2026-27", feeSource: "fra" },
  { name: "Neville Wadia Institute of Management Studies", city: "Pune", degree: "MBA", type: "Private", fee: 134000, feeYear: "2026-27", feeSource: "fra", website: "https://nwimsr.mespune.org" },
  { name: "MET Institute of Management, Adgaon", city: "Nashik", degree: "MBA", type: "Private", fee: 176000, feeYear: "2026-27", feeSource: "fra", website: "https://metbhujbalknowledgecity.ac.in" },
  { name: "Ashoka Business School", city: "Nashik", degree: "MBA", type: "Private", fee: 170000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Gokhale Education Society's JDC Bytco Institute", city: "Nashik", degree: "MBA", type: "Private", fee: 130500, feeYear: "2026-27", feeSource: "fra" },
  { name: "K. K. Wagh Institute of Engineering Education & Research", city: "Nashik", degree: "MBA", type: "Private", fee: 110000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Central Institute of Business Management Research & Development", city: "Nagpur", degree: "MBA", type: "Private", fee: 158000, feeYear: "2026-27", feeSource: "fra" },
  { name: "Datta Meghe Institute of Management Studies", city: "Nagpur", degree: "MBA", type: "Private", fee: 137500, feeYear: "2026-27", feeSource: "fra" },
  { name: "Tirpude Institute of Management Education", city: "Nagpur", degree: "MBA", type: "Private", fee: 120000, feeYear: "2026-27", feeSource: "fra" },
  { name: "G. H. Raisoni Institute of Engineering & Technology", city: "Nagpur", degree: "MBA", type: "Private", fee: 115000, feeYear: "2026-27", feeSource: "fra" },
  // PGDM
  { name: "Welingkar Institute of Management", city: "Mumbai", degree: "PGDM", type: "Private", fee: 1500000, feeIsTotal: true, feeSource: "college", note: "The college quotes ₹7,50,000 a year in one place and ₹7,00,000 in another. The higher figure is used here.", website: "https://www.welingkar.org", exams: ["CAT", "XAT", "CMAT", "ATMA", "GMAT"] },
  { name: "MET Institute of PGDM", city: "Mumbai", degree: "PGDM", type: "Private", fee: 1206000, feeIsTotal: true, feeSource: "college", note: "The college's page does not say which batch this fee is for.", website: "https://www.met.edu", exams: ["CAT", "XAT", "CMAT", "ATMA", "GMAT", "MAT", "MBA CET"] },
  { name: "SIES School of Business Studies", city: "Navi Mumbai", degree: "PGDM", type: "Private", fee: 1000000, feeIsTotal: true, feeYear: "2026-28", feeSource: "college", website: "https://siessbs.edu.in", exams: ["CAT", "XAT", "CMAT", "ATMA", "MAT", "MBA CET"] },
  { name: "N. L. Dalmia Institute of Management Studies", city: "Thane", area: "Mira Road", degree: "PGDM", type: "Private", fee: 1650000, feeIsTotal: true, feeYear: "2027-29", feeSource: "college", website: "https://www.nldalmia.in", exams: ["CAT", "XAT", "CMAT", "GMAT", "CUET-PG", "MBA CET"] },
  { name: "Institute of Management Development & Research (IMDR)", city: "Pune", degree: "PGDM", type: "Private", fee: 600000, feeIsTotal: true, feeYear: "2026-28", feeSource: "college", website: "https://www.imdr.edu", exams: ["CAT", "XAT", "CMAT", "ATMA", "MAT", "MBA CET"] },
  { name: "Lexicon MILE", city: "Pune", degree: "PGDM", type: "Private", fee: 695000, feeIsTotal: true, feeYear: "2027-29", feeSource: "college", note: "Plus taxes. Hostel and mess are extra.", website: "https://lexiconmile.com", exams: ["CAT", "XAT", "CMAT", "ATMA", "GMAT", "MAT", "MBA CET"] },
  { name: "IMT Nagpur", city: "Nagpur", degree: "PGDM", type: "Private", fee: 1600000, feeIsTotal: true, feeYear: "2027-29", feeSource: "college", note: "Includes on-campus hostel and food.", website: "https://www.imtnagpur.ac.in", exams: ["CAT", "XAT", "CMAT", "GMAT"] },
];

// The usual two-year total, used for the budget filter. Null when the fee is
// missing or we do not know what period it covers.
export function twoYearFee(college: College) {
  if (college.fee === null || college.feePeriodUnknown) return null;
  return college.feeIsTotal ? college.fee : college.fee * 2;
}

// MMS and MBA seats are filled through the CET; a PGDM institute chooses.
export function takesMbaCet(college: College) {
  return college.degree !== "PGDM" || (college.exams?.includes("MBA CET") ?? false);
}
